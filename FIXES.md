# Fixes vs original (approved by user 11:22). Calculations are untouched.
1. Print: light colours forced when printing (print-fix.css). Original printed white text on white and dark header.
2. Print: the screen copy and the print copy of each test body printed twice. Screen copy hidden in print.
3. Print: test card may break across pages, table rows never split, table header repeats, footer stays together.
4. Report header test list now matches the 13 test tiles plus C33 limits (was C127..C142 with C33, missing D2419, D4791, C40, C138/C143, C39).
5. C127/C128: Arabic labels for Bulk and Apparent now say "الكثافة النوعية الكلية" and "الكثافة النوعية الظاهرية" (original said "الكثافة الظاهرية" for Bulk and "الكثافة الحقيقية" for Apparent, which did not match the English labels beside them).

## C39 (approved by the user 12:12)
6. Header badge: before = always green "مطابق — N عينة" regardless of results. After = verdict from the 28-day samples using ACI 318-19 26.12.3.1 (average of every 3 consecutive >= f'c, no single result < f'c - 3.5 MPa); red "غير مطابق" on failure, neutral (count only) when f'c is blank or there is no 28-day sample.
7. Summary cards: before = average/min/count over all samples whatever the age (label said 28 days). After = 28-day samples only; shows "—" and 0 if there are none.
8. Strength colour: before = fixed 20 MPa (green >= 20, yellow below). After = against entered f'c on 28-day samples: green >= f'c, yellow between f'c-3.5 and f'c, red below f'c-3.5; neutral when f'c blank or age is not 28 (early-age results are not judged).
9. "إضافة عينة": before = silently did nothing if the last row's load was blank. After = always adds a row (new row copies the last row's diameter; age 28; today's date).

## C136 (approved: "fix any errors", 12:13)
10. Stale inputs: before = after switching aggregate type (3/4, 3/8, sand) the cumulative-weight inputs kept the numbers typed for the previous type while the table showed zeros (inputs and calculation disagreed). After = every type keeps its own weights; switching back restores them.
11. Negative MC / washing loss: before = original weight below dry weight showed "MC = -10%", and washed weight above dry showed a negative loss. After = a warning chip instead of a negative number ("الأصلي أقل من الجاف" / "بعد الغسيل أكبر من الجاف").
Needs spec (left as original): fineness modulus uses only #4 to #100 (for coarse aggregate C125 also counts 3/4", 3/8" etc); limits tables for BS 882 and ECP were copied as found in the original, not checked against the standards (no standard sent yet); blended-curve value for a sieve that a component does not list (assumed 100 above its top sieve, 0 below its last): ASSUMED.
12. C136 print: before = the orphan label 'المواصفة:' printed alone at the bottom of page 1 (its buttons are print-hidden). After = hidden in print.

## Mix page notes (12:25)
- NEEDS CHECK (not changed): the aggregate-shape option says "مدور — يقلل الماء 8%" and the form's water-adjustment chip subtracts 8%, but the calculation takes off a fixed 15 L/m3 (about 7% at 208 L). Label and calc disagree in the original. Left as is until the user decides.
- NEEDS CHECK (not changed): "useRoundedAgg" flag exists in the calc but has no control in the form.
- Original "حساب الخلطة" button gave no visible result in automated runs. The calc code was copied from the original source (assets/mix.js) and gives fcr=33.3, water 208, cement 416, coarse 992, fine 709, volume sum 1.000 for the default inputs.

## 13. C29 negative density (12:28)
- Before: gross weight below the container weight gave a negative net weight and negative density, shown as normal numbers and averaged in. After: that column shows "⚠ أقل من وزن الوعاء" in red, and the average, density and voids rows show "—" until the weights are fixed. Normal cases unchanged.
## Needs spec (no change)
- C117: the 5% sand limit depends on the concrete-type note in ASTM C33. Not changed. Needs the user's decision or the spec.

