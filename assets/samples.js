/* ══════════════════════════════════════════════════════════════════════
   سجل العينات — ConcreteCraft
   كود عينة واحد لكل العينة، وكل تبويب اختبار بيحفظ قراءاته عليه.
   فتح عينة من السجل بيرجّع قراءات تبويباتها، و«عينة جديدة» بتفرّغ الشاشة
   من غير ما تمسح أي حاجة محفوظة. (نفس سلوك سجل منصة التربة)

   يُحمَّل في آخر كل صفحة اختبار + صفحة samples.html
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var KEY = 'cc-samples', CUR = 'cc-sample-cur', SCHEME = 'cc-sample-scheme';

  /* كل تبويب: إزاي بياناته متخزنة (نفس منطق tabbar.js) */
  var RAW = /^(c127|c128|c29|c131|c117|c142|c88|d2419|d4791)$/;
  var KEYS = { c136: ['cc-c136'], cubes: ['cc-cubes'], tech: ['cc-tech'], c39: ['cc-c39'], c40: ['cc-c40-res'], bs: ['cc-bs'], quality: ['cc-class'], clients: ['cc-clients'] };
  var TESTS = [
    ['c136', 'التحليل المنخلي', 'C136'],
    ['c127', 'الكثافة النوعية — خشن', 'C127'],
    ['c128', 'الكثافة النوعية — ناعم', 'C128'],
    ['c29', 'الكثافة الظاهرية', 'C29'],
    ['c88', 'الأصالة', 'C88'],
    ['c142', 'كتل الطين والجزيئات الهشة', 'C142'],
    ['c117', 'المواد الأنعم من #200', 'C117'],
    ['c131', 'التآكل — لوس أنجلوس', 'C131'],
    ['d2419', 'المكافئ الرملي', 'D2419'],
    ['d4791', 'الجزيئات المفلطحة', 'D4791'],
    ['c40', 'الشوائب العضوية', 'C40'],
    ['tech', 'ورقة متابعة الفني', 'TECH'],
    ['c39', 'مقاومة الانضغاط', 'C39'],
    ['cubes', 'مقاومة المكعبات', 'EN'],
    ['mix', 'تصميم الخلطة ACI', 'ACI'],
    ['bs', 'تصميم الخلطة BS', 'BS']
  ];
  var STATE = {
    recv: { label: 'مستلمة', color: '#94a3b8' },
    test: { label: 'قيد الإدخال', color: '#f59e0b' },
    done: { label: 'تم الإدخال', color: '#3b82f6' },
    rep: { label: 'تقرير صادر', color: '#10b981' }
  };

  var _cache = null, _cur = null, _dirty = false, _loading = false, filter = { q: '', st: '', test: '', sort: 'new' }, openId = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function stamp(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function hhmm(ts) { var d = new Date(ts || Date.now()); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtDate(v) { if (!v) return '—'; var p = String(v).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : v; }
  function fmtTime(ts) { if (!ts) return ''; var d = new Date(ts); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' · ' + hhmm(ts); }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function toast(msg, ok) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:' + (ok === false ? '#7f1d1d' : '#065f46') +
      ';color:#fff;padding:10px 22px;border-radius:10px;font:700 13px Cairo,system-ui;z-index:99999;box-shadow:0 6px 24px rgba(0,0,0,.4);direction:rtl';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  function PG() { return (location.pathname.split('/').pop() || '').replace('.html', ''); }

  /* ───────── التخزين ───────── */
  function lsGet(k) { try { return CCk.g(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { CCk.s(k, v); } catch (e) { toast('مساحة التخزين امتلأت', false); } }
  function all() {
    if (_cache) return _cache;
    try { _cache = JSON.parse(lsGet(KEY) || '[]') || []; } catch (e) { _cache = []; }
    if (!Array.isArray(_cache)) _cache = [];
    return _cache;
  }
  function persist() { lsSet(KEY, JSON.stringify(all())); }
  function byId(id) { return all().filter(function (s) { return s.id === id; })[0]; }
  function byCode(c) { return all().filter(function (s) { return s.code === c; })[0]; }
  function curId() { return lsGet(CUR) || ''; }
  function setCur(id) { lsSet(CUR, id || ''); _cur = id || ''; }

  /* ───────── الكود: ST-C-26-337 / -1 ───────── */
  function scheme() {
    var s = null; try { s = JSON.parse(lsGet(SCHEME) || 'null'); } catch (e) {}
    if (!s || !s.prefix) s = { prefix: 'ST-C', year: String(new Date().getFullYear()).slice(-2) };
    return s;
  }
  function dayOfYear(d) { var s = new Date(d.getFullYear(), 0, 0); return Math.floor((d - s) / 86400000); }
  function nextCode(dateStr) {
    var d = dateStr ? new Date(dateStr) : new Date(); if (isNaN(d.getTime())) d = new Date();
    var sc = scheme(), base = sc.prefix + '-' + sc.year + '-' + dayOfYear(d), n = 0;
    all().forEach(function (s) { if (s.code === base || (s.code || '').indexOf(base + '-') === 0) n++; });
    return n === 0 ? base : base + '-' + n;
  }

  /* ───────── قراءة/كتابة بيانات التبويب (نفس منطق tabbar.js) ───────── */
  function kindOf(pg) { return RAW.test(pg) ? 'raw' : (KEYS[pg] ? 'keys' : (pg === 'mix' || pg === 'bs' || pg === 'stats' ? 'dom' : '')); }
  function fields() {
    return Array.prototype.slice.call(document.querySelectorAll('input,select,textarea')).filter(function (i) {
      return i.type !== 'file' && i.type !== 'hidden' && i.type !== 'button' && !i.hasAttribute('data-cc-skip') && !i.closest('#cc-tabbar,header,.sr-strip');
    });
  }
  var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  function put(el, v) {
    if (!el) return;
    if (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') el.value = v; else setter.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function syncSampleNumber(code) {
    if (!code) return;
    var inputs = document.querySelectorAll('input[placeholder="رقم العينة"],input[placeholder="Sample No."]');
    Array.prototype.forEach.call(inputs, function (el) {
      if (el.value !== code) put(el, code);
    });
  }
  function snapshot(pg) {
    var k = kindOf(pg);
    if (k === 'raw') {
      var r = {}; try { r = JSON.parse(lsGet('cc-raw') || '{}'); } catch (e) {}
      return { kind: 'raw', data: r[pg] || null };
    }
    if (k === 'keys') {
      var d = {}; KEYS[pg].forEach(function (x) { d[x] = lsGet(x); });
      return { kind: 'keys', data: d };
    }
    if (k === 'dom') {
      return { kind: 'dom', data: fields().map(function (e) { return (e.type === 'checkbox' || e.type === 'radio') ? (e.checked ? '1' : '0') : e.value; }) };
    }
    return null;
  }
  function isEmpty(snap) {
    if (!snap) return true;
    if (snap.kind === 'raw') { var v = snap.data; if (!v) return true; return !((v.all || []).some(function (x) { return x !== ''; })); }
    if (snap.kind === 'keys') return !Object.keys(snap.data).some(function (k) { var v = snap.data[k]; return v && v !== 'null' && v !== '{}' && v !== '[]'; });
    if (snap.kind === 'dom') return !snap.data.some(function (x) { return x !== '' && x !== '0'; });
    return true;
  }
  function applySnap(pg, snap) {
    if (!snap) return false;
    var k = snap.kind || kindOf(pg);
    if (k === 'raw') {
      var r = {}; try { r = JSON.parse(lsGet('cc-raw') || '{}'); } catch (e) {}
      if (snap.data) r[pg] = snap.data; else delete r[pg];
      lsSet('cc-raw', JSON.stringify(r)); return true;
    }
    if (k === 'keys') { KEYS[pg].forEach(function (x) { if (snap.data[x] != null) lsSet(x, snap.data[x]); }); return true; }
    if (k === 'dom') { var f = fields(); f.forEach(function (e, i) { if (snap.data[i] == null) return; if (e.type === 'checkbox' || e.type === 'radio') { e.checked = snap.data[i] === '1'; e.dispatchEvent(new Event('change', { bubbles: true })); } else put(e, snap.data[i]); }); return true; }
    return false;
  }

  /* ───────── الحالة ───────── */
  function testIn(s, t) { return (s.tests || []).indexOf(t) >= 0; }
  function hasRec(s, t) { return !!(s.f && s.f[t]); }
  function testState(s, t) { return testIn(s, t) ? (hasRec(s, t) ? 'ok' : 'miss') : 'na'; }
  function required(s) { return (s.tests || []).filter(function (t) { return t !== 'rep'; }).length; }
  function computed(s) { return (s.tests || []).filter(function (t) { return t !== 'rep' && hasRec(s, t); }).length; }
  function sampleState(s) {
    if (s.rep) return 'rep';
    var n = required(s), g = computed(s);
    if (!n) return 'recv';
    if (g >= n) return 'done';
    return g ? 'test' : 'recv';
  }
  /* علامة صورة الفورمة المعلّقة بالعينة (صورة لكل تبويب لوحده) */
  function phChip(code) {
    try {
      if (!window.CCPHOTO || !CCPHOTO.count) return '';
      var n = CCPHOTO.count(code);
      if (!n) return '';
      return ' <span class="sr-phchip" title="صور الفورمة المعلّقة — اضغط للعرض" onclick="event.stopPropagation();CCPHOTO.viewSample(\'' + esc(code) + '\')">صورة ' + n + '</span>';
    } catch (e) { return ''; }
  }
  function phBtn(code, tab) {
    try {
      if (!window.CCPHOTO || !CCPHOTO.has) return '';
      if (!CCPHOTO.has(code, tab)) return '';
      return '<button class="sr-btn o" onclick="CCPHOTO.view(\'' + esc(code) + '\',\'' + tab + '\')">صورة الفورمة</button> ';
    } catch (e) { return ''; }
  }
  function stChip(s) { var x = STATE[sampleState(s)]; return '<span class="sr-chip" style="color:' + x.color + ';border-color:' + x.color + '55;background:' + x.color + '18">' + x.label + '</span>'; }
  function pill(k) { return k === 'ok' ? '<span class="sr-pill ok">محسوب</span>' : (k === 'miss' ? '<span class="sr-pill miss">ناقص</span>' : '<span class="sr-pill na">مش مطلوب</span>'); }
  function testsPills(s) {
    var list = (s.tests || []).filter(function (t) { return t !== 'rep'; });
    if (!list.length) return '<span class="sr-sub">مفيش اختبارات مطلوبة</span>';
    return list.map(function (t) {
      var st = testState(s, t), lab = (TESTS.filter(function (x) { return x[0] === t; })[0] || [t, t, t.toUpperCase()])[2];
      return '<span class="sr-tpill ' + st + '">' + esc(lab) + '</span>';
    }).join(' ');
  }
  function progress(s) { var n = required(s); return n ? Math.round(computed(s) / n * 100) : 0; }
  function lastSaved(s) { var t = 0; Object.keys(s.f || {}).forEach(function (k) { t = Math.max(t, (s.f[k] && s.f[k].u) || 0); }); return t; }
  function labelOf(t) { var x = TESTS.filter(function (y) { return y[0] === t; })[0]; return x ? x[1] : t; }
  function stdOf(t) { var x = TESTS.filter(function (y) { return y[0] === t; })[0]; return x ? x[2] : t.toUpperCase(); }

  /* ───────── حفظ / فتح ───────── */
  function saveCurrent(pg, silent) {
    pg = pg || PG();
    var rec = curId() ? byId(curId()) : null;
    if (!rec) {
      if (!silent) toast('مفيش عينة مفتوحة — افتح عينة من السجل أو اعمل عينة جديدة الأول', false);
      return false;
    }
    var snap = snapshot(pg);
    if (!snap || isEmpty(snap)) { if (!silent) toast('التبويب فاضي — مفيش قراءات تتحفظ', false); return false; }
    rec.f = rec.f || {};
    rec.f[pg] = { s: snap, u: Date.now(), n: (snap.kind === 'dom' ? snap.data.length : (snap.kind === 'raw' ? ((snap.data && snap.data.all) || []).length : Object.keys(snap.data || {}).length)) };
    if ((rec.tests || []).indexOf(pg) < 0) rec.tests.push(pg);
    if (pg === 'c39' || pg === 'cubes') { if ((rec.tests || []).indexOf('rep') < 0) rec.tests.push('rep'); }
    rec.u = Date.now();
    var i = all().findIndex(function (x) { return x.id === rec.id; });
    if (i >= 0) all()[i] = rec;
    persist(); _dirty = false;
    stripRefresh();
    if (!silent) toast('تم حفظ «' + labelOf(pg) + '» على العينة ' + rec.code, true);
    return true;
  }
  function openSample(id, quiet) {
    var s = byId(id); if (!s) return;
    setCur(s.id);
    var pgs = Object.keys(s.f || {});
    pgs.forEach(function (pg) { applySnap(pg, s.f[pg].s); });
    _dirty = false;
    var first = pgs.filter(function (p) { return p !== PG(); })[0] || pgs[0] || (s.tests || [])[0];
    if (!quiet && first && first !== PG()) {
      var url = first + '.html';
      try { location.href = url; return; } catch (e) {}
    }
    stripRefresh();
    if (!quiet) toast(pgs.length ? 'العينة ' + s.code + ' — ' + pgs.length + ' تبويب رجعت قراءاته' : 'العينة ' + s.code + ' لسه من غير قراءات', pgs.length > 0);
    if (pgs.indexOf(PG()) >= 0) setTimeout(function () { location.reload(); }, 350);
  }
  function newSample(confirmFirst) {
    if (confirmFirst !== false && !confirm('عينة جديدة؟ قراءات التبويبات الحالية هتتفرغ (العينات المحفوظة في السجل مش هتتأثر).')) return;
    var pg = PG(), k = kindOf(pg);
    if (k === 'raw') { var r = {}; try { r = JSON.parse(lsGet('cc-raw') || '{}'); } catch (e) {} delete r[pg]; lsSet('cc-raw', JSON.stringify(r)); }
    if (k === 'keys') KEYS[pg].forEach(function (x) { try { CCk.d(x); } catch (e) {} });
    if (k === 'dom') fields().forEach(function (e) { if (e.type === 'checkbox' || e.type === 'radio') e.checked = false; else put(e, ''); });
    setCur(''); _dirty = false;
    toast('جاهز لعينة جديدة — ابدأ القراءات واحفظ', true);
    setTimeout(function () { location.reload(); }, 400);
  }

  /* ───────── الشريط فوق كل تبويب ───────── */
  function strip() {
    var pg = PG();
    if (!kindOf(pg) || pg === 'stats' || pg === 'quality') return;
    if (document.querySelector('.sr-strip')) return;
    var host = document.querySelector('main') || document.body;
    var d = document.createElement('div');
    d.className = 'sr-strip';
    d.innerHTML = '<b>سجل العينات</b><span class="sr-code" id="sr-code">—</span>' +
      '<span class="sr-mark" id="sr-mark">—</span>' +
      '<button class="sr-btn p" id="sr-save">حفظ في السجل</button>' +
      '<button class="sr-btn" id="sr-new">عينة جديدة</button>' +
      '<a class="sr-btn" href="samples.html">فتح السجل</a>';
    host.insertBefore(d, host.firstChild);
    $('sr-save').onclick = function () { saveCurrent(pg, false); };
    $('sr-new').onclick = function () { newSample(); };
    stripRefresh();
  }
  function stripRefresh() {
    var el = $('sr-code'), mk = $('sr-mark');
    if (!el) return;
    var s = curId() ? byId(curId()) : null;
    el.textContent = s ? s.code : '—';
    if (!s) { mk.textContent = 'مفيش عينة مفتوحة'; mk.className = 'sr-mark'; return; }
    if (_dirty) { mk.textContent = 'فيه تغييرات مش محفوظة'; mk.className = 'sr-mark warn'; }
    else { mk.textContent = 'محفوظة في السجل · ' + hhmm(lastSaved(s) || s.u); mk.className = 'sr-mark ok'; }
  }
  function markDirty() { if (_loading) return; if (!_dirty) { _dirty = true; stripRefresh(); } }

  /* ───────── صفحة السجل ───────── */
  function rows() {
    var q = filter.q.trim().toLowerCase();
    var list = all().filter(function (s) {
      if (filter.st && sampleState(s) !== filter.st) return false;
      if (filter.test && !testIn(s, filter.test)) return false;
      if (q) { var h = [s.code, s.client, s.project, s.tech].join(' ').toLowerCase(); if (h.indexOf(q) < 0) return false; }
      return true;
    });
    var byU = function (a, b) { return (a.u || 0) - (b.u || 0); };
    var byC = function (a, b) { return String(a.code || '').localeCompare(String(b.code || ''), 'ar', { numeric: true }); };
    var dOrd = function (d) { return function (a, b) { var x = String(a.date || ''), y = String(b.date || ''); if (!x && !y) return d ? -byU(a, b) : byU(a, b); if (!x) return 1; if (!y) return -1; if (x !== y) return d ? (x < y ? 1 : -1) : (x < y ? -1 : 1); return (d ? -byU(a, b) : byU(a, b)) || byC(a, b); }; };
    return list.slice().sort({ new: dOrd(true), old: dOrd(false), code: byC, saved: function (a, b) { return -byU(a, b) || byC(a, b); } }[filter.sort] || dOrd(true));
  }
  function kpis() { var c = { all: all().length, recv: 0, test: 0, done: 0, rep: 0 }; all().forEach(function (s) { c[sampleState(s)]++; }); return c; }
  function renderPage() {
    var root = $('sr-root'); if (!root) return;
    var c = kpis(), list = rows();
    var trs = list.map(function (s) {
      return '<tr onclick="SR.open(\'' + s.id + '\')">' +
        '<td><b class="sr-code">' + esc(s.code) + '</b>' + (s.id === curId() ? ' <span class="sr-cur">مفتوحة</span>' : '') + phChip(s.code) + '</td>' +
        '<td>' + fmtDate(s.date) + '</td>' +
        '<td>' + esc(s.client || '—') + '<div class="sr-sub">' + esc(s.project || '') + '</div></td>' +
        '<td>' + testsPills(s) + '<div class="sr-bar"><i style="width:' + progress(s) + '%"></i></div>' +
        '<div class="sr-sub">محسوب ' + computed(s) + ' من ' + required(s) + (lastSaved(s) ? ' · آخر حفظ ' + fmtTime(lastSaved(s)) : '') + '</div></td>' +
        '<td>' + stChip(s) + '</td>' +
        '<td class="sr-act" onclick="event.stopPropagation()">' +
        '<button class="sr-btn p" onclick="SR.openSample(\'' + s.id + '\')">فتح</button>' +
        '<button class="sr-btn" onclick="SR.duplicate(\'' + s.id + '\')">نسخة</button></td></tr>';
    }).join('');
    var selSt = '<option value="">كل الحالات</option>' + Object.keys(STATE).map(function (k) { return '<option value="' + k + '"' + (filter.st === k ? ' selected' : '') + '>' + STATE[k].label + '</option>'; }).join('');
    var selT = '<option value="">كل الاختبارات</option>' + TESTS.map(function (t) { return '<option value="' + t[0] + '"' + (filter.test === t[0] ? ' selected' : '') + '>' + t[1] + ' ' + t[2] + '</option>'; }).join('');
    var selS = [['new', 'الأحدث أولاً'], ['old', 'الأقدم أولاً'], ['code', 'الكود'], ['saved', 'آخر حفظ']].map(function (o) { return '<option value="' + o[0] + '"' + (filter.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');

    root.innerHTML =
      '<div class="sr-top"><h1>سجل العينات</h1><div class="sr-hb">' +
      '<button class="sr-btn p" onclick="SR.newSheet()">عينة جديدة</button>' +
      '<button class="sr-btn" onclick="SR.exportReg()">تصدير</button>' +
      '<label class="sr-btn">استيراد<input type="file" id="sr-imp" accept=".json" style="display:none"></label>' +
      '</div></div>' +
      '<div class="sr-kp"><div><b>' + c.all + '</b><span>إجمالي العينات</span></div>' +
      '<div><b>' + c.recv + '</b><span>مستلمة</span></div>' +
      '<div><b>' + c.test + '</b><span>قيد الإدخال</span></div>' +
      '<div><b>' + (c.done + c.rep) + '</b><span>تم الإدخال / تقرير صادر</span></div></div>' +
      '<div class="sr-card"><div class="sr-filters">' +
      '<input id="sr-q" class="sr-in" placeholder="ابحث: كود / عميل / مشروع" value="' + esc(filter.q) + '">' +
      '<select id="sr-st" class="sr-in">' + selSt + '</select>' +
      '<select id="sr-tt" class="sr-in">' + selT + '</select>' +
      '<select id="sr-so" class="sr-in">' + selS + '</select>' +
      '</div></div>' +
      '<div class="sr-card"><div class="sr-thead"><h3>العينات (' + list.length + ')</h3>' +
      '<span class="sr-hint">كود واحد للعينة، وقراءات كل تبويب محفوظة عليه — «فتح» يرجّعها في تبويباتها</span></div>' +
      '<div class="sr-wrap"><table class="sr-t"><thead><tr><th>كود العينة</th><th>التاريخ</th><th>العميل / المشروع</th><th>الاختبارات</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>' +
      (trs || '<tr><td colspan="6" class="sr-empty">لا توجد عينات. اضغط «عينة جديدة» أو احفظ من أي تبويب اختبار.</td></tr>') +
      '</tbody></table></div>' + cards(list) + '</div>';
    $('sr-q').oninput = function () { filter.q = this.value; renderPage(); };
    $('sr-st').onchange = function () { filter.st = this.value; renderPage(); };
    $('sr-tt').onchange = function () { filter.test = this.value; renderPage(); };
    $('sr-so').onchange = function () { filter.sort = this.value; renderPage(); };
    $('sr-imp').onchange = importFile;
  }
  function cards(list) {
    return '<div class="sr-cards">' + (list.map(function (s) {
      return '<div class="sr-c" onclick="SR.open(\'' + s.id + '\')">' +
        '<div class="sr-c-h"><b class="sr-code">' + esc(s.code) + '</b>' + phChip(s.code) + stChip(s) + '</div>' +
        '<div class="sr-c-r"><span>' + fmtDate(s.date) + '</span><span>' + esc(s.client || '—') + '</span></div>' +
        '<div class="sr-c-r"><span>' + esc(s.project || '') + '</span></div>' +
        '<div class="sr-c-t">' + testsPills(s) + '</div>' +
        '<div class="sr-bar"><i style="width:' + progress(s) + '%"></i></div>' +
        '<div class="sr-c-f"><span class="sr-sub">محسوب ' + computed(s) + ' من ' + required(s) + '</span>' +
        '<button class="sr-btn p" onclick="event.stopPropagation();SR.openSample(\'' + s.id + '\')">فتح</button></div></div>';
    }).join('') || '<div class="sr-empty">لا توجد عينات.</div>') + '</div>';
  }

  /* ───────── نافذة العينة ───────── */
  function sheet() {
    var b = $('sr-modal');
    if (!b) { b = document.createElement('div'); b.id = 'sr-modal'; b.className = 'sr-modal'; document.body.appendChild(b); }
    b.style.display = 'flex'; b.scrollTop = 0; return b;
  }
  function closeSheet() { var b = $('sr-modal'); if (b) b.style.display = 'none'; }
  function open(id) {
    var s = byId(id); if (!s) return; openId = id;
    var rowsHtml = TESTS.filter(function (t) { return testIn(s, t[0]); }).map(function (t) {
      var rec = (s.f || {})[t[0]];
      var st = rec ? '<span class="sr-pill ok">محسوب</span><div class="sr-sub">' + fmtTime(rec.u) + '</div>' : '<span class="sr-pill miss">ناقص</span>';
      var act = phBtn(s.code, t[0]) + '<button class="sr-btn p" onclick="SR.openTest(\'' + s.id + '\',\'' + t[0] + '\')">' + (rec ? 'فتح القراءات' : 'بدء الإدخال') + '</button>' +
        (rec ? ' <button class="sr-btn d" onclick="SR.clearTest(\'' + s.id + '\',\'' + t[0] + '\')">مسح</button>' : '');
      return '<tr><td>' + t[1] + '</td><td class="sr-std">' + t[2] + '</td><td>' + st + '</td><td class="sr-act">' + act + '</td></tr>';
    }).join('');
    sheet().innerHTML = '<div class="sr-sheet">' +
      '<div class="sr-sheet-h"><div><div class="sr-sheet-t">العينة <span class="sr-code">' + esc(s.code) + '</span> ' + stChip(s) + '</div>' +
      '<div class="sr-sheet-s">قراءات كل تبويب محفوظة على العينة دي — فتحها يرجّعها زي ما اتسابت</div></div>' +
      '<button class="sr-x" onclick="SR.closeSheet()">إغلاق</button></div>' +
      '<div class="sr-body"><div class="sr-g3">' +
      fld('كود العينة', s.code) + fld('التاريخ', fmtDate(s.date)) + fld('الفني', s.tech || '—') +
      fld('العميل', s.client || '—') + fld('المشروع', s.project || '—') + fld('نوع العينة', s.type || '—') +
      '</div><div class="sr-sub2">الاختبارات المطلوبة وقراءاتها</div>' +
      '<table class="sr-t"><thead><tr><th>الاختبار</th><th>المواصفة</th><th>القراءات</th><th></th></tr></thead><tbody>' +
      (rowsHtml || '<tr><td colspan="4" class="sr-empty">مفيش اختبارات مطلوبة.</td></tr>') + '</tbody></table></div>' +
      '<div class="sr-foot"><button class="sr-btn p" onclick="SR.openSample(\'' + s.id + '\')">فتح العينة (كل قراءاتها)</button>' +
      '<button class="sr-btn" onclick="SR.toggleRep(\'' + s.id + '\')">' + (s.rep ? 'إلغاء «تقرير صادر»' : 'تسجيل أن التقرير صدر') + '</button>' +
      '<button class="sr-btn" onclick="SR.duplicate(\'' + s.id + '\')">نسخة</button>' +
      '<button class="sr-btn d" onclick="SR.del(\'' + s.id + '\')">حذف</button></div></div>';
  }
  function fld(l, v) { return '<div><label class="sr-lbl">' + l + '</label><div class="sr-val">' + esc(v) + '</div></div>'; }
  function newSheet() {
    var iso = stamp();
    sheet().innerHTML = '<div class="sr-sheet">' +
      '<div class="sr-sheet-h"><div><div class="sr-sheet-t">عينة جديدة</div>' +
      '<div class="sr-sheet-s">تتسجل في السجل بكودها من أول ما تتسجل</div></div>' +
      '<button class="sr-x" onclick="SR.closeSheet()">إغلاق</button></div>' +
      '<div class="sr-body"><div class="sr-g3">' +
      '<div><label class="sr-lbl">كود العينة</label><input id="sr-f-code" class="sr-in sr-codein" value="' + esc(nextCode(iso)) + '"></div>' +
      '<div><label class="sr-lbl">التاريخ</label><input id="sr-f-date" class="sr-in" type="date" value="' + iso + '"></div>' +
      '<div><label class="sr-lbl">الفني</label><input id="sr-f-tech" class="sr-in" placeholder="اسم الفني"></div>' +
      '<div><label class="sr-lbl">العميل</label><input id="sr-f-client" class="sr-in" placeholder="اسم العميل"></div>' +
      '<div><label class="sr-lbl">المشروع</label><input id="sr-f-project" class="sr-in" placeholder="اسم المشروع"></div>' +
      '<div><label class="sr-lbl">نوع العينة</label><input id="sr-f-type" class="sr-in" placeholder="أسطوانات / ركام / مكعبات"></div>' +
      '</div><div class="sr-sub2">الاختبارات المطلوبة (الباقي بيتحسب «مش مطلوب»)</div>' +
      '<div class="sr-ticks">' + TESTS.map(function (t, i) {
        return '<label class="sr-tick"><input type="checkbox" value="' + t[0] + '"' + ((t[0] === 'c127' || t[0] === 'c128') ? ' checked' : '') + '><span>' + t[1] + '</span><i>' + t[2] + '</i></label>';
      }).join('') + '</div></div>' +
      '<div class="sr-foot"><button class="sr-btn p" onclick="SR.create()">تسجيل العينة وبدء الإدخال</button>' +
      '<button class="sr-btn" onclick="SR.closeSheet()">إلغاء</button>' +
      '<span class="sr-hint">الكود بنظام المعمل (ST-C-سنة-رقم اليوم) وتقدر تعدله.</span></div></div>';
  }
  function create() {
    var v = function (id) { var e = $(id); return e ? e.value.trim() : ''; };
    var tests = Array.prototype.slice.call(document.querySelectorAll('.sr-ticks input:checked')).map(function (b) { return b.value; });
    var code = v('sr-f-code') || nextCode(v('sr-f-date'));
    var s = byCode(code);
    if (!s) { s = { id: uid(), createdAt: Date.now(), f: {}, tests: [] }; all().unshift(s); }
    s.code = code; s.date = v('sr-f-date') || stamp();
    s.client = v('sr-f-client'); s.project = v('sr-f-project'); s.tech = v('sr-f-tech'); s.type = v('sr-f-type');
    tests.forEach(function (t) { if (s.tests.indexOf(t) < 0) s.tests.push(t); });
    s.u = Date.now(); persist(); setCur(s.id); closeSheet(); renderPage();
    var first = tests[0];
    if (first) { location.href = first + '.html'; return; }
    toast('اتسجلت العينة ' + code, true);
  }
  function openTest(id, t) {
    var s = byId(id); if (!s) return;
    setCur(s.id); closeSheet();
    if (s.f && s.f[t]) applySnap(t, s.f[t].s);
    location.href = t + '.html';
  }
  function openSample(id, quiet) {
    var s = byId(id); if (!s) return;
    setCur(s.id);
    var pgs = Object.keys(s.f || {});
    pgs.forEach(function (p) { applySnap(p, s.f[p].s); });
    var first = pgs[0] || (s.tests || [])[0];
    if (first && first !== PG()) { location.href = first + '.html'; return; }
    if (pgs.indexOf(PG()) >= 0) { location.reload(); return; }
    toast(pgs.length ? 'العينة ' + s.code + ' — ' + pgs.length + ' تبويب رجعت قراءاته' : 'العينة ' + s.code + ' لسه من غير قراءات', pgs.length > 0);
  }
  function clearTest(id, t) {
    var s = byId(id); if (!s || !s.f || !s.f[t]) return;
    if (!confirm('مسح قراءات «' + labelOf(t) + '» المحفوظة على العينة ' + s.code + '؟')) return;
    delete s.f[t]; s.u = Date.now(); persist(); open(id);
  }
  function toggleRep(id) { var s = byId(id); if (!s) return; s.rep = !s.rep; s.u = Date.now(); persist(); open(id); }
  function duplicate(id) {
    var s = byId(id); if (!s) return;
    var c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.createdAt = Date.now(); c.u = Date.now();
    var base = s.code + '-C', n = 1, code = base; while (byCode(code)) { n++; code = base + n; }
    c.code = code; all().unshift(c); persist(); renderPage(); toast('اتعملت نسخة: ' + code, true);
  }
  function del(id) {
    var s = byId(id); if (!s) return;
    if (!confirm('حذف العينة ' + s.code + ' وكل قراءاتها؟')) return;
    _cache = all().filter(function (x) { return x.id !== id; });
    persist(); if (curId() === id) setCur(''); closeSheet(); renderPage();
  }
  function exportReg() {
    if (!all().length) { toast('مفيش عينات للتصدير', false); return; }
    var blob = new Blob([JSON.stringify({ app: 'ConcreteCraft', type: 'cc-samples', v: 1, at: new Date().toISOString(), items: all() }, null, 1)], { type: 'application/json' });
    var a = document.createElement('a'), d = new Date();
    a.href = URL.createObjectURL(blob); a.download = 'سجل-العينات-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 400);
  }
  function importFile(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var d; try { d = JSON.parse(String(r.result)); } catch (e) { toast('الملف مش JSON صالح', false); return; }
      var items = Array.isArray(d) ? d : (d.items || []);
      if (!items.length) { toast('الملف مفيهوش عينات', false); return; }
      var add = 0, upd = 0;
      items.forEach(function (it) {
        if (!it || !it.code) return;
        var old = byCode(it.code);
        if (old) { it.id = old.id; all()[all().findIndex(function (x) { return x.id === old.id; })] = it; upd++; }
        else { it.id = it.id || uid(); all().push(it); add++; }
      });
      persist(); renderPage(); toast('استيراد: ' + add + ' جديدة و ' + upd + ' محدّثة', true);
    };
    r.readAsText(f);
  }

  /* ───────── CSS ───────── */
  var CSS = [
    '.sr-strip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#1b2434;border:1px solid #334155;border-right:4px solid #3b82f6;border-radius:10px;padding:9px 12px;margin:0 0 12px;font:600 13px Cairo,system-ui;color:#e2e8f0;direction:rtl}',
    '.sr-strip b{font-size:13px}',
    '.sr-strip .sr-code{font:800 13px Cairo,system-ui;color:#93c5fd;background:#0f172a;border:1px solid #334155;border-radius:8px;padding:2px 9px;direction:ltr}',
    '.sr-mark{font-size:12px;color:#94a3b8}.sr-mark.ok{color:#34d399;font-weight:800}.sr-mark.warn{color:#fbbf24;font-weight:800}',
    '.sr-strip .sr-btn{margin-inline-start:0}',
    '.sr-strip #sr-save{margin-inline-start:auto}',
    '.sr-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid #3b82f6;background:rgba(59,130,246,.12);color:#93c5fd;border-radius:8px;padding:6px 13px;font:700 12.5px Cairo,system-ui;cursor:pointer;text-decoration:none;white-space:nowrap}',
    '.sr-btn:hover{background:rgba(59,130,246,.22)}',
    '.sr-btn.p{background:#3b82f6;color:#fff;border-color:#3b82f6}',
    '.sr-btn.p:hover{background:#2563eb}',
    '.sr-btn.d{border-color:#7f1d1d;color:#fca5a5;background:rgba(127,29,29,.15)}',
    '.sr-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}',
    '.sr-top h1{font-size:20px;margin:0;color:#e2e8f0}',
    '.sr-hb{display:flex;gap:8px;flex-wrap:wrap}',
    '.sr-kp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:12px}',
    '.sr-kp div{background:#243044;border:1px solid #334155;border-radius:12px;padding:12px 14px}',
    '.sr-kp b{display:block;font-size:24px;font-weight:800;color:#e2e8f0}.sr-kp span{font-size:11px;color:#94a3b8}',
    '.sr-card{background:#243044;border:1px solid #334155;border-radius:12px;padding:14px;margin-bottom:12px}',
    '.sr-card h3{margin:0 0 10px;font-size:14px;color:#e2e8f0;border-bottom:1px solid #334155;padding-bottom:8px}',
    '.sr-filters{display:grid;grid-template-columns:2fr 1fr 1.2fr 1fr;gap:8px}',
    '.sr-in{width:100%;background:#0f172a;border:1px solid #334155;border-radius:8px;padding:7px 10px;color:#e2e8f0;font:600 13px Cairo,system-ui}',
    '.sr-in:focus{outline:none;border-color:#3b82f6}',
    '.sr-codein{direction:ltr;text-align:right;font-weight:800;color:#93c5fd}',
    '.sr-thead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}',
    '.sr-thead h3{border:0!important;padding:0!important;margin:0!important}',
    '.sr-hint{font-size:11px;color:#94a3b8}',
    '.sr-wrap{overflow-x:auto}',
    '.sr-t{width:100%;border-collapse:collapse;font-size:13px;color:#e2e8f0}',
    '.sr-t th{background:#3b82f6;color:#fff;padding:7px 8px;text-align:right;font-size:12px;white-space:nowrap}',
    '.sr-t td{padding:8px;border-bottom:1px solid #334155;vertical-align:middle}',
    '.sr-t tbody tr{cursor:pointer}.sr-t tbody tr:hover td{background:#2b3852}',
    '.sr-code{font:800 13px Cairo,system-ui;color:#93c5fd;direction:ltr;display:inline-block}',
    '.sr-cur{font-size:10px;background:rgba(16,185,129,.15);border:1px solid #10b981;color:#34d399;border-radius:999px;padding:0 7px;font-weight:800}',
    '.sr-sub{font-size:11px;color:#94a3b8;margin-top:3px}',
    '.sr-chip{display:inline-block;border:1px solid;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:800;white-space:nowrap}',
    '.sr-pill{display:inline-block;border-radius:999px;padding:0 8px;font-size:11px;font-weight:800}',
    '.sr-pill.ok{background:rgba(16,185,129,.15);color:#34d399}.sr-pill.miss{background:rgba(245,158,11,.15);color:#fbbf24}.sr-pill.na{background:#1e293b;color:#94a3b8}',
    '.sr-tpill{display:inline-block;direction:ltr;border-radius:999px;padding:0 7px;margin:1px;font-size:10.5px;font-weight:800;border:1px solid}',
    '.sr-tpill.ok{background:rgba(16,185,129,.12);border-color:#10b981;color:#34d399}',
    '.sr-tpill.miss{background:rgba(245,158,11,.12);border-color:#f59e0b;color:#fbbf24}',
    '.sr-tpill.na{background:#1e293b;border-color:#334155;color:#94a3b8}',
    '.sr-bar{height:4px;background:#1e293b;border-radius:3px;margin-top:5px;width:96px;overflow:hidden}',
    '.sr-bar i{display:block;height:100%;background:#3b82f6;border-radius:3px}',
    '.sr-act{white-space:nowrap;text-align:left}.sr-act .sr-btn{padding:4px 9px;font-size:11.5px}',
    '.sr-std{font-size:11px;color:#94a3b8;direction:ltr;text-align:right}',
    '.sr-empty{text-align:center;color:#94a3b8;padding:18px}',
    '.sr-cards{display:none}',
    '.sr-c{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px 12px;margin-bottom:9px}',
    '.sr-c-h{display:flex;align-items:center;justify-content:space-between;gap:8px}',
    '.sr-c-r{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#cbd5e1;margin-top:3px}',
    '.sr-c-t{margin-top:7px;text-align:right}',
    '.sr-c-f{display:flex;align-items:center;justify-content:space-between;margin-top:8px}',
    '.sr-modal{display:none;position:fixed;inset:0;background:rgba(3,7,18,.72);z-index:9998;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}',
    '.sr-sheet{background:#1b2434;border:1px solid #334155;border-radius:14px;width:780px;max-width:100%;box-shadow:0 24px 60px rgba(0,0,0,.5);color:#e2e8f0;direction:rtl;font-family:Cairo,system-ui}',
    '.sr-sheet-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid #334155;background:#202a3a;border-radius:14px 14px 0 0}',
    '.sr-sheet-t{font-size:16px;font-weight:800;color:#e2e8f0}',
    '.sr-sheet-s{font-size:11.5px;color:#94a3b8;margin-top:2px}',
    '.sr-x{background:transparent;border:1px solid #475569;color:#cbd5e1;border-radius:8px;padding:5px 12px;font:700 12px Cairo,system-ui;cursor:pointer}',
    '.sr-body{padding:14px 18px}',
    '.sr-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
    '.sr-lbl{display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;font-weight:700}',
    '.sr-val{background:#0f172a;border:1px solid #334155;border-radius:8px;padding:7px 10px;font-size:12.5px;font-weight:700;color:#e2e8f0;min-height:32px}',
    '.sr-sub2{margin:14px 0 8px;font-size:12px;font-weight:800;color:#93c5fd;border-top:1px solid #334155;padding-top:10px}',
    '.sr-ticks{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
    '.sr-tick{display:flex;align-items:center;gap:6px;background:#0f172a;border:1px solid #334155;border-radius:8px;padding:6px 8px;font-size:12px;color:#e2e8f0;cursor:pointer}',
    '.sr-tick i{font-style:normal;margin-inline-start:auto;font-size:10px;color:#94a3b8;direction:ltr}',
    '.sr-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:14px 18px;border-top:1px solid #334155;background:#202a3a;border-radius:0 0 14px 14px}',
    '@media(max-width:900px){.sr-kp{grid-template-columns:1fr 1fr}.sr-filters{grid-template-columns:1fr 1fr}.sr-g3{grid-template-columns:1fr 1fr}.sr-ticks{grid-template-columns:1fr 1fr}}',
    '@media(max-width:640px){.sr-filters{grid-template-columns:1fr}.sr-g3{grid-template-columns:1fr}.sr-ticks{grid-template-columns:1fr}',
    '.sr-wrap{display:none}.sr-cards{display:block}.sr-top{flex-direction:column;align-items:stretch}',
    '.sr-hb{display:grid;grid-template-columns:1fr 1fr;gap:6px}.sr-hb .sr-btn{justify-content:center}',
    '.sr-hb>.sr-btn.p{grid-column:1/-1}',
    '.sr-modal{padding:8px}',
    '.sr-sheet{max-height:calc(100vh - 16px);overflow:auto}',
    '.sr-sheet-h{position:sticky;top:0;z-index:3}',
    '.sr-sheet .sr-t thead{display:none}',
    '.sr-sheet .sr-t tbody tr{display:grid;grid-template-columns:1fr auto;gap:3px 8px;padding:9px 0;border-bottom:1px solid #334155;cursor:default}',
    '.sr-sheet .sr-t tbody tr:hover td{background:transparent}',
    '.sr-sheet .sr-t td{border:0;padding:0}',
    '.sr-sheet .sr-t td:nth-child(1){grid-column:1;font-weight:700;font-size:12.5px}',
    '.sr-sheet .sr-t td:nth-child(2){grid-column:2;color:#94a3b8;font-size:11.5px;direction:ltr;text-align:left}',
    '.sr-sheet .sr-t td:nth-child(3){grid-column:1}',
    '.sr-sheet .sr-t td.sr-act{grid-column:1/-1;display:flex;gap:6px;margin-top:5px}',
    '.sr-sheet .sr-t td.sr-act .sr-btn{flex:1;justify-content:center}',
    '.sr-sheet .sr-foot{gap:6px}.sr-sheet .sr-foot .sr-btn{flex:1 1 45%;justify-content:center}',
    '.sr-strip{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-size:12px}',
    '.sr-strip b{display:none}',
    '.sr-strip .sr-code{grid-column:1;grid-row:1;justify-self:start}',
    '.sr-strip .sr-mark{grid-column:2/4;grid-row:1;text-align:left;align-self:center;font-size:11.5px}',
    '.sr-strip #sr-save{grid-column:1;grid-row:2;margin:0}',
    '.sr-strip #sr-new{grid-column:2;grid-row:2}',
    '.sr-strip a.sr-btn{grid-column:3;grid-row:2}',
    '.sr-strip .sr-btn{padding:6px 4px;font-size:11px;justify-content:center}}'
  ].join('\n');
  function injectCss() { if ($('sr-styles')) return; var st = document.createElement('style'); st.id = 'sr-styles'; st.textContent = CSS; document.head.appendChild(st); }

  /* ───────── التشغيل ───────── */
  function boot() {
    injectCss();
    if ($('sr-root')) { renderPage(); return; }
    strip();
    if (curId()) {
      var s0 = byId(curId());
      if (s0) {
        _loading = true;
        if (s0.f && s0.f[PG()]) applySnap(PG(), s0.f[PG()].s);
        syncSampleNumber(s0.code);
        _loading = false;
      }
    }
    _dirty = false; stripRefresh();
    var t;
    document.addEventListener('input', function (e) {
      var n = e.target; if (!n || !n.closest) return;
      if (n.closest('.sr-strip') || n.closest('.sr-sheet') || n.closest('#sr-modal')) return;
      markDirty();
      clearTimeout(t); t = setTimeout(function () { if (curId()) saveCurrent(PG(), true); }, 900);
    }, true);
    document.addEventListener('change', function (e) {
      var n = e.target; if (!n || !n.closest) return;
      if (n.closest('.sr-strip') || n.closest('.sr-sheet') || n.closest('#sr-modal')) return;
      markDirty();
      clearTimeout(t); t = setTimeout(function () { if (curId()) saveCurrent(PG(), true); }, 400);
    }, true);
  }

  window.SR = {
    open: open, closeSheet: closeSheet, newSheet: newSheet, create: create,
    openSample: openSample, openTest: openTest, clearTest: clearTest,
    duplicate: duplicate, del: del, toggleRep: toggleRep,
    exportReg: exportReg, importFile: importFile,
    saveCurrent: saveCurrent, newSample: newSample, render: renderPage,
    _all: all, _cur: curId, _setCur: setCur
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
