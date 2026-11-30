ConcreteCraft: differences vs the spec PDFs received so far (13:15)
Nothing here was changed in the code. Each item needs the user's OK.
Received and read: C29/C29M-23 (text), C127-25, C128-25, C136/C136M-25, C39/C39M-26 (scans, read by OCR), C40/C40M-16 (text), ACI 211.1-22 (text, OCR-quality tables).
Not received yet: C33, C117, C131, C142, C88, D2419, D4791, C138, C143, C1252.

A. ACI 211.1-22 (mix design)
A1 [HIGH] Water, non-air-entrained, slump 75-100 mm: the app uses 237/222/208/196/181/172 kg/m3 (9.5/12.5/19/25/37.5/50 mm). Table 5.3.3 row "3 to 4 in." gives 385/365/340/325/300/285 lb/yd3 = 228/217/202/193/178/169 kg/m3. The app values equal the "5 to 6 in." row. Source: aci.txt Table 5.3.3.
A2 [HIGH] Water, air-entrained, slump 150-175 mm: the app uses 211/199/187/178/166/160. Table 5.3.3 "6 to 7 in." air-entrained gives 365/345/325/310/290/280 lb = 216/205/193/184/172/166. The app values equal the "5 to 6 in." row.
A3 Matches the spec: water at 25-50 mm (both), non-air 150-175 mm, air-entrained 75-100 mm, entrapped air (3/2.5/2/1.5/1/0.5 %), total air F1 (6/5.5/5/4.5/4.5/4 %), w/cm vs strength (both tables), coarse aggregate volume (Table 5.3.6, all 24 values).
A4 Rounded aggregate: spec Table 5.3.3.1 gives -8 % water. The label in the app says 8 % but the calculation subtracts a fixed 15 L. Same table: WRA -5 %, HRWRA -12 %, air +-3 % per 1 %, slump +-3 % per inch, temperature +-2 % per 10 F. The app's admixture and slump adjustments were not compared yet.
A5 Minimum cement content table (280/300/335/360 kg/m3) in the app was not found in ACI 211.1-22 in my read. Source unknown, treat as ASSUMED until the user says where it comes from.

B. C29/C29M-23
B1 Report bulk density to the nearest 10 kg/m3 (11.1). The page shows whole kg/m3.
B2 Report voids to the nearest 1 % (11.2). The page shows 2 decimals.
B3 Measure mass to the nearest 0.05 kg (9.1), balance 0.05 kg (5.1). The page has no such rule.
B4 Matches: M=(G-T)/V, voids = 100[(S x W)-M]/(S x W), W = 998 kg/m3, SSD density = M(1+A/100).
B5 Measure volume: the page falls back to 0.00283 m3 when nothing is entered. Spec Table 1 gives capacity by nominal max size, not one default. Not yet checked against Table 1.
B6 Method choice: rodding up to 37.5 mm, jigging above 37.5 up to 125 mm (9.2). The page has no method check.

C. C127-25 and C128-25
C1 Report relative density to the nearest 0.01 (matches) and absorption to the nearest 0.1 %. The pages show absorption with 2 decimals.
C2 Formulas (OD, SSD, apparent, absorption) match the spec (C127 eq. A/(B-C), B/(B-C), A/(A-C); C128 eq. 1, 3, 5, 7).
C3 Spec has a rule for the SSD condition and soaking time (24 +- 4 h, AASHTO T 85 uses 15 h minimum) that the pages do not mention.

