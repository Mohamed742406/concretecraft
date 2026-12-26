/* ══════════════════════════════════════════════════════════════════════
   صورة الفورمة الورقية (الدرفت) — ConcreteCraft
   صورة لكل تبويب لوحده، مربوطة بكود العينة:

     • الصورة بتتحفظ في IndexedDB (مش في السجل) عشان حجمها كبير، وفهرس
       صغير في localStorage بيقول أي عينة عندها صورة وأي تبويب.
     • كمبيوتر: لوحة ثابتة على جنب خانات الإدخال، بتكبر بالضغط عليها،
       وبتحجز مساحتها جنب التبويب.
     • موبايل: زرار بيفتح الصورة فوق الشاشة وهو بيدخل الأرقام.
     • سجل العينات: علامة صورة على كل عينة عندها صور.
     • مفيش زرار صورة في شريط بيانات العينة فوق، ومفيش أي قراءة أوتوماتيك
       للأرقام من الصورة — الصورة للعين بس.

   ملف مستقل — لا يعدّل منطق أي تبويب.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var SEG = (window.CCk && CCk.seg) ? ('_' + CCk.seg) : '';
  var DB = 'cc_draft_photos' + SEG, STORE = 'ph';
  var IDX_KEY = 'cc_photos_idx_v1', DOCK_KEY = 'cc_photo_dock_state';

  /* كل تبويبات المنصة اللي ليها فورمة ورقية */
  var TABS = {
    c136: 'التحليل المنخلي C136', c127: 'الكثافة النوعية — خشن C127', c128: 'الكثافة النوعية — ناعم C128',
    c29: 'الكثافة الظاهرية C29', c88: 'الأصالة C88', c142: 'كتل الطين C142', c117: 'المواد الأنعم من #200 C117',
    c131: 'التآكل — لوس أنجلوس C131', d2419: 'المكافئ الرملي D2419', d4791: 'الجزيئات المفلطحة D4791',
    c40: 'الشوائب العضوية C40', tech: 'ورقة متابعة الفني TECH', c39: 'مقاومة الانضغاط C39',
    cubes: 'مقاومة المكعبات EN', mix: 'تصميم الخلطة ACI', bs: 'تصميم الخلطة BS',
    mixengine: 'محرك تصميم الخلطة', mixcalib: 'معايرة الخلطة', stats: 'الإحصاء وقبول المقاومة', quality: 'فحص مطابقة المواصفات'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pg() { return (location.pathname.split('/').pop() || '').replace(/\.html?$/i, ''); }
  function ls(k) { try { return CCk.g(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { CCk.s(k, v); } catch (e) {} }

  /* كود العينة: العينة المفتوحة في السجل، وبعدها خانة «رقم العينة» */
  function code() {
    try {
      var cur = ls('cc-sample-cur');
      if (cur) {
        var arr = JSON.parse(ls('cc-samples') || '[]');
        if (Array.isArray(arr)) {
          var s = arr.filter(function (x) { return x && x.id === cur; })[0];
          if (s && s.code) return String(s.code).trim();
        }
      }
    } catch (e) {}
    var el = document.querySelector('input[placeholder="رقم العينة"],input[placeholder="Sample No."]');
    if (el && String(el.value || '').trim()) return String(el.value).trim();
    return '';
  }
  function key(c, t) { return c + '|' + t; }

  /* ── فهرس صغير في localStorage ── */
  function idx() { try { var o = JSON.parse(ls(IDX_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function idxSet(o) { lsSet(IDX_KEY, JSON.stringify(o)); }

  /* ── التخزين في IndexedDB ── */
  function dbOpen() {
    return new Promise(function (res) {
      try {
        if (!window.indexedDB) return res(null);
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { try { r.result.createObjectStore(STORE); } catch (e) {} };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
        r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function dbPut(k, rec) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(false);
        try {
          var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(rec, k);
          t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; t.onabort = function () { res(false); };
        } catch (e) { res(false); }
      });
    });
  }
  function dbGet(k) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(null);
        try {
          var q = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
          q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); };
        } catch (e) { res(null); }
      });
    });
  }
  function dbDel(k) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(false);
        try {
          var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k);
          t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    });
  }

  /* ── ضغط الصورة قبل الحفظ ── */
  function compress(file, maxSide, q) {
    return new Promise(function (res) {
      try {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          try {
            var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            var s = Math.min(1, maxSide / Math.max(w, h));
            w = Math.round(w * s); h = Math.round(h * s);
            var c = document.createElement('canvas'); c.width = w; c.height = h;
            c.getContext('2d').drawImage(img, 0, 0, w, h);
            var data = c.toDataURL('image/jpeg', q);
            URL.revokeObjectURL(url);
            res({ data: data, w: w, h: h });
          } catch (e) { URL.revokeObjectURL(url); res(null); }
        };
        img.onerror = function () { URL.revokeObjectURL(url); res(null); };
        img.src = url;
      } catch (e) { res(null); }
    });
  }

  function toast(msg, color) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:64px;left:50%;transform:translateX(-50%);background:' + (color || '#2563eb') +
      ';color:#fff;padding:10px 22px;border-radius:24px;font:700 13px Cairo,system-ui;z-index:2147483000;box-shadow:0 6px 22px rgba(0,0,0,.35);direction:rtl;max-width:88vw;text-align:center';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000);
  }

  /* ── فتح ملف الصورة: من الجهاز أو بالكاميرا ── */
  function pick(mode) {
    if (!code()) { toast('اكتب كود العينة الأول (من شريط السجل فوق التبويب) وبعدها علّق صورة الفورمة', '#b45309'); return; }
    var inp = $('ccPhotoInput');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.id = 'ccPhotoInput'; inp.accept = 'image/*';
      /* مخفي بالتحريك برّه الشاشة، مش display:none — display:none بيمنع فتح
         الكاميرا/الملفات على موبايل أندرويد وآيفون */
      inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      inp.setAttribute('aria-hidden', 'true');
      inp.addEventListener('change', onPick);
      document.body.appendChild(inp);
    }
    if (mode === 'camera') inp.setAttribute('capture', 'environment');
    else inp.removeAttribute('capture');
    inp.value = '';
    inp.click();
  }
  function onPick(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var c = code(), t = pg();
    if (!c) { toast('مفيش كود عينة', '#b45309'); return; }
    if (!TABS[t]) { toast('التبويب ده مش تبويب اختبار', '#b45309'); return; }
    toast('بضغط الصورة…');
    compress(f, 1700, 0.72).then(function (res) {
      if (!res || !res.data) { toast('الصورة مش اتقريت — جرب صورة تانية', '#b45309'); return; }
      return dbPut(key(c, t), { code: c, tab: t, data: res.data, w: res.w, h: res.h, ts: Date.now(), name: f.name || '' })
        .then(function (ok) {
          if (!ok) { toast('المتصفح مش قادر يحفظ الصورة — جرّب صورة أصغر', '#b45309'); return; }
          var o = idx(); o[key(c, t)] = { ts: Date.now(), name: f.name || '', w: res.w, h: res.h };
          idxSet(o);
          toast('اتعلقت صورة فورمة ' + (TABS[t] || t) + ' بالعينة ' + c, '#0f766e');
          render();
          try { if (window.SR && SR.render) SR.render(); } catch (e) {}
        });
    });
  }

  function has(c, t) { return !!idx()[key(c, t)]; }
  function countFor(c) {
    var o = idx(), n = 0, tabs = [];
    Object.keys(o).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === c) { n++; tabs.push(p[1]); }
    });
    return { n: n, tabs: tabs };
  }

  /* ── الصورة المكبرة ── */
  function modal(title, src) {
    var m = $('ccPhotoModal');
    if (!m) {
      m = document.createElement('div'); m.id = 'ccPhotoModal'; m.className = 'cc-ph-modal no-print';
      document.body.appendChild(m);
    }
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    m.innerHTML = '<div class="cc-ph-mbox"><div class="cc-ph-mhead"><b>' + esc(title) + '</b>' +
      '<button type="button" onclick="document.getElementById(\'ccPhotoModal\').remove()">إغلاق</button></div>' +
      '<div class="cc-ph-mbody"><img src="' + src + '" alt=""></div></div>';
  }
  function view(c, t) {
    dbGet(key(c, t)).then(function (rec) {
      if (!rec || !rec.data) { toast('مفيش صورة محفوظة للتبويب ده', '#b45309'); return; }
      modal('صورة الفورمة — ' + (TABS[t] || t) + ' · العينة ' + c, rec.data);
    });
  }
  function viewSample(c) {
    var tabs = countFor(c).tabs;
    if (!tabs.length) { toast('مفيش صور فورمة للعينة ' + c, '#b45309'); return; }
    Promise.all(tabs.map(function (t) { return dbGet(key(c, t)).then(function (r) { return { t: t, r: r }; }); }))
      .then(function (arr) {
        var m = $('ccPhotoModal');
        if (!m) { m = document.createElement('div'); m.id = 'ccPhotoModal'; m.className = 'cc-ph-modal no-print'; document.body.appendChild(m); }
        m.onclick = function (e) { if (e.target === m) m.remove(); };
        var body = arr.filter(function (x) { return x.r && x.r.data; }).map(function (x) {
          return '<div class="cc-ph-msheet"><div class="cc-ph-msheet-h"><b>' + esc(TABS[x.t] || x.t) + '</b>' +
            '<button type="button" onclick="CCPHOTO.del(\'' + esc(c) + '\',\'' + x.t + '\')">حذف</button></div>' +
            '<img src="' + x.r.data + '" alt=""></div>';
        }).join('');
        m.innerHTML = '<div class="cc-ph-mbox wide"><div class="cc-ph-mhead"><b>صور الفورمة — العينة ' + esc(c) + '</b>' +
          '<button type="button" onclick="document.getElementById(\'ccPhotoModal\').remove()">إغلاق</button></div>' +
          '<div class="cc-ph-mbody">' + body + '</div></div>';
      });
  }
  function del(c, t) {
    c = c || code(); t = t || pg();
    if (!c || !t) return;
    if (!confirm('حذف صورة فورمة ' + (TABS[t] || t) + ' للعينة ' + c + '؟')) return;
    dbDel(key(c, t)).then(function () {
      var o = idx(); delete o[key(c, t)]; idxSet(o);
      var mm = $('ccPhotoModal'); if (mm) mm.remove();
      render();
      try { if (window.SR && SR.render) SR.render(); } catch (e) {}
      toast('اتحذفت صورة ' + (TABS[t] || t), '#2563eb');
    });
  }

  /* ── اللوحة جنب خانات الإدخال ── */
  function dockState() { try { return ls(DOCK_KEY) || 'open'; } catch (e) { return 'open'; } }
  function setDockState(v) { lsSet(DOCK_KEY, v); }
  function isMobile() { return window.matchMedia('(max-width: 980px)').matches; }

  function ensureNodes() {
    if (!$('ccPhotoDock')) { var d = document.createElement('div'); d.id = 'ccPhotoDock'; d.className = 'no-print'; document.body.appendChild(d); }
    if (!window.__ccPhotoBar) {
      var b = document.createElement('div'); b.id = 'ccPhotoBar'; b.className = 'cc-ph-bar no-print';
      window.__ccPhotoBar = b;
    }
  }
  function barEl() { return window.__ccPhotoBar || null; }
  /* شريط الموبايل بيتحط جوه التبويب نفسه (مش عائم) تحت شريط السجل */
  function placeBar() {
    var bar = barEl(); if (!bar) return;
    var host = document.querySelector('main') || document.body;
    var strip = document.querySelector('.sr-strip');
    var after = strip && strip.parentNode === host ? strip : null;
    if (bar.parentNode !== host || (after && bar.previousSibling !== after)) {
      if (after) host.insertBefore(bar, after.nextSibling);
      else host.insertBefore(bar, host.firstChild);
    }
  }

  function hideAll() {
    ['ccPhotoDock'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
    var b = barEl(); if (b) { b.style.display = 'none'; if (b.parentNode) b.parentNode.removeChild(b); }
    document.body.classList.remove('cc-photo-dock');
  }

  function render() {
    try {
      ensureNodes();
      var t = pg(), c = code();
      if (!TABS[t]) { hideAll(); return; }
      var k = c ? key(c, t) : '';
      var info = c ? idx()[k] : null;

      if (isMobile()) {
        document.body.classList.remove('cc-photo-dock');
        var dock0 = $('ccPhotoDock'); if (dock0) dock0.style.display = 'none';
        placeBar();
        var bar = barEl();
        if (!bar) return;
        bar.style.display = 'block';
        var thumb = info
          ? '<div class="cc-ph-bar-thumb" id="ccPhBarThumb"><img src="" alt=""></div>'
          : '<div class="cc-ph-bar-thumb empty">' + (c ? 'مفيش صورة على التبويب ده' : 'اكتب كود العينة الأول') + '</div>';
        bar.innerHTML = '<div class="cc-ph-bar-h"><b>صورة الفورمة — ' + esc(TABS[t]) + '</b>' +
          '<span class="cc-ph-code">' + (c ? 'العينة ' + esc(c) : 'مفيش عينة') + '</span></div>' +
          '<div class="cc-ph-bar-b">' + thumb +
          '<div class="cc-ph-bar-btns">' +
          '<button type="button" class="p" onclick="CCPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
          '<button type="button" onclick="CCPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
          (info ? '<button type="button" onclick="CCPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')">تكبير</button>' +
                  '<button type="button" class="danger" onclick="CCPHOTO.del(\'' + esc(c) + '\',\'' + t + '\')">حذف</button>' : '') +
          '</div></div>';
        if (info) {
          var kk = k;
          dbGet(kk).then(function (rec) {
            var th = $('ccPhBarThumb'); if (!th) return;
            var im = th.querySelector('img');
            if (im && rec && rec.data) {
              im.src = rec.data;
              im.onclick = function () { modal('صورة الفورمة — ' + TABS[t] + ' · العينة ' + c, rec.data); };
            }
          });
        }
        return;
      }

      /* كمبيوتر */
      var barD = barEl(); if (barD) { barD.style.display = 'none'; if (barD.parentNode) barD.parentNode.removeChild(barD); }
      var dk = $('ccPhotoDock');
      if (!dk) return;
      dk.style.display = 'block';

      if (!c) {
        document.body.classList.add('cc-photo-dock');
        dk.className = 'cc-ph-dock empty';
        dk.innerHTML = '<div class="cc-ph-h"><b>صورة الفورمة الورقية</b></div>' +
          '<div class="cc-ph-empty">اكتب كود العينة في شريط السجل فوق التبويب، وبعدها علّق صورة فورمة ' +
          esc(TABS[t]) + ' — صورة لكل تبويب لوحده.</div>';
        return;
      }
      if (!info) {
        document.body.classList.add('cc-photo-dock');
        dk.className = 'cc-ph-dock empty';
        dk.innerHTML = '<div class="cc-ph-h"><b>صورة الفورمة — ' + esc(TABS[t]) + '</b></div>' +
          '<div class="cc-ph-empty">مفيش صورة معلّقة بالعينة <b>' + esc(c) + '</b> على التبويب ده.</div>' +
          '<button type="button" class="cc-ph-up" onclick="CCPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
          '<button type="button" class="cc-ph-up ghost" onclick="CCPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>';
        return;
      }
      if (dockState() === 'min') {
        document.body.classList.remove('cc-photo-dock');
        dk.className = 'cc-ph-dock min';
        dk.innerHTML = '<button type="button" class="cc-ph-mini" onclick="CCPHOTO.dock(\'open\')" title="عرض صورة الفورمة">صورة الفورمة</button>';
        return;
      }
      document.body.classList.add('cc-photo-dock');
      dk.className = 'cc-ph-dock open';
      dk.innerHTML = '<div class="cc-ph-h"><b>صورة الفورمة — ' + esc(TABS[t]) + '</b>' +
        '<button type="button" onclick="CCPHOTO.dock(\'min\')" title="تصغير">تصغير</button></div>' +
        '<div class="cc-ph-code">العينة ' + esc(c) + '</div>' +
        '<div class="cc-ph-img"><img src="" alt=""></div>' +
        '<div class="cc-ph-foot">' +
        '<button type="button" class="wide" onclick="CCPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
        '<button type="button" class="wide" onclick="CCPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
        '<button type="button" onclick="CCPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')">تكبير</button>' +
        '<button type="button" class="danger" onclick="CCPHOTO.del(\'' + esc(c) + '\',\'' + t + '\')">حذف</button></div>';
      dbGet(k).then(function (rec) {
        var im = dk.querySelector('.cc-ph-img img');
        if (im && rec && rec.data) {
          im.src = rec.data;
          im.onclick = function () { modal('صورة الفورمة — ' + TABS[t] + ' · العينة ' + c, rec.data); };
        }
      });
    } catch (e) {}
  }

  var CSS = [
    '.cc-ph-dock{position:fixed;left:12px;bottom:44px;z-index:9985;width:268px;max-height:calc(100vh - 120px);background:#1b2434;border:1px solid #334155;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:flex;flex-direction:column;overflow:hidden;font-family:Cairo,system-ui,sans-serif;direction:rtl}',
    '.cc-ph-dock.empty{width:268px;padding:0 12px 12px}',
    '.cc-ph-dock.min{width:auto;padding:6px}',
    '.cc-ph-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;background:#202a3a;border-bottom:1px solid #334155;font-size:12.5px;color:#cfe0fb;font-weight:800}',
    '.cc-ph-h button{background:#27334a;color:#cfe0fb;border:1px solid #3b4a63;border-radius:6px;padding:3px 9px;font:700 11.5px Cairo,system-ui;cursor:pointer}',
    '.cc-ph-code{font-size:11px;color:#94a3b8;padding:5px 11px 0;direction:ltr;text-align:right}',
    '.cc-ph-img{overflow:auto;padding:7px}',
    '.cc-ph-img img{width:100%;border-radius:8px;display:block;cursor:zoom-in;border:1px solid #334155;background:#fff}',
    '.cc-ph-foot{display:flex;flex-wrap:wrap;gap:6px;padding:7px 9px;border-top:1px solid #2b3548}',
    '.cc-ph-foot button{flex:1 1 40%;background:#27334a;color:#cfe0fb;border:1px solid #3b4a63;border-radius:7px;padding:6px;font:700 11.5px Cairo,system-ui;cursor:pointer}',
    '.cc-ph-foot button.danger{background:#2a1c22;color:#fca5a5;border-color:#5b2b33}',
    '.cc-ph-foot button.wide{flex:1 1 100%}',
    '.cc-ph-empty{font-size:12px;color:#a9b6c9;line-height:1.8;padding:10px 0 8px}',
    '.cc-ph-up{width:100%;background:#2563eb;color:#fff;border:none;border-radius:8px;padding:9px;font:700 12.5px Cairo,system-ui;cursor:pointer;margin-top:6px}',
    '.cc-ph-up.ghost{background:transparent;color:#93c5fd;border:1px solid #3b4a63}',
    '.cc-ph-mini{background:#27334a;color:#cfe0fb;border:1px solid #3b4a63;border-radius:8px;padding:8px 12px;font:700 12px Cairo,system-ui;cursor:pointer}',
    '@media(min-width:981px){body.cc-photo-dock main{padding-left:296px!important;box-sizing:border-box}}',
    '.cc-ph-bar{background:#1b2434;border:1px solid #334155;border-right:4px solid #3b82f6;border-radius:10px;padding:9px 11px;margin:0 0 12px;direction:rtl;font-family:Cairo,system-ui,sans-serif}',
    '.cc-ph-bar-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;color:#cfe0fb;font-weight:800;margin-bottom:7px}',
    '.cc-ph-bar-b{display:flex;gap:9px;align-items:flex-start}',
    '.cc-ph-bar-thumb{width:66px;height:66px;flex:none;border:1px solid #3b4a63;border-radius:8px;overflow:hidden;background:#0f172a;display:flex;align-items:center;justify-content:center;font-size:9.5px;color:#94a3b8;text-align:center;padding:4px}',
    '.cc-ph-bar-thumb img{width:100%;height:100%;object-fit:cover;display:block;cursor:zoom-in}',
    '.cc-ph-bar-thumb.empty{line-height:1.4}',
    '.cc-ph-bar-btns{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 auto}',
    '.cc-ph-bar-btns button{flex:1 1 44%;background:#27334a;color:#cfe0fb;border:1px solid #3b4a63;border-radius:8px;padding:8px 6px;font:700 12px Cairo,system-ui;cursor:pointer}',
    '.cc-ph-bar-btns button.p{background:#2563eb;border-color:#2563eb;color:#fff}',
    '.cc-ph-bar-btns button.danger{background:#2a1c22;color:#fca5a5;border-color:#5b2b33}',
    '.cc-ph-modal{position:fixed;inset:0;background:rgba(3,7,18,.8);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:14px}',
    '.cc-ph-mbox{background:#1b2434;border:1px solid #334155;border-radius:12px;max-width:96vw;max-height:94vh;display:flex;flex-direction:column;overflow:hidden}',
    '.cc-ph-mbox.wide{width:min(96vw,1000px)}',
    '.cc-ph-mhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;background:#202a3a;border-bottom:1px solid #334155;font-size:12.5px;color:#cfe0fb}',
    '.cc-ph-mhead button{background:#27334a;color:#cfe0fb;border:1px solid #3b4a63;border-radius:7px;padding:5px 11px;font:700 11.5px Cairo,system-ui;cursor:pointer}',
    '.cc-ph-mbody{overflow:auto;padding:10px}',
    '.cc-ph-mbody img{max-width:100%;max-height:76vh;display:block;margin:0 auto;border-radius:8px;background:#fff}',
    '.cc-ph-msheet{border:1px solid #334155;border-radius:10px;margin-bottom:10px;overflow:hidden}',
    '.cc-ph-msheet-h{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#202a3a;font-size:12px;color:#cfe0fb;font-weight:800}',
    '.cc-ph-msheet-h button{background:#2a1c22;color:#fca5a5;border:1px solid #5b2b33;border-radius:6px;padding:3px 9px;font:700 11px Cairo,system-ui;cursor:pointer}',
    '.sr-phchip{display:inline-block;margin-inline-start:6px;background:#1e3a8a;border:1px solid #3b82f6;color:#bfdbfe;border-radius:9px;padding:0 7px;font-size:10px;font-weight:800;cursor:pointer;white-space:nowrap;vertical-align:middle}',
    '@media print{.cc-ph-dock,#ccPhotoBar,.cc-ph-modal,.sr-phchip{display:none!important}}'
  ].join('\n');
  function injectCss() {
    if ($('ccPhotoStyles')) return;
    var st = document.createElement('style'); st.id = 'ccPhotoStyles'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function boot() {
    injectCss();
    ensureNodes();
    render();
    document.addEventListener('input', function (e) {
      if (e.target && e.target.getAttribute && e.target.getAttribute('placeholder') === 'رقم العينة') render();
    }, true);
    document.addEventListener('change', function (e) {
      if (e.target && e.target.getAttribute && e.target.getAttribute('placeholder') === 'رقم العينة') render();
    }, true);
    window.addEventListener('resize', function () { render(); });
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (/samples|sample-cur|photos_idx/.test(e.key)) render();
    });
    setInterval(function () {
      var t = pg(), c = code();
      if (t !== window.__ccPhTab || c !== window.__ccPhCode) { window.__ccPhTab = t; window.__ccPhCode = c; render(); }
    }, 1200);
  }

  window.CCPHOTO = {
    render: render, pick: pick, view: view, viewSample: viewSample, del: del,
    dock: function (v) { setDockState(v); render(); },
    has: has, count: function (c) { return countFor(c).n; }, tabs: function (c) { return countFor(c).tabs; },
    label: function (t) { return TABS[t] || t; }, code: code
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
