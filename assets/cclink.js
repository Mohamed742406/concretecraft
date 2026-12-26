/* ══════════════════════════════════════════════════════════════════════
   ربط التبويبات — ConcreteCraft
   نفس فكرة «المنصة السريعة» و«منصة التربة»، على تبويبات المنصة دي:

     • الكثافة النوعية والامتصاص للركام الخشن:  C127 → تصميم الخلطة ACI
     • الكثافة النوعية والامتصاص للركام الناعم: C128 → تصميم الخلطة ACI
     • وزن الوحدة الجاف المدكوك:                C29  → تصميم الخلطة ACI
     • معامل النعومة FM:                        C136 → تصميم الخلطة ACI
     • نسبة البري لوس أنجلوس:                   C131 → فحص صلاحية الركام
     • المحتوى الرطوبي للركام:                  أوزان C136 → تصميم الخلطة ACI

   القاعدة: الرقم اللي المستخدم كتبه بإيده مانلمسوش. الرقم اللي سحبناه إحنا
   بنحدّثه لما المصدر يتغير، وتحته سطر بيقول جاي من فين. زرار «سحب كل القيم
   المتاحة من الاختبارات» اللي في الصفحة بيفرض السحب من جديد.

   ملف مستقل — لا يعدّل منطق أي تبويب.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var PUB_KEY = 'cc_link_pub_v1';
  function pg() { return (location.pathname.split('/').pop() || '').replace(/\.html?$/i, ''); }
  function ls(k) { try { return CCk.g(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { CCk.s(k, v); } catch (e) {} }
  function j(k, d) { try { var v = JSON.parse(ls(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(x) ? x : NaN; }
  function fmt(v, dp) { return isFinite(v) ? String(+v.toFixed(dp)) : ''; }

  var LINKS = [
    { k: 'coarseSpecificGravity', src: 'c127', f: 'ssd', dp: 2, w: 'C127 — الكثافة النوعية الكلية (SSD)، سطر ب' },
    { k: 'coarseAbsorption', src: 'c127', f: 'abs', dp: 2, w: 'C127 — نسبة الامتصاص، سطر هـ' },
    { k: 'coarseUnitWeight', src: 'c29', f: 'ub', dp: 0, w: 'C29 — متوسط الكثافة الظاهرية' },
    { k: 'fineSpecificGravity', src: 'c128', f: 'ssd', dp: 2, w: 'C128 — الكثافة النوعية الكلية (SSD)، سطر ب' },
    { k: 'fineAbsorption', src: 'c128', f: 'abs', dp: 2, w: 'C128 — نسبة الامتصاص، سطر د' },
    { k: 'finenessModulus', src: 'c136', f: 'fm', dp: 2, w: 'C136 — معامل النعومة للرمل' },
    { k: 'laLos', src: 'c131', f: 'la', dp: 0, w: 'C131 — نسبة البري لوس أنجلوس (متوسط)' }
  ];

  /* ── نشر نتيجة C131 (الصفحة مش بتاعة نتيجة لوس أنجلوس في cc-raw) ── */
  function publish() {
    if (pg() !== 'c131') return;
    var t = document.querySelector('table');
    if (!t) return;
    var rows = t.querySelectorAll('tbody tr');
    var b = rows[1] ? rows[1].querySelectorAll('input') : null;
    var c = rows[2] ? rows[2].querySelectorAll('input') : null;
    var cell = rows[3] && rows[3].cells[3] ? rows[3].cells[3].textContent : '';
    var v = num(cell);
    var filled = !!(b && c && b[0] && b[0].value.trim() !== '' && c[0] && c[0].value.trim() !== '');
    var pub = j(PUB_KEY, {});
    var cur = pub.c131 || {};
    if (isFinite(v) && filled) {
      if (cur.la !== v) { pub.c131 = { la: v, at: Date.now() }; lsSet(PUB_KEY, JSON.stringify(pub)); }
    } else if (cur.la != null) {
      delete pub.c131; lsSet(PUB_KEY, JSON.stringify(pub));
    }
  }

  /* ── قراءة قيمة من تبويب مصدر ── */
  function srcVal(l) {
    if (l.src === 'c136') {
      var g = j('cc-c136', null);
      var v = g && g.fm != null ? num(g.fm) : NaN;
      return isFinite(v) && v > 0 ? v : null;
    }
    if (l.src === 'c131') {
      var p = j(PUB_KEY, {});
      var x = p.c131 && p.c131.la != null ? num(p.c131.la) : NaN;
      return isFinite(x) && x > 0 ? x : null;
    }
    var raw = j('cc-raw', {});
    var e = raw[l.src];
    var r = e && e.res && e.res[l.f] != null ? num(e.res[l.f]) : NaN;
    return isFinite(r) && r > 0 ? r : null;
  }

  /* ── المحتوى الرطوبي من أوزان C136 ── */
  function mcSources(kind) {
    var g = j('cc-c136', null), out = [];
    if (!g) return out;
    var list = [];
    if (kind === 'fine') { if (g.std && g.std[2]) list.push(['رمل', g.std[2]]); }
    else {
      if (g.std && g.std[0]) list.push(['سن 3/4', g.std[0]]);
      if (g.std && g.std[1]) list.push(['سن 3/8', g.std[1]]);
      (g.custom || []).forEach(function (c) { if (c && c.data) list.push([c.name || 'مقاس مخصص', c.data]); });
    }
    list.forEach(function (x) {
      var o = parseFloat(x[1].orig), d = parseFloat(x[1].dry);
      if (isFinite(o) && isFinite(d) && o > 0 && d > 0 && o >= d) out.push({ n: x[0], mc: Math.round((o - d) / d * 10000) / 100 });
    });
    return out;
  }

  /* ── خانة الإدخال ── */
  function field(k) { return document.querySelector('#root input[data-k="' + k + '"]'); }
  function setField(el, v) {
    var s = String(v);
    if (el.value === s) { el.dataset.ccAuto = '1'; return false; }
    el.value = s;
    el.dataset.ccAuto = '1';
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    return true;
  }
  function isAuto(el, v, dp) {
    if (el.dataset && el.dataset.ccAuto === '1') return true;
    if (String(el.value == null ? '' : el.value).trim() === '') return true;  /* خانة فاضية = مفيش قيمة يدوية */
    var cur = num(el.value);
    var target = num(fmt(v, dp));
    return isFinite(cur) && isFinite(target) && Math.abs(cur - target) < 1e-9;
  }

  function noteFor(el, k, html) {
    var pull = document.querySelector('[data-pullrow="' + k + '"]');
    var anchor = pull || el.closest('.space-y-1') || el.parentNode;
    var id = 'ccLink_' + k;
    var n = document.getElementById(id);
    if (!n) {
      n = document.createElement('div');
      n.id = id;
      n.className = 'cc-link-note no-print';
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(n, anchor.nextSibling);
    }
    if (n.innerHTML !== html) n.innerHTML = html;
  }
  function clearNote(k) { var n = document.getElementById('ccLink_' + k); if (n) n.remove(); }

  /* ── المزامنة ── */
  var manual = {};
  function syncOne(l, force) {
    var el = field(l.k);
    if (!el) { clearNote(l.k); return 0; }
    var v = srcVal(l);
    if (v == null) { clearNote(l.k); return 0; }
    var n = 0;
    if (force) delete manual[l.k];
    if (!manual[l.k] && isAuto(el, v, l.dp)) {
      if (setField(el, fmt(v, l.dp))) n++;
      noteFor(el, l.k, '<span class="cc-ln-ok">✔ مسحوبة أوتوماتيك</span> من نتيجة تبويب <b>' + l.w + '</b> — الرقم بيتحدّث لوحده لو نتيجة الاختبار اتغيرت.' +
        ' <a href="#" data-cclink-manual="' + l.k + '">أدخلها يدوي</a>');
    } else {
      manual[l.k] = 1;
      noteFor(el, l.k, '<span class="cc-ln-man">مكتوبة بإيدك — مش بنلمسها</span> · المتاح من <b>' + l.w + '</b> = <b dir="ltr">' + fmt(v, l.dp) + '</b>' +
        ' <a href="#" data-cclink-pull="' + l.k + '">اسحب القيمة</a>');
    }
    return n;
  }
  function syncMc(kind, force) {
    var k = kind + 'MoistureContent';
    var el = field(k);
    if (!el) { clearNote(k); return 0; }
    var list = mcSources(kind);
    if (list.length !== 1) {
      clearNote(k);
      if (list.length > 1) {
        noteFor(el, k, '<span class="cc-ln-man">فيه أكتر من مصدر</span> — اختر النسبة من القائمة اللي تحت الخانة، أو اكتبها بإيدك.');
      }
      return 0;
    }
    var v = list[0].mc;
    if (force) delete manual[k];
    var n = 0;
    if (!manual[k] && isAuto(el, v, 2)) {
      if (setField(el, fmt(v, 2))) n++;
      noteFor(el, k, '<span class="cc-ln-ok">✔ مسحوبة أوتوماتيك</span> من أوزان تبويب <b>C136</b> (' + list[0].n + '): (الوزن الأصلي − الجاف) ÷ الجاف × 100 = <b dir="ltr">' + fmt(v, 2) + '%</b>.' +
        ' <a href="#" data-cclink-manual="' + k + '">أدخلها يدوي</a>');
    } else {
      manual[k] = 1;
      noteFor(el, k, '<span class="cc-ln-man">مكتوبة بإيدك — مش بنلمسها</span> · المحسوبة من أوزان C136 (' + list[0].n + ') = <b dir="ltr">' + fmt(v, 2) + '%</b>' +
        ' <a href="#" data-cclink-pull="' + k + '">اسحب القيمة</a>');
    }
    return n;
  }
  var busy = false;
  function syncAll(force) {
    if (busy) return 0;
    busy = true;
    var n = 0;
    LINKS.forEach(function (l) { try { n += syncOne(l, force); } catch (e) {} });
    try { n += syncMc('coarse', force); } catch (e) {}
    try { n += syncMc('fine', force); } catch (e) {}
    busy = false;
    return n;
  }

  /* ── الأزرار ── */
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('[data-cclink-manual]');
    if (m) {
      e.preventDefault();
      var k = m.getAttribute('data-cclink-manual');
      manual[k] = 1;
      var el = field(k);
      if (el) { el.value = ''; try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} el.focus(); }
      syncAll(false);
      return;
    }
    var p = e.target.closest && e.target.closest('[data-cclink-pull]');
    if (p) {
      e.preventDefault();
      var k2 = p.getAttribute('data-cclink-pull');
      delete manual[k2];
      var el2 = field(k2);
      if (el2) delete el2.dataset.ccAuto;
      syncAll(false);
      return;
    }
    /* زرار الصفحة نفسه: «سحب كل القيم» أو «سحب» خانة أو المثال/إعادة التعيين */
    var t = e.target.closest && e.target.closest('[data-pullall-btn],[data-pullk],[data-demo],[data-pull]');
    if (t) {
      if (t.hasAttribute('data-pullall-btn') || t.hasAttribute('data-demo')) manual = {};
      else if (t.hasAttribute('data-pullk')) delete manual[t.getAttribute('data-pullk')];
      else if (t.hasAttribute('data-pull')) delete manual[(t.getAttribute('data-pull') === 'fine' ? 'fine' : 'coarse') + 'MoistureContent'];
      setTimeout(function () { syncAll(true); }, 60);
    }
  }, true);

  /* المستخدم بيكتب بإيده → الرقم يدوي */
  document.addEventListener('input', function (e) {
    if (!e.isTrusted) return;
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var k = el.getAttribute('data-k');
    if (!k) return;
    if (!LINKS.some(function (l) { return l.k === k; }) && !/MoistureContent$/.test(k)) return;
    manual[k] = 1;
    if (el.dataset) delete el.dataset.ccAuto;
    var l = LINKS.filter(function (x) { return x.k === k; })[0];
    if (l) {
      var v = srcVal(l);
      if (v != null) noteFor(el, k, '<span class="cc-ln-man">مكتوبة بإيدك — مش بنلمسها</span> · المتاح من <b>' + l.w + '</b> = <b dir="ltr">' + fmt(v, l.dp) + '</b> <a href="#" data-cclink-pull="' + k + '">اسحب القيمة</a>');
    }
  }, true);

  /* ── التشغيل ── */
  function boot() {
    if (pg() === 'c131') {
      publish();
      setInterval(publish, 1500);
      document.addEventListener('input', function () { setTimeout(publish, 30); }, true);
      document.addEventListener('change', function () { setTimeout(publish, 30); }, true);
      return;
    }
    if (pg() !== 'mix') return;
    injectCss();
    syncAll(false);
    /* بعد أي إعادة رسم للصفحة (تبديل تبويب داخلي أو تعديل) نرجع نظبط القيم والملاحظات */
    var pending = null;
    function later(ms) {
      if (pending) clearTimeout(pending);
      pending = setTimeout(function () { pending = null; syncAll(false); }, ms || 250);
    }
    document.addEventListener('click', function () { later(260); }, true);
    document.addEventListener('change', function () { later(260); }, true);
    setInterval(function () { syncAll(false); }, 1200);
    window.addEventListener('storage', function (e) {
      if (e && e.key && /cc-raw|c136|link_pub/.test(e.key)) syncAll(false);
    });
  }

  var CSS = [
    '.cc-link-note{font-size:11px;line-height:1.7;margin:2px 0 8px;padding:5px 9px;border-radius:8px;background:rgba(37,99,235,.10);border:1px dashed rgba(96,165,250,.45);color:#bfdbfe;font-weight:600}',
    '.cc-link-note b{color:#e2e8f0;font-weight:800}',
    '.cc-link-note a{color:#93c5fd;font-weight:800;text-decoration:underline;margin-inline-start:4px}',
    '.cc-ln-ok{color:#34d399;font-weight:800}',
    '.cc-ln-man{color:#fbbf24;font-weight:800}',
    '@media print{.cc-link-note{display:none!important}}'
  ].join('\n');
  function injectCss() {
    if (document.getElementById('ccLinkStyles')) return;
    var st = document.createElement('style'); st.id = 'ccLinkStyles'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  window.CCLINK = {
    sync: function () { var n = syncAll(true); return n; },
    refresh: function () { syncAll(false); },
    values: function () {
      var o = {};
      LINKS.forEach(function (l) { var v = srcVal(l); if (v != null) o[l.k] = v; });
      ['coarse', 'fine'].forEach(function (kd) { var m = mcSources(kd); if (m.length === 1) o[kd + 'MoistureContent'] = m[0].mc; });
      return o;
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