D. C136/C136M-25
D1 Spec 10.2: report percentages to the nearest whole number, except material passing 75 um (#200) below 10 % which is reported to 0.1 %. The page rounds to 0.1 % everywhere.
D2 Fineness modulus to 0.01 (matches).
D3 Spec 9.1: percentages are based on the total initial dry mass, and total after sieving must agree with the original mass within 0.3 % (section 8). The page does not check this.

E. C39/C39M-26
E1 Strength = 4000 P/(pi D2) in MPa (matches). Spec 10.1.6: report to the nearest 0.1 MPa. The page shows 2 decimals.
E2 Spec 9.2: if L/D is 1.75 or less, multiply by 0.98 / 0.96 / 0.93 / 0.87 for L/D 1.75 / 1.50 / 1.25 / 1.00 (interpolate). The page has no length input and no correction.
E3 The colours (green at or above f'c, yellow within 3.5 MPa, red below) are not from C39. 3.5 MPa is an acceptance idea from ACI 318, not C39. Label as ASSUMED.
E4 Spec asks for report items the page does not have: specimen identification, fracture type, defects, age in days or hours, density to 10 kg/m3 if measured.

F. C40/C40M-16
F1 Matches: 130 mL sample, NaOH 3 %, 200 mL, 24 h, Plate 3 (Gardner 11) is the limit, darker than Plate 3 means do C87.

G. C88-13 (received 13:13, text)
G1 Spec 11.1.4: report the weighted percentage loss to the nearest whole number. The page shows 3 decimals.
G2 Spec 11.1.3: the weighted loss uses the grading of the sample (sieve analysis), with rules: fine aggregate sizes finer than #50 count as 0 % loss; a size with less than 5 % of the sample takes the average loss of the neighbouring sizes. The page uses the percent retained typed by the user and has none of these rules.
G3 Spec 11.1.5: for particles coarser than 19 mm also report the count of particles that split, crumble, crack or flake (Table 2 form). The page has no such table.
G4 C88 itself has no pass/fail limits. The limits (10 % fine, 12 % coarse for sodium sulfate) are from C33, not received yet. The summary table in the app uses them, so they stay ASSUMED until C33 arrives.
G5 Spec 8.3: the page does not show the required number of cycles (the number is set by the specifying authority; I did not confirm "5" in the text).

## A1/A2/A4 status: FIXED 13:15 (see FIXES.md FIX-15/16)

## H. C117-17 (file-9e31beef)
- Spec 11.1.1: report the percent finer than 75 um to the nearest 0.1 %, but if the result is 10 % or more, report the nearest whole number.
- The app's reporting rule for this was not changed (rounding change, needs the user's OK).

## I. C142/C142M-17 (file-8c29cefa = spec #10)
- Spec 8.1: percent clay lumps and friable particles; report to the nearest 0.1 % (mass of test sample). Weighted average by the grading of the original sample.
- The app shows loss with 1 decimal, percentage with 3 decimals. The 3 decimals are more than the spec. Not changed (rounding, needs OK).

## J. D2419-14 (file-55ca15f2, Arabic machine translation, 10 pages)
- 12.1: SE = (sand reading / clay reading) x 100, calculated to the nearest 0.1 %. App: same formula, 0.1 display. MATCH.
- 12.2: if the calculated SE is not a whole number, report the next higher whole number (example 41.25 -> 42).
- 12.3: for an average of several readings: average the 0.1 % values (12.3.1), raise each to next whole (12.3.2), or average then raise (12.3.3/12.3.4 example 42.353 -> 43). The result is reported as the next higher whole number.
- App: shows average to 0.1 %, no "report as whole number (rounded up)" value. NOT CHANGED (rounding rule, needs the user's OK).
- 13.1: precision, single operator d2s = 4.2 (SE>80 s=1.5, SE<80 s=2.9); multilab d2s 12.5 / 22.6. App has no repeatability check. Candidate addition, needs OK.
- 6.1: working solution at 22 +/- 3 C (72 +/- 5 F); 11.4 wait 10 +/- 1 min; 11.5 90 cycles / 45 s mechanical shaker; 11.9 sediment 20 min +/- 15 s. Check whether the app lists these.

## K. C33/C33M-16e1 (file-14e1da2d, English, 11 pages)
MATCH: fine grading (9.5:100, 4.75:95-100, 2.36:80-100, 1.18:50-85, 0.6:25-60, 0.3:5-30, 0.15:0-10, 0.075:0-3 = Table 1) in c136 "ASTM C33 / رمل". Coarse 3/8 (size 8: 12.5:100, 9.5:85-100, 4.75:10-30, 2.36:0-10, 1.18:0-5). Coarse 3/4 sieves 1":100, 3/4":90-100, 3/8":20-55, #4:0-10, #8:0-5 = size 67. quality.js limits: finer 75um coarse 1.0 (Table 4 col), fine 3.0 (Table 1), soundness 12 (footnote B, sodium sulfate).
DIFFERENCES (not changed, need user decision):
1. c136 coarse 3/4 row 1/2": app limit 0-55. Size 67 has NO limit on 12.5 mm in Table 3. Candidate: remove the limit.
2. quality.js "clay lumps" limit = 1. C33 has no 1 %: fine Table 2 = 3.0 %, coarse Table 4 depends on class (2.0 to 10.0 %). Needs the class/type chosen by the user.
3. Fine 75 um limit is 5.0 % when concrete is not subject to abrasion (footnote A); manufactured sand dust of fracture 5 / 7 % (footnote B). App fixes 3.0 %.
4. Fineness modulus: spec 6.4 FM must not vary more than 0.20 from base FM. App check? (not found).
5. Table 4 abrasion max 50 %, MgSO4 18 %, coal 0.5/1.0 %: app has only partial.
Grading limits for coarse sizes 1, 2, 3, 357, 4, 467, 5, 56, 57, 6, 7, 89, 9A: spec has them, the app only has two coarse types.

## L. D4791-99 (file-51d72c96, English, 4 pages)
- 9.1: percentage to the nearest 1 % for each sieve size greater than 9.5 mm (3/8 in.) or 4.75 mm (No. 4). App: FI/EI with 2 decimals (CC.fmt default). Rounding, needs OK.
- App sums all rows in totals; the spec asks per sieve size plus weighted average (10.1.5) when required. App has a total row only. Needs OK before adding.
- Ratios: 1:2, 1:3, 1:4, 1:5 (6.1.1). Spec 10.1.3.3 requires the ratio used in the report: check that the page has a field. (not verified)
- Sample mass table (section 7) not in the app.
