# ConcreteCraft rebuild state (11:25)
Done and verified (calcs equal to original by probe, no JS errors, screenshot diff 0 for initial render):
c127, c128, c131, d2419, c29, c117, c88, c142, d4791, c40 (c40 has no calcs).
Shared shell (assets/shell.js): theme, language (63 strings), file menu, save/open (localStorage concretecraft-projects, own format), nav links, tile links, card collapse, guide, test info, C33 tables, cost dialog (static), print settings dialog (values not wired), project info -> header sync, Doc ID random, per-test print flow.
print-fix.css linked in all pages. See FIXES.md.
In progress: c138 (static page, no calcs found in original). Built but not yet verified visually.
Pending: c39, c136, index.html (landing + tests unit), mix.html, dashboard, cost calc, compliance check button, real PDF export (jsPDF), report styles, clients register (end, with Firebase).
Build: python3 /tmp/build.py <pages> from DOM captures in /tmp/cc_ref/<page>x.html. Probe scripts: /tmp/probe.py, probe2.py, clk.py, cmp.sh.
Known unmatched details: original blanks an input typed as 0 (mine keeps 0); print settings values not applied; hidden duplicate tables of d4791 are in DOM only.

## 12:25 state
- index.html + assets/index.js DONE (pixel match). tests.html DONE (header text fixed only).
- mix.html + assets/mix.js: FORM DONE (4 tabs, accordions, toggles, validation box, lock, calc button). Calc code = verbatim original (window.CCMIX.calc). window.CCMIX.onResult(result,state,info) is the hook for the results view.
- NEXT: results view (original component B8e in /downloads/file-3db33d77.html at offset 1591434, ~73KB; stripped copy /tmp/b8e_s.txt): header badges, PDF button, tabs results/cost, optimization card (v8e), 5 value cards (vv), admixtures (y8e), b8e, w8e, C8e charts, design steps (El), abs-volume grid, batch weights table + more. Then dashboard (e6e at ~1785000), cost tab, PDF export, compliance button.
- 12:28 C29 negative-density warning DONE (FIXES 13), C117 listed as needs spec. Not yet reported to parent (include in next batch).
- 12:46 mix results view DONE via assets/mixres.js (original B8e code + tiny renderer). Remaining: dashboard (e6e), real PDF, compliance button, report styles, clients register(end).
- 12:50 dashboard.html + assets/dashboard.js (original dashboard component via CCRT; charts SVG approx). Nav 'لوحة التحكم' -> dashboard.html. Reads/deletes concretecraft-projects.
- 12:50 shell.js save() now also writes original-shaped fields (projectInfo, inputs, mixResult on mix) so dashboard lists saved projects; dashboard dh() tolerates missing fields. Verified by test (record saved with mixResult cement 416).
- 12:55 quality.html done (see FIXES.md)

## 15:03 update
- Live reports: all 13 test pages render 1 page in Modern with varied inputs; no Arabic or NaN text found in PDF text.
- Save: project record stores sig, style, rem (verified in localStorage via Ctrl+S). Restore code in apply() present, reload restore not tested end to end.
- Not done: mix charts, Classic mix pagination polish, full manual test images for all styles.

## 15:31 update
- Final full-size image set: /downloads/out/final/{color,classic,modern,formal}_{mix_p1,mix_p2,c136,c39,c40,quality}.png
- Open: C29 rounding (10 kg/m3 per spec vs 1), mix charts from original (donut is an approximation), dashboard report not tested, Remarks/empty space on short pages.