## Mix results view (12:46)
- assets/mixres.js: the original results components (cards, optimization card, admixture table, batch calculator, mix proportions, strength development, design steps, absolute volume, weights table, water adjustments, analysis, recommendations, cost tab) run unchanged through a small renderer, so text and numbers come from the original code. Only the two charts (pie, bar) are my own SVG.
- BUG found and fixed in my own port: calc threw "de is not defined" when admixtures or SCM were on (missing helper). Fixed in mix.js.
- Observed in the original (not changed): the "الأسمنت" card range bar etc. are as in the original; "تصدير PDF" uses window.print for now (original used jsPDF with a preview).

## FIX-14 print: mix results cards/charts avoid page split (print-fix.css). Mix results print = 7 white pages, verified by render (12:50).

## Compliance check (12:55)
- quality.html + assets/quality.js: original results component q8e and its calculators (mq, vq, xq, yq, Fw, qP, bq, pq, gq) run unchanged. Inputs come from cc-raw in localStorage, saved by each test page (C127,C128,C29,C131,C117,C142,C88,D2419,D4791). Test pages also restore their inputs when reopened.
- Bar charts are my own SVG. 'Check Compliance' on tests.html opens quality.html. Print = 6 pages.
- NOT covered: C40, C136, C138, C39 (not in the original compliance summary). C29 voids need the aggregate SG field filled.

## FIX-15/16 (13:15, approved by the user at 12:12-12:13 "fix any errors"; source ACI 211.1-22 Table 5.3.3 and 5.3.3.1)
FIX-15 Water table values (mix.js and mixres.js)
- Non-air-entrained, slump 75-100 mm, sizes 9.5/12.5/19/25/37.5/50 mm. Before: 237/222/208/196/181/172 (the 5-6 in. row). After: 228/217/202/193/178/169 (3-4 in. row, lb/yd3 x 0.5933).
- Air-entrained, slump 150-175 mm. Before: 211/199/187/178/166/160 (5-6 in. row). After: 217/205/193/184/172/166 (6-7 in. row).
FIX-16 Rounded aggregate. Before: fixed -15 L/m3 (label and calc). After: -8 % of base water (Table 5.3.3.1), label "ركام مدور (−8%)".
Effect, default input set (f'c 25, slump 75-100, 19 mm): water 208 -> 202, cement 416 -> 404, coarse 992 -> 992, fine 709 -> 734, volume sum 1.000.
Air-entrained, slump 150-175 (rest default): water 187 -> 193, cement 456 -> 471, fine 651 -> 623.
Rounded aggregate, slump 75-100 (rest default): adjusted water 193 -> 186 (base 202, -8% = 16 L), cement 386 -> 372, fine 773 -> 804.
Not changed (needs the user's decision): WRA/HRWRA percentages. The app lets the user choose 10-15 % and 20-30 % (defaults 12 and 25). ACI 5.3.3.1 lists -5 % and -12 %. These are user inputs from product data, so I left them.

## FIX-17 print (13:19): body zoom .94 and tighter ISO footer in print-fix.css. Before: C39 = 2 pages (footer alone on page 2). After: 1 page. C138 stays 2 pages (content is 1.3 pages, cards do not split).

## 13:20 specs D2419-14, C33-16, D4791-99 reviewed. No code change: the differences found are rounding/limit decisions (see SPEC_DIFFS J, K, L).

## FIX-18 (13:26, approved by the user 13:24): clay lumps limit by concrete class (quality.html / quality.js)
Before: fixed limit 1 % for clay lumps (no source in C33). After: selector "فئة الخرسانة (ASTM C33 جدول 4)" above the report, stored in localStorage cc-class. Coarse limit = Table 4 column "Clay lumps and friable particles": 1S 10, 2S 5, 3S 5, 4S 3, 5S 2, 1M 10, 2M 5, 3M 5, 4M 5, 5M 3, 1N 5, 2N 10. Fine limit 3.0 (Table 2) shown in the same limit text. The limit appears next to the result (list row, summary, chart). No class chosen = not evaluated (grey), not pass/fail. Selector hidden in print, class stays in the limit text.
Note: the user said "Table 3"; the class limits are in Table 4 (Table 3 is the coarse grading). Tested: 4% loss -> fails 4S (3), passes 3S (5), no JS errors.

## FIX-19 (13:27): quality page scored tests with no stored input as pass/fail (D2419 with no data = red 0 % vs min 75; others green 0 %)
Before: a test whose page was never filled got computed from zeros, e.g. D2419 average 0 < 75 = fail, LA 0 <= 40 = pass, and the header counted it as entered (7/7). After: a test whose page has no stored input (cc-raw) is "لم يُدخل" (not evaluated, grey), not counted in pass/fail, and the entered count shows only real tests. Tests with real input are unchanged. A test the user filled with zeros still counts as entered.

## Reports (14:50)
- New report template (assets/report-tpl.js): English, LTR, A4, 4 styles with different layouts (color, classic with project data on top, modern, formal). Replaces page-screenshot PDFs on test pages.
- Live reports (assets/report-live.js): the report reads each test page's own fields, tables and charts when you press Print/Export; nothing is typed again. Pages are measured and split by rows with the table header repeated.
- Report dialog (assets/report-ui.js): style picker, three signature rows (name + uploaded image, saved in the browser), remarks.
- Mix design report (CC_mixBuild in mixres.js) and quality report (CC_qualityBuild in quality.js) use the same template and read their own results.
- Project save now stores signatures, report style and remarks (rec.sig, rec.style, rec.rem) and restores them on open. NOT yet tested end to end.
- C40: the colour plate buttons did nothing in this build. Now selecting a plate works (pass if plate 3 or lower, else C87 note), same logic as the original.
- Not done yet: mix report does not include the original PDF's charts; old raster PDF files (pdf.js, html2canvas, jsPDF) are still in the folder but unused by test pages.

## Reports (14:55)
- C40: duplicate section merged; Result shows pass/fail meaning.
- C39: extra empty column removed; 28-day summary cards and Acceptance (ACI 318-19 26.12.3.1) now in the report.
- C136: report matches page DOM exactly; odd values came from random test inputs.
- tfoot rows included in tables (C136 Fineness Modulus label still to check).
- Mix classic pagination: fit threshold raised; still not verified.
- Save/reopen of signature, style, remarks: code added in shell.js, NOT tested.

## C29 formula check (15:13) against ASTM C29/C29M-23 (file-019d13ad.pdf, sent by the user)
- Eq.1 M=(G-T)/V: page matches. Eq.2 MSSD=M[1+A/100]: page matches. Eq.3 Voids=100[(S*W)-M]/(S*W), W=998 kg/m3: page matches.
- Spec 11.1 says report bulk density to the nearest 10 kg/m3; page rounds to 1. Not changed (rounding changes not approved).
- Spec 10.3 gets V=(H-P)/D from water mass; page takes V typed, or from diameter/height, or defaults 0.00283 m3. Not changed.
- Report reads the page's own values (verified: realistic inputs give 1661/1696/1731, avg 1696, SSD 1716, voids 35.87%).

## Report layout (15:13)
- Tables are never split across pages; whole table moves to next page.
- Charts shrink to keep Remarks and signature on the same page; layout gaps tighten before an orphan last page is created.
- Fixed lost labels: C29 Voids row, C88 totals, C136 Fineness Modulus.

## Reports full-size check (15:31)
- Looked at full-size renders: C39 (real cylinders, color/classic/formal), C40 (plate 4, modern/classic/formal), C136 (color/formal, real sieve data), mix p1/p2 (color, classic, formal, modern p1), quality (classic, modern).
- C39 sections renamed: Test Setup, Strength Summary (28-day samples), Cylinder Test Records. C136: Sample Weights, Sieve Results; meaningless "gm" totals under Min/Max dropped from the Fineness Modulus row.
- Mix: component distribution donut chart added (approximation, drawn from the mix volumes; not copied from the original).
- Header date falls back to today when Test Date is empty.
- Save, page reload, reopen project: sig/style/remarks restored (tested on C39 with a real reload).

## Reports review (16:00)
- Total row labels were blank in C142 and D4791 reports (Arabic only). Now "Total".
- Checked full-size: C88 classic, C142 color, D4791 modern. No unlabeled rows found in C117, C127, C128, C131, C29, D2419, C88 text scan.

## 16:08 spec/realistic checks
- C127/C128: spec reports absorption to nearest 0.1%; page shows 2 decimals (1.75, 2.04). NOT changed (rounding not approved). Relative density 0.01 matches.
- C88: spec 11.1.4 reports weighted loss to nearest 1 (see spec); page shows 2 decimals (4.66). NOT changed.
- Realistic-value tests (C127,C128,C117,C131,D2419,C142,D4791,C88,C29,C138,C39,C136): hand calcs match; 1 page in 4 styles (text check only).
- C138 page has no calc script (c138.js empty), same as original static form.

## 16:11 (parent checks)
- C39 acceptance: grouping of companion cylinders was NOT implemented (each cylinder counted as a test). Now: 28-day cylinders grouped by date (ASSUMED grouping), a test needs >=2 cylinders; floor f'c-3.5 on test averages; rolling 3-test mean >= f'c needs >=3 tests, else "Not evaluated". Formulas unchanged.
- C40: label reworded: "Darker than reference (plate above 3) - C87 follow-up indicated, pending project requirements". Logic (fail above 3) unchanged. Matches C40/C40M-16 11.1.

## 17:13 spec compares (no calc changed)
- C117 (file-9e31beef 10.1, 11.1.1): formula A=(B-C)/B*100 matches. Report to 0.1% (whole number if >=10%); page 2 decimals. Limits 1/1/5 are not from C117 (C33) - unverified here.
- C142 (file-8c29cefa 8.1): formula matches; spec reports to nearest 0.1%, page 3 decimals.
- D4791 (file-51d72c96 9.1): spec computes % per sieve size to nearest 1%; page gives only FI/EI from totals (2 decimals) per sample. Difference, not changed.
- D4791 report: two samples (3/4 in, 3/8 in) now titled by sample (was "- Data").
- D2419 Arabic text garbled in extraction: not compared. C131, C136, C138 spec files not among supplied PDFs: not compared.
- Image check at 110 dpi contact sheets: color, classic, modern viewed; formal NOT viewed.

## 18:33 Spec rounding applied (user-approved via parent). Internal values keep full precision; formulas unchanged. Applied to page cells and therefore the report.
- C29 (C29M-23 11.1/11.2): bulk density (each trial, average, OD, SSD) to nearest 10 kg/m3; voids to nearest 1%. Before: averages were computed from densities already rounded to 1; now averages/voids use unrounded values.
- C127 (11.x): absorption to nearest 0.1% (was 2 decimals). Relative density 0.01 unchanged.
- C128: absorption to nearest 0.1% (was 2 decimals). Relative density 0.01 unchanged.
- C88 (11.1.4): weighted total loss to whole number (was 3 decimals). Per-sieve rows and group subtotals unchanged (spec silent).
- C117 (11.1.1): % finer to 0.1%, whole number if >=10% (was 2 decimals). Pass/Fail uses unrounded value.
- D4791 (9.1): FI and EI to nearest 1% (spec is per sieve size; page gives totals per sample only, so totals are rounded; per-sieve columns not added).
- D2419 (Arabic translation 12.x): each SE and the average raised to the next whole number (was 1 decimal, half-up). Taken from the translation text; garbled extraction, example 41.2/43.8/40.9 -> 42/44/41 -> 43 matches.
- C39 (10.1.6): strength to 0.1 MPa (was 2 decimals); average/min in summary to 0.1; ACI check now uses unrounded strengths.
- Not changed (spec silent or not supplied): C142, C131, C136, C138, C40.

## 18:45 D2419 checked against English D2419-14 (file-80c97ce1)
- 12.1: SE = sand reading/clay reading x 100 to 0.1% - page formula matches. 12.2: if not whole, report next higher whole number. 12.3: average the whole numbers, raise to next whole. Matches the 18:33 change (example 41.2/43.8/40.9 -> 42/44/41 -> 43 confirmed in English text).
- Small change: each SE now goes to 0.1 first (12.1) and then up to the whole number, as the spec orders it. Only differs from before for values within 0.05 above a whole number.

## 18:50 Example button (every one of the 13 test pages) - assets/example.js
- Header button "مثال تجريبي" (next to Print Settings) fills a realistic, hand-checked example through the page's own input events; then print/report preview works. Tested all 13 pages: click -> report preview shows the computed values.
- Hand checks: C29 net 4.7/4.8/4.9 kg, V 0.00283 -> 1660.8/1696.1/1731.4 -> 1660/1700/1730, avg 1700, SSD 1720, voids 34.64 -> 35%. C39 (f'c 30): 3 tests (2 cylinders each) 31.8/30.8/32.4, mean 31.7 -> Pass; 28-day avg 31.7 min 30.6. C40 plate 2. C88 weighted 4.66 -> 5. C117 1/1/4%. C127 1.75->1.8%, 2.55/2.59/2.67. C128 2.04->2.0%, 2.58/2.63/2.72. C131 22/21.6/avg 21.8. C136 all sieves O.K. (changed values so the example passes), FM 1.93 (page uses #4-#100 only). C138 mix B-018. C142 0.75. D2419 78/79 -> 79. D4791 FI 8%, EI 6% (6.45; chosen to avoid a .5 tie), second sample 9%/7%.
- BUG FOUND+FIXED: C138 screen fields were not linked to the print copy (assets/c138.js was empty), so the report was blank when typing normally. Now mirrored both ways.
- Mix tab has no example button (not a test tab).

## 19:10 Three UI layouts (A workbench / B ribbon / C cockpit) - assets/skin.js, skin.css, skin-tokens.css
- Layout switch A|B|C + day/night toggle in header, both remembered (localStorage). Side list of the 13 tests in all layouts (grouped, collapsible; drawer on phone). Phone bottom nav.
- NOT built: the "live results inspector" panel from the layout-A mockup.
- Fixed during test: phone header overflow (489px -> 390px); header labels wrapping; header nav hidden (side list/rail/ribbon replace it).
- Re-verified on all 13 pages: example button -> CC_reportAuto -> report iframe has text; side list has 13 links; file menu present.

## 20:35 - Custom fields (Project Information)
- Added assets/custom-fields.js (add/remove label+value, localStorage cc-custom, compact grid, preset chips). Linked in 13 test pages.
- report-live.js: custom fields appended to the report header; modern style shows them in a separate "Additional Information" grid (4 per row).
- shell.js: saved/restored with the project.
- No calculation changes. Mix page not covered. Page's own print header (iso-header) does not show them.

## 20:38 - Custom fields: mix page + page print header
- mix.html: custom-fields.js added (input block + mix report "Additional Information").
- shell.js: custom fields shown inside the page header (.iso-header) on all pages incl. mix result (synced on change and beforeprint).
- Regression on 13 tests: example, add field, stored, shown, in report (escaped), page header, calc data identical.

## 20:45 - Report page fill
- report-live.js: per-page fit now grows, in order: page zoom (<=1.0), table font (--tz <=1.4), row padding (--ty <=14px), zoom (<=1.1), block gap (<=22px), Remarks box height (--rh <=420px). Measured against real layout. Content and calculations unchanged.
- report-tpl.js: .tb font-size uses --tz; .rem min-height uses --rh.

## QR verification (same system as the lab platform)
- New: assets/qrcode.js (MIT QR generator, local), assets/ccver.js, verify.html, fbconfig.js. Report dialog, BS report and all test reports carry a QR in the signature strip.
- Scan opens verify.html: original report, read-only, banner original / modified / replaced. Publishing needs lab login (Firebase Email/Password or Google) from the gear icon; scanning needs no login.
- Firebase config (apiKey, projectId, baseUrl) in fbconfig.js or the settings panel. Upload verify.html and fbconfig.js next to the pages.

## QR export + cover
- زر تحميل الكيو ار PNG في معاينة التقرير وفي BS (ينشر أولا لو مسجل دخول، يرفض لو لا).
- الغلاف: assets/img/cover.jpg في هيدر index.html.

## final6 - admixtures (optional second mix)
- BS/BRE page: optional "second mix with additions" block (pfa, ggbs, silica fume, WRA/HRWRA). Base calculation unchanged (verified identical output with the block on or off). Side-by-side table: Portland cement, additions, total binder, water, aggregates, w/c and w/binder, cement saving. Also in the English report (section 3).
- Rules: pfa from BRE Table 9 Part B, Table 10, Fig 4 (9.2.2, 9.2.3, 9.3); ggbs water -5 kg/m3 (BRE 10.2.1), replacement % and extra binder entered by user (10.3). Silica fume: no BRE rule, 1:1 and user-entered water change. Chemical water reduction is user-entered (ACI 5.3.3.1 hint only). BS 8500-1 A.4.2 note and Table A.6 limits check.
- ACI page: engine unchanged. Labels now cite ACI 211.1-22 7.3.1-7.3.3 and 6.3; engine limits beyond ACI are labelled as such.

## final7 - three tabs (without / with additions / comparison) + wider lists
- ACI page (mix): result tabs "بدون إضافات / بإضافات / مقارنة". Plain mix is calculated with all additions forced off, so its numbers equal the old no-addition result exactly. Each tab has its own English report (button "طباعة تقرير هذه الخلطة"). Comparison shows Portland cement, SCM, total cementitious, water, w/cm, aggregates, air, unit weight, cement+SCM cost.
- Cement label fix (display only, engine unchanged): in ACI the headline "cement" is total cementitious (Portland + SCM). Reports now show "Total cementitious" and a separate "Portland cement" row when an SCM is used.
- New SCMs in ACI: metakaolin (ACI 7.3.4: 5-15%), natural pozzolan (ACI 7.4: 10-20%), rice husk ash (ACI Table 7.2, no range), limestone powder (BS 8500-1 Table A.6: 6-20% in IIA; no ACI range). SG and water change are user fields (no source value).
- WRA type A/D/E and HRWRA type F/G selectors (ASTM C494 list in ACI 6.x). Water reduction values stay user fields except ACI Table 5.3.3.1 defaults (WRA 5, HRWRA 12).
- BS/BRE page: same three tabs; extra minerals (metakaolin, natural pozzolan, rice husk ash, limestone powder); chemical types A-G, AEA, SRA, corrosion inhibitor, permeability reducer; optional price fields for cost comparison. Reports are English only and fit one A4 page in every tab.
- Not added: SAP (no reference in the supplied standards). Unsourced numbers (water effect of B, C, SRA, CI, WP, RHA etc.) are user fields.

## final8 (in progress)
- mix.js: removed unsourced silent water defaults (retarder -3, accelerator +3, SRA +2, silica fume +5, WRA+HRWRA -3, clamps 15/30). Retarder/accelerator/SRA/SCM water now user fields (empty = no effect). WRA min 5 (ACI 6.3), HRWRA 12-40 (ACI 6.3). Default dosages empty (supplier data). Plain mix unchanged: 459 cement / 202 water.
- Signatures: editable role names (stored in cc-sig.roles) in report dialog; BS English report now has Tested/Reviewed/Approved block with names/images; ACI/other reports use the same roles.
- Demo button "مثال تجريبي (تجريبي)" in each of the 3 tabs: ACI (results bar, CCMIX.demoAdm: 30 MPa, fly ash F 25%, HRWRA 12% per ACI Table 5.3.3.1) and BS/BRE (views bar: BRE example 1 + pfa 30 + HRWRA 12%, illustrative prices 2500/1200/25).
- Trial batch table (ACI: screen + report in all 3 views; field-corrected moisture/absorption x volume, default 0.02 m3, input saved in cc-tbv; BS: screen + report for with-additions views; BRE plain trial batch kept, volume field d-v default 0.05). Chemical admixture amount from user-entered supplier dosage only.
- BS report compact CSS tightened so adm/cmp with signatures + QR stay on one A4 page.
- Clients section: clients.html + assets/clients.js (loaded from shell.js). Store cc-clients / cc-active in localStorage, JSON export/import. Per client: name, phone, contractor, consultant, notes, projects with required-tests list and status (لسه / اتعمل). Floating picker on test pages. Project, contractor, consultant are filled ONLY on tests on the active project's list; phone and site never filled or printed. Other tests are not filled (values equal to the client's are cleared from cc-proj). A report generated from a required test is logged and the test becomes "اتعمل". Not done: late-test count on the dashboard, nav link in header (link is in the picker).
- Standalone trial-batch report: ACI button "طباعة تقرير الخلطة المصغرة" (CC_trialPage, template with signatures + QR, 1 page) and BS/BRE button next to print (1 A4 page, signatures + QR). Title of the ACI trial report still reads "Concrete Mix Design Report" (shared template).
- BS demo sets batch volume 0.02.

## final9
- Minimum cement by exposure (_F: 280/300/335/360, default 280): NOT found in ACI 211.1-22 (§5.2(b) says the job specification sets the minimum cementitious content, no value), ACI 318-19 (Table 19.3.2.1 gives max w/cm, min f'c, no minimum cement) or ACI 214R-11. Removed from the calculation. New user field minCementUser (kg/m3, empty = no minimum). Plain mix 459/202 unchanged; mixes where 280 was binding (very low strength) now follow the w/cm result unless the user enters a minimum. (BS page keeps BS 8500-1 Table A.7/A.6 minimums, which are sourced.)
- Well-graded aggregate -3% water: not in ACI 211.1-22 Table 5.3.3.1 (that table lists rounded aggregate -8, air +/-3 per 1%, WRA -5, HRWRA -12, slump +/-3 per inch, temperature +/-2 per 10 F; the 3% there is for air and slump). Removed from the calculation; the option stays as a label with no effect.
- Cement quality "high" (+0.06 w/cm): not in any supplied spec. Removed from the calculation; label says no effect.
- Verified against ACI 318-19 Table 19.3.2.1 (kept): max w/cm by exposure (engine none 1, moderate 0.50, severe 0.45, very severe 0.40) equals the strictest of F/S/W classes: F1 0.55, S1 0.50, W1 none; F2 0.45, S2 0.45, W2 0.50; F3 0.40, S3 0.40/0.45. Rounded aggregate -8% (Table 5.3.3.1) kept.
- Still unsourced and NOT removed (needs a decision): economical cement range by strength (280-320 ... 450-510, with -30/-20/-10 adjustments), SCM default specific gravities and engine min/max % ranges (labelled), default prices 2500/1200.
- BS trial batch default volume changed 0.05 -> 0.02 m3 (same as ACI).

## final10
- Removed the built-in economical cement range (280-320 .. 450-510 with -30/-20/-10). Replaced by two empty user fields: min (existing minCementUser) and max (new maxCementUser), "from project spec". Empty = no limit. Max only warns, never changes the mix.
- Badge, warning text, report rows and method notes now say "project limits"; hidden when both fields are empty.
- Method notes cleaned of stale unsourced numbers (min cement by exposure, +6% w/cm, -3% grading, "economical 300-330").
- SCM specific gravity: no default values any more (was 2.3 / 2.5 / 2.9 / 2.2, unsourced). Required user entry for every SCM type; demo button still fills 2.3 as an illustrative demo value.
- Cement and SCM prices: no defaults (were 2500 / 1200). Empty = cost saving shows "—".
- Checked: no-admixture ACI result still 459 / 202.
- Kept (sourced in ACI 211.1-22 Table 5.3.3.1): WRA -5, HRWRA -12, rounded -8, fly ash -3 per 10%, slag -5 per 10%. SCM % ranges for F/C fly ash, natural pozzolan, slag, silica fume from ACI 211.1-22 text. Not sourced and still in ws: metakaolin 5-15%, rice husk and limestone 0-100% (placeholders, user-entered material).

## final11 (same code as final10, verified)
Tests run on this build, all with zero JS errors: t_m (math), t_f10/t_f10b (min/max fields and warning), t_aci3 and t_aci4 (updated to enter SCM specific gravity), t_bs, t_bsv, t_pdf, t_sig, t_tr, t_atr.
PDF page counts: ACI report 2 pages (plain, adm, cmp), BS report 1 page (plain, adm, cmp, with signatures and with trial batch). No-admixture ACI 459/202 unchanged.

## final12 (moisture from grading)
- C136: Dry weight is now a user input (was read-only, computed from the sieve sum). MC = (original - dry) / dry x 100 (ASTM C566 formula, not checked against a user-supplied copy). Washing loss = (dry - after washing) / dry. Empty dry weight = no MC shown. Per aggregate tab incl. custom sizes. Old saved data without dry loads as empty.
- Mix design (materials tab): moisture fields stay manual. New row under each MC field: pick a grading source (coarse: 3/4, 3/8, every custom size; fine: sand) and press "سحب من التدرج" to fill the field. Never automatic. Only sources with original >= dry > 0 are listed.
- No change to calculations. Existing correction (water - coarse x (MC - abs) - fine x (MC - abs)) feeds on the field. No-admixture ACI stays 459/202.

## final13
- Every mix-design input a test tab produces can be pulled into the materials tab: coarse SG/absorption (C127), fine SG/absorption (C128), coarse unit weight (C29 average), FM (C136), moisture (C136). Manual entry still works.
- Pulled numbers are the displayed report values (SG 2 decimals, absorption 0.1, unit weight nearest 10).
- New button: pull all available values. Coarse moisture is pulled only when exactly one source exists.
- No calculation changed. No-admixture ACI stays 459/202.

## final14
- QR in reports is now an inline SVG (BS 22mm, BS compact 18mm, ACI/test 15mm) with a red "not published" line when the lab is not signed in. Fixes the empty QR box in Edge print preview.
- Cover on index.html shows the whole image on desktop (max-height 100vh, contain). Mobile unchanged.
- Control panel window (gear): client and project section, stamp, lab letterhead and logo (opt-in), lab login (email / Google with redirect fallback), QR, Firebase.
- Letterhead prints on BS normal, BS compact, test reports and ACI report when the toggle is on; pages scale to stay within A4.
- dashboard.html is now the control panel page (stats, projects, open tests, JSON backup/import for all data or one tab).
- Floating client button removed.

## final14 (final additions)
- Collection name is now `concrete_reports` (publish in assets/ccver.js, read in verify.html). The soil `reports` collection is untouched.
- Firestore rules: paste-ready text in firestore_rules_final14.txt (reports unchanged, concrete_reports same shape).
- Signature images are hidden on reports by default. Switch in the control panel (cc-sigshow). Names and role labels still print.
- Lab stamp (control panel switch, default hidden) prints inside the signature strip of test reports and ACI reports, and next to the QR on BS reports. It does not add height.
- Per-test export/import: two header buttons (download / upload arrows) on each test page, next to the gear. The same JSON format as the control panel page backup.

## final15
- Technician follow-up sheet (tech.html) report now comes in English (default, fully LTR like the other reports) or Arabic (RTL). A language selector sits at the top of the report preview window (choice is remembered). Other reports unchanged.
- Changed files vs final14: assets/tech.js, assets/report-ui.js, FIXES.md.

## final16
- Home (index.html) is now: full cover image, control panel, one tests card (all tests grouped). The dropdown, the feature chips, the Arabic subtitle sentence and the compliance chip are gone.
- dashboard.html redirects to index.html. Every "control panel" button points to index.html.
- The "Select Test" card is removed from the test pages and tests.html. The side list stays. (Its "export all reports" button had no action.)
- Every mention of the lab standard number was removed from pages, report footers, print headers, the status bar and the bundled scripts. Other text is unchanged.
