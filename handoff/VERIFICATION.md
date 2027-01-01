# Verification record — release 0.13.23 (2026-12-25)

**Release 0.13.40 (2027-01-01, cache tag `20270101-r5`):** citymeter-shell 0.16.0. The menu lists Condo for Sale, Condo for Rent and House for Sale, a link to a condominium or an estate of theirs opens it, and the list of what opens, grows or closes near a place names the place itself “here”. Otherwise this page looks and works as before. This demo's own tests pass.

**Release 0.13.39 (2027-01-01, cache tag `20270101-r4`):** citymeter-shell 0.15.0. A map that cannot start says why in plain words, a part of the page whose files a site does not hold leaves itself out, the market section says where a register does not reach, and a new block in it lists what opens, grows or closes near the place, each row with its year and the page it was read from. Otherwise this page looks and works as before. This demo's own tests pass.

**Release 0.13.38 (2027-01-01, cache tag `20270101-r3`):** 17 restaurants and eight chain outlets show the name of the place without the person who runs it. A telephone number is out of the name of one outlet. No count, point or price changes. This demo's own tests pass.

**Release 0.13.37 (2027-01-01, cache tag `20270101-r1`):** citymeter-shell 0.14.0. Where the page is published its register arrives in parts: the whole country at once, with every point to about a kilometre, and the exact point and the sources of a place when a reader looks at its province. A place opens on its exact point as before, and every count, name and link is the same. The line under the answer that says use is counted also names the page of terms of use of the data. This demo's own tests pass.

**Release 0.13.36 (2026-12-31, cache tag `20261231-r7`):** citymeter-shell 0.13.0. The section of the neighbourhoods says what stands round the places of this kind more than round other businesses of the same district, and what customers told those who asked them. The registered people to December 2030 on a neighbourhood are the middle of the projection, no longer the low end of its range. An open neighbourhood stands clear of the legend, and its card on a phone keeps the count and the buttons. This demo's own tests pass.

**Release 0.13.35 (2026-12-31, cache tag `20261231-r5`):** citymeter-shell 0.12.0: how much the page is used is counted in totals, without knowing who; a line under the answer says what is counted and turns it off. No data file changes. This demo's own tests pass.

**Release 0.13.34 (2026-12-31, cache tag `20261231-r1`):** citymeter-shell 0.11.0: a name typed opens what it means, every view has a short link to send, a place can be kept and set beside another, and the market section says its findings as cards with the people who live round a point and shows the neighbourhoods where this kind of business gathers. No data file changes. This demo's own tests pass.

Contact data, service addresses and area ids of CityMETER out of the published files, quotations out of the documents. No restaurant, outlet, point, building, logo or count changes.

- `python3 -I scripts/publication_filter.py`: telephone numbers leave 186 outlet names, 107 addresses and 1 floor; 30 source links that 70 outlets cite (LINE 23, a number in the link 5, an account handle 2), the sites of 40 chains and 1 company, the source pages of 32 name candidates and the source links of 55 logo files keep their place and name the site; the working notes per brand (`brands[].gaps`) are left out. A second run changes nothing (`--check`).
- Area ids: 651 receipts name their frame by its official code, `metadata.receiptsSha256` is computed again with the same recipe (`tests/data.test.js`), the frames and `scripts/province-geometry.json` carry no id of CityMETER; 69 Land hosts name their sheet venue by the sheet's id and open the same buildings as before.
- `node scripts/register-report.mjs --before <0.13.22>`: 0 outlets added, 0 gone, 361 with a changed field (name 186, address 107, source 70, floor 1); every total equal.
- Colours of the country view: a count equal to the upper end of its class takes the colour of that class, no longer the darkest one. In 0.13.22 this was wrong in 248 of 1,011 chain filters (1,875 provinces in all; 15 of the 47 provinces of Black Canyon) and in 1 of 10 food types, never without a filter. The rendered map of Black Canyon was read before and after: Tak (2), Prachuap Khiri Khan (2), Phitsanulok (5) and Chon Buri (15) no longer carry Bangkok's colour (106), and the legend is unchanged.
- `npm test` — **210 tests, 209 passed, 1 skipped as before** (Node 22; `npm run fixtures`: 0 of 19 values changed). `tests/publication-contact.test.js` fails on the files of 0.13.22.
- Family checker (hub `scripts/check-new-demo.mjs`): the same three checks as before this release stay open.
- Browser (local, Chromium, pinned MapLibre 5.6.2, no basemap tiles in this environment): the lists follow a filter change at once, as before. Outlet page and chain page with a withheld link, Thai at 1440 px and English at 393 px, light and dark: no page error, no sideways scroll, no missing translation.
- `scripts/build-chains.py` ran on an invented two-row register: the numbers and the LINE links do not reach its output. The other builders need the research sheets or the address of the CityMETER service and were not run; they compile and write through the filter.
- Not checked: the live page (this release is not published yet), Safari and Firefox, real map tiles.

# Verification record — release 0.12.0 (2026-11-09 – 2026-11-10)

ผลตรวจแยกตามระดับ ผลในเครื่องไม่ใช่หลักฐานแทนเว็บจริง ส่วน “Live” บันทึกหลังเผยแพร่บน GitHub Pages · รุ่น 0.9.2–0.9.3 อยู่ใน §R19 · 0.9.0–0.9.1 อยู่ใน §R18 · 0.8.4–0.8.6 อยู่ใน §R17 · 0.8.1–0.8.3 อยู่ใน §R16 · 0.8.0 ใน §R15 (0.7.1 ใน §R14) · รุ่น 0.7.0 อยู่ใน §R13 · รุ่น 0.6.1–0.6.2 ใน §R11–§R12 · รุ่น 0.6.0 ใน §R10 · รุ่น 0.5.1 อยู่ใน §R9 · รุ่น 0.5.0 ใน §R8 · รุ่น 0.4.1 อยู่ใน §R7 · รุ่น 0.4.0 ใน §R6 · รุ่น 0.3.2–0.3.4 ใน §R5 · รุ่น 0.3.1 ใน §R4 · รุ่น 0.3.0 ใน §R3 · รุ่น 0.2 (0.2.0 + 0.2.1) ใน §0 · §1–§5 คือบันทึกของรุ่น 0.1.1 (ยังใช้ได้กับชุดร้านเดิม)

## R20. รุ่น 0.12.0 — ทะเบียนร้านเครือฉบับอ่าน 9 พ.ย. แล้ว 10 พ.ย. (Yoguruto 353 สาขา) · วันที่อ่านชีตและวันที่เผยแพร่ · รอบตรวจทะเบียน (9–10 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 9 พ.ย. 2569 — งานข้อมูลในเครื่องทำระหว่างรอ รอบ 0.5.3 (Restaurants/Pharmacy ภาษาอังกฤษ, restaurant#9) merge 20:24 น. แล้วจึงแตกสาขาจาก main (`890854b`) · ชีตดาวน์โหลดผ่าน Chrome ของเจ้าของ (ตามคำขอของเจ้าของ) 20:26:57 น.: `register.xlsx` 90,995,067 ไบต์ SHA-256 `b3b02c44…7952` · Drive modifiedTime 8 พ.ย. 08:18:40 น. (ไม่แก้ชีต)

### R20.1 สร้างซ้ำก่อน (Observed fact)

- ใช้อินพุตของ 0.8.0 (R15: ทะเบียน `0022662c…d4d8ce` ชีต 1 `55ed44cc…f3a5`) + `osm-buildings-20261028.json.gz` `43f9f704…e2ae7` + โฟลเดอร์โลโก้ 29 ต.ค. `25c77559…a1f9` + Shopping Center/Hotel/Office ฉบับ 28 ต.ค. + ส่วนอาคาร LOD2 ของ Shopping Center `fcff6b1` + ขอบเขตจังหวัด production 77 รูป (70 รูปตรง receipt 28 ต.ค. ทุกไบต์): `chains.json`, `segments.json`, `land.json`, `land-buildings.geojson` ตรงกับที่เว็บเสิร์ฟทุกไบต์ (`land-join-check.json` ต่างเฉพาะส่วนนิคมอุตสาหกรรมที่ไม่ได้อ่านทะเบียนนิคมใหม่ → `--estates-from` คงส่วนเดิม) — จึงสร้างฉบับใหม่ด้วยกระบวนการและอินพุตเดิม เปลี่ยนเฉพาะทะเบียน
- `data/brand-logos.json` จาก build ใหม่มีไฟล์และลิงก์เท่าเดิมทุกรายการ (เครือใหม่ 75 รหัสไม่มี `logo_sha256`) จึงไม่แก้ไฟล์

### R20.2 ตัวเลข (Observed fact)

- ชีต: `02_STORES` 27,954 แถว 27,954 `outlet_id` ไม่ซ้ำ ไม่ว่าง · 982 `brand_id` ที่มีแถว · ตรงกับผลตรวจ 9 พ.ย. ทุกตัว
- เทียบไฟล์ที่เว็บโหลด (907 / 27,527): 75 รหัสยังไม่อยู่ในทะเบียนบนเว็บ (322 สาขา) · 22 เครือบนเว็บได้สาขาเพิ่ม 105 · สาขาหาย 0 · เครือหาย 0 · สาขาเปลี่ยนเครือ 0 · สาขาเดิมที่ข้อมูลที่แสดงเปลี่ยน 805 (วันที่ตรวจ 630 · ชั้น 198 · จังหวัด 80 · ที่อยู่ 43 · พิกัด 35)
- `chains.json`: 27,954 สาขา · 982 เครือ · 421 บริษัท/บทบาท · มีพิกัด 22,710 · ไม่ทราบจังหวัด 2,287 · ฝั่งของอาคาร 45 สาขา (EAST 32 · WEST 13)
- ขนาดเครือ: 22 เครือนับใหม่ (1,920 สาขาที่จัดกลุ่มแล้ว) · 7 เครือเปลี่ยนช่วง (Salad Factory S3 → S4 · MK Premium Buffet S2 → S3 · SomtamNua S1 → S3 · SaladStop! · Le Petit · Meng Zap Nua · MK Live S1 → S2) · สาขาใหม่ 427 ไม่อยู่ในแท็บจัดกลุ่ม (ไม่จัดหมวดอาหาร)
- รหัสเครือชุดเดิม: ตัวกรองบนเว็บ 942 = 907 + 35 รหัสชุดเดิม · 10 รหัสมีโปรไฟล์ในทะเบียนแต่ไม่มีสาขา · 25 รหัสไม่มีรหัสตรง → 6 คู่มีหลักฐาน (MIXUE จุดห่าง 3 และ 8 ม. · Shake Shack หน้าแหล่งเดียวกันและ 2 ม. · True Coffee หน้าแหล่งเดียวกันและ 15 ม. · Bankara Ramen โดเมน hanaken.co.jp และ 17 ม. · Ochaya โดเมน ochaya.co.th · Penguin Eat Shabu หน้า Terminal 21 เดียวกัน) · 19 รอตรวจ · ตัวกรองหลังรวม 1,011 เครือ
- Land join (`--checked-on 2026-11-09`, tile ชุดเดิม): สาขาในอาคาร 3,560 (เดิม 3,468) · รอบอาคาร 1,933 · ตำแหน่งแสดงในอาคาร 501 · host 1,093 อาคาร 992 เท่าเดิม
- ข้อค้นพบแรก: สีลม · ตลาดยอด · สุริยวงศ์ 172.0 ร้าน/ตร.กม. (266 · 32 · 99 = 397) ฐาน 9.87 (เดิม 169.4 จาก 391) · มุมเครือระดับชาติ 187/712 = 26.3% (เดิม 187/695 = 26.9%)
- `data/release.json`: `sourceSha256` `2c18f2ba…2dda` · ฉบับก่อน `ef336f8c…3c1b` (อ่าน 3 พ.ย. 01:16 เผยแพร่ 02:20)
- **ฉบับอ่าน 10 พ.ย. 02:11 น. (หลังต่อท้ายแถว Yoguruto; แทนฉบับ 9 พ.ย. ในรุ่นเดียวกันก่อนเผยแพร่):** ไฟล์ export ของชีต 91,025,557 ไบต์ SHA-256 `64d8f880…4436` · Drive modifiedTime 10 พ.ย. 02:07:07 น. · เทียบฉบับ 9 พ.ย. เปลี่ยนสองแท็บ: `02_STORES` 27,954 → 28,306 แถว (แถวเดิมไม่เปลี่ยนสักช่อง) และ `00_README` ช่องเดียว B8 ซึ่งเป็นสูตร `COUNTA` นับแถวของ `02_STORES` (27,954 → 28,306) · อีก 7 แท็บที่ build อ่าน SHA-256 เท่าเดิม · `sourceSha256` `9ee7c6db…d83d`
- `chains.json` ฉบับ 10 พ.ย.: 28,306 สาขา · 982 เครือ · 421 บริษัท/บทบาท · มีพิกัด 23,040 (+330) · พิกัดประมาณอย่างเดียว 1,010 (+13) · ไม่ทราบจังหวัด 2,288 (+1) · หลักฐานแหล่งของแบรนด์ 21,025 (+352) · สถานะระบุสาขา 22,637 (+352) · วันตรวจ 25 ต.ค.–10 พ.ย. · Yoguruto 353 สาขา บนแผนที่ 330 ยังไม่มีพิกัด 23 (พิกัดประมาณ 13 · ไม่มีพิกัด 9 · EAST 2F แถวเดิม 1)
- ขนาดเครือฉบับ 10 พ.ย.: Yoguruto นับใหม่ 353 สาขา → S5 (เดิม S1 จากแถวเดียว) · S1 67,452 · S5 17,419 · ร้านทั้งหมด 97,286
- ข้อค้นพบแรกฉบับ 10 พ.ย.: สีลม · ตลาดยอด · สุริยวงศ์ 174.2 ร้าน/ตร.กม. (269 · 32 · 101 = 402; Yoguruto ในสีลม 3 สุริยวงศ์ 2) ฐาน 9.90 · มุมเครือระดับชาติ 199/724 = 27.5% (Yoguruto 12 สาขาในสามแขวง เครือ 200+ ในพื้นที่ 22 → 23) ฐาน 7,863/81,025 = 9.7% · สามอันดับแรกเท่าเดิม Café Amazon 30 · Starbucks 23 · Dairy Queen 13
- Land join ฉบับ 10 พ.ย. (`--checked-on 2026-11-10`, tile และทะเบียน Land ชุดเดิม): สร้างซ้ำรอบ 9 พ.ย. ก่อน (worktree ของ `68da404` + dump ทะเบียน 9 พ.ย.) ได้ `land.json` `524eca7f…` `land-buildings.geojson` `8e4bf6d5…` `land-join-check.json` `55fd6b09…` ตรงทุกไบต์ → รันกับฉบับ 10 พ.ย.: สาขาในอาคาร 3,659 (+99 เป็น Yoguruto ทั้งหมด, ความสัมพันธ์ 101 แถว) · รอบอาคาร 1,978 · ตำแหน่งแสดงในอาคาร 511 (+10 Yoguruto) · host 1,095 · อาคาร 994 · features 1,194 (+2: Ruam Sab Market, Ocean Insurance Building) · ความสัมพันธ์ของร้านในชุดข้อมูล 2,252 แถวเท่าเดิม · ของสาขาอื่นไม่หายและไม่เปลี่ยน (เทียบด้วยรหัสสาขา + `osm_id` ของอาคาร)

### R20.3 Automated / harness (ก่อนเผยแพร่)

- `npm test` 148/148 (ใหม่: `tests/register-sync.test.js` 7 ข้อ — Yoguruto ทั้งหน้าเครือและหน้าสาขา · รายการหน้าเครือ · ชั้นและฝั่ง · วันที่สองวันไทย/อังกฤษ · คู่รหัสเครือและลิงก์เดิม · ขนาดเครือนับใหม่ · release ไม่มีรหัสชีต; `tests/fixtures.test.js`; fixture ข้อมูลย้ายไป `tests/fixtures/data-snapshot.json` — รันกับข้อมูล 3 พ.ย. ได้ค่าเดิมทุกตัวก่อน แล้ว `npm run fixtures` กับข้อมูลใหม่ เปลี่ยน 9 ค่า ค่าเดิมอยู่ใน `history`)
- `scripts/sync-register.py` กับสำเนาของ main (ข้อมูล 3 พ.ย.) + ไฟล์ xlsx เดียวกัน: `chains.json` `segments.json` `restaurants.json` `brand-crosswalk.json` และ `release.json` ตรงกับรอบที่ทำมือทุกไบต์ · รันซ้ำ → “ไม่เปลี่ยน”
- harness (Chromium, http.server ในเครื่อง, MapLibre 5.6.2 จาก npm, ไม่มี tile พื้นแผนที่): `?brand=VNBR-ff68cbb4d4a0e734` → หัวเรื่อง “Yoguruto ประเทศไทย · CityMETER” · “รหัส VNBR-ff68cbb4d4a0e734” · รายการ “Yoguruto True Digital Park — สาขาเครือ · ฝั่ง EAST · ชั้น 2 · ยังไม่มีพิกัด · รหัส VNOUT-8f358b44eb262263b76f” · บนแผนที่ 0 ไม่มีหมุด · บรรทัดแหล่ง “… ตรวจ 25 ต.ค. 2569–7 พ.ย. 2569 · … · อ่านชีต 9 พ.ย. 2569” (ยังไม่มี “เผยแพร่”) · `?search=yoguruto` รายการเดียวกัน · `?brand=RBR-mixue` (ลิงก์เดิม) → `f.brand=R5BR-th-mixue` 514 ร้าน · `?lang=en` ไม่มีคำไทยเหลือในแผง (“Chain branch · EAST zone · Floor 2 · No coordinates yet · Id VNOUT-…”, “sheet read 9 Nov 2026”) · มือถือ 390 px ธีมมืดไม่มี scroll แนวนอน · ตัวกรองขนาดเครือ 67,453 / 1,221 / 3,539 / 6,489 / 17,066 · ไม่มี error ใน console
- พบและแก้: หน้าเครือที่มีหลายจังหวัดแสดง “จังหวัดที่มีร้าน” สองครั้ง (มีอยู่แล้วใน main) → เหลือในหัวเครือ
- รอบตรวจทุกคืนแบบไม่ใช้กุญแจ (`scripts/register-nightly.py`; เพื่อไม่ต้องตั้งค่า service account/secret จึงย้ายการอ่านชีตไปเป็นงานตั้งเวลาของ Claude บน Mac ของเจ้าของ 22:28 น.): clone ใหม่จาก GitHub + ไฟล์ชีตเดียวกัน (เวลาให้เป็น UTC) → `{"status": "unchanged"}` ใน 61 วินาที เวลาเขียนเป็น +07:00 ไม่แตะไฟล์ใด · ไฟล์ชีตฉบับ 3 พ.ย. (dry run) → สร้างใหม่ → fixtures → `npm test` 147/148 ข้าม 1 (Yoguruto ไม่มีในฉบับนั้น และรายงานบอกว่าข้าม) → รายงานเทียบ main → stage เฉพาะ `chains.json` `land.json` `release.json` `segments.json` `brand-crosswalk.json` `data-snapshot.json` ไม่มีรหัสชีต
- พบระหว่างทดสอบรอบอัตโนมัติ: ทะเบียนที่เปลี่ยนทำให้ความสัมพันธ์อาคาร Land ชี้สาขาที่ไม่มีแล้วหรือย้ายพิกัด แล้วทดสอบ Land หยุดทุกรอบ → `scripts/sync-register.py#prune_land` เก็บความสัมพันธ์ของสาขาที่พิกัดไม่เปลี่ยน ตัดที่เหลือ (ในการทดสอบ 96 สาขา: หาย 71 ย้าย 25) บันทึกใน `land.json meta.registerSync` ไม่เพิ่มความสัมพันธ์ใหม่ จนกว่ารอบที่คนทำจะจับคู่ใหม่
- รวม main 0.11.1 (restaurant#11 ของอีกงาน merge 22:48 น. ใช้ tag `20261109-r9`) เข้าสาขานี้ → 0.12.0 ใช้ tag `20261109-r10` · `npm test` 148/148
- Yoguruto จากรายชื่อสาขาของแบรนด์ (ตามคำขอของเจ้าของ 10 พ.ย. 2569: ปักหมุดให้ครบทุกสาขา): อ่าน Lark Base “สาขา Yoguruto” (Status = Open) 353 สาขา ย้ายเข้าเครื่องทำงานแบบตรวจ SHA-256 ตรงทุกไบต์ · ลิงก์ Google Maps ของแบรนด์ 333 ลิงก์อ่านใน Chrome ของเจ้าของ (Google ขึ้นหน้า unusual traffic หลัง ~215 ลิงก์ใน 5 นาที → หยุด ไม่กดผ่าน รอ 16 นาที แล้วอ่านทีละลิงก์เว้น 2.5 วินาที) + ค้นชื่อสาขาที่ยังไม่มีหน้าร้าน 57 คำค้น · หมุด 330 (หน้าร้านจากลิงก์ของแบรนด์ 277 · จากการค้น 53) · พิกัดประมาณอย่างเดียว 13 · ไม่มีพิกัด 9 · ต่อท้าย `02_STORES` 352 แถว (แถว 27956–28307; True Digital Park East = แถวเดิม ไม่เพิ่มซ้ำ) แทรกแถวในตารางแล้ววางเฉพาะค่า · อ่านกลับด้วย gviz 352 × 37 ช่องตรงทุกช่อง (SHA-256 `de88fc09…`) · ไฟล์ export หลังแก้: แถวเดิม 27,954 แถวไม่เปลี่ยนสักช่อง แถวใหม่ 352 แถวตรงกับบล็อกทุกช่อง
- พบและแก้: ลิงก์ Lark อยู่ใน `source_url` จะขึ้นเว็บผ่าน `public_url` → ตัดโดเมน Lark/Feishu เหมือน Drive (`scripts/build-chains.py`) · ทดสอบ Yoguruto เดิมยึด “สาขาเดียว” → แยกเป็นกรณีหลายสาขา (หมุด = แถวที่มีพิกัดในทะเบียน ไม่ใช้จุดสถานที่หรือพิกัดประมาณ, EAST 2F ยังไม่มีพิกัด, ไม่มีลิงก์ Lark บนหน้าเว็บ) และกรณีสาขาเดียวที่ข้ามเมื่อมีหลายสาขา
- รอบทะเบียน 10 พ.ย. (`scripts/register-nightly.py` ตามคำสั่ง กับไฟล์ export หลังแก้): sync → fixtures เปลี่ยน 10 ค่า (ค่าเดิมอยู่ใน `history`) → `npm test` 148/149 ข้าม 1 (กรณี Yoguruto สาขาเดียว) → commit `d154384` → อัปเดต PR #10 · จากนั้น Land join ฉบับ 10 พ.ย. (R20.2) → `npm run fixtures` เปลี่ยนเฉพาะ hash ของ `land.json` และ `land-buildings.geojson` ค่าเท่าเดิมทุกตัว → `npm test` 148/149 ข้าม 1
- harness หลัง Land join (Chromium, http.server ในเครื่อง ไม่มี tile พื้นแผนที่): `?brand=VNBR-ff68cbb4d4a0e734` → “353 ร้าน · 46 จังหวัด · 330 บนแผนที่ · ยังไม่มีพิกัด 23 ร้าน · หลักฐานสาขา: แหล่งของแบรนด์ 353” · `?land=SC-001245` เซ็นทรัลเวิลด์มี Yoguruto 2 ในรายการเครือ · `?land=SC-001077` สีลมเอจมี Yoguruto 1 · `?lang=en` “353 restaurants · 330 on the map · No coordinates yet: 23” · ไม่มี error ใน console ไม่มี scroll แนวนอน
- เอกสารตามข้อมูลฉบับ 10 พ.ย.: README, PRODUCT_STATEMENT, DATA_METHOD (§8.2 Yoguruto, จำนวน พิกัด สัดส่วนเครือระดับชาติ), AGENTS, `docs/LAND_JOIN_CHECK.md`, `handoff/START_HERE.md`, `handoff/product-brief.json` (firstAha, registerSnapshot, landSnapshot) และ comment ในทดสอบ

### R20.4 Live 0.12.0 (`d525c6d`, เผยแพร่ 10 พ.ย. 2569 07:00 น.)

- ที่มา: ตามคำขอของเจ้าของ 10 พ.ย. 2569 06:58 น. · main ไม่มี commit ใหม่ตั้งแต่ 0.11.1 และไม่มี PR อื่นค้าง จึงใช้ cache tag `20261109-r10` เดิม → `scripts/release-stamp.py` ใส่ `publishedAt` `2026-11-10T07:00:00+07:00` (`507c6d1`) · `npm test` 148/149 ข้าม 1 · CI `test` ผ่าน → squash merge #10 เป็น `d525c6d` (tree ตรงกับ `507c6d1`) · workflow “Register publish date” เห็นว่าใส่วันแล้วจึงไม่ commit เพิ่ม · Pages deploy สำเร็จ 07:02 น.
- `npm run verify:live` (manifest จาก `507c6d1` ต้นไม้สะอาด): 846 ไฟล์ตรงทุกไบต์ ไม่ตรง 0
- หน้าจริงใน Chromium ของเครื่องทำงาน (desktop 1440 px): บรรทัดแหล่งข้อมูล “ทะเบียนร้านเครือ ตรวจ 25 ต.ค. 2569–10 พ.ย. 2569 · เติมพิกัดและโลโก้ 30 ต.ค. 2569 · อ่านชีต 10 พ.ย. 2569 · เผยแพร่ 10 พ.ย. 2569” · `?lang=en` “sheet read 10 Nov 2026 · published 10 Nov 2026” · ข้อค้นพบแรก (เครือระดับชาติ) 27.5% · 199 จาก 724 ร้าน · ทุกพื้นที่ 9.7% · Café Amazon 30 · Starbucks 23 · Dairy Queen 13 · KAMU Tea 12 · McDonald's 12 · Yoguruto 12
- Yoguruto (`?brand=VNBR-ff68cbb4d4a0e734`): 353 ร้าน · 46 จังหวัด · 330 บนแผนที่ · ยังไม่มีพิกัด 23 ร้าน · หลักฐานสาขา แหล่งของแบรนด์ 353 · ไม่ระบุจังหวัด 2 ร้าน · `&lang=en` “353 restaurants · 330 on the map · No coordinates yet: 23 restaurants” · อาคาร Land: เซ็นทรัลเวิลด์ (`?land=SC-001245`) มี Yoguruto 2 ในรายการเครือ · สีลมเอจ (`?land=SC-001077`) มี Yoguruto 1 · ไม่มี error ของหน้าเว็บ · ไม่มี scroll แนวนอนที่ 1440 px และ 390 px
- Claude in Chrome ของเจ้าของ (หน้าต่างกว้าง 606 px แผนที่จริง OpenFreeMap): หน้าเครือ Yoguruto “353 ร้าน · 46 จังหวัด · ยังไม่มีพิกัด 23” ฟองจังหวัด กรุงเทพมหานคร 200 · ปทุมธานี 17 · ชลบุรี 13 · เชียงใหม่ 6 · ขอนแก่น 5 ฯลฯ · กดกรุงเทพฯ → “Yoguruto · 200 ร้าน · ยังไม่มีพิกัด 12” หมุดกระจายทั่วเมืองบนแผนที่จริง · ปิดแท็บหลังตรวจ
- ยังไม่ได้ตรวจ: มือถือเครื่องจริง · ตำแหน่งหมุด Yoguruto รายสาขาเทียบหน้าร้านจริง (หมุด 53 สาขาจากการค้นเป็นหลักฐานรอง ความแม่นของหมุดไม่ทราบ)

## R19. รุ่น 0.9.2–0.9.3 — หมวดอาหาร 6/19/31 ขึ้นเว็บพร้อมป้าย “อนุมาน” (3 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 3 พ.ย. 2569 · เจ้าของเลือกให้ขึ้นเป็นตัวกรองและแถบในแผงพื้นที่ พร้อมป้าย “อนุมาน” ก่อนผลสุ่มตรวจ 1,550 ตัวอย่างของทะเบียน (เฉพาะหมวดอาหาร)

### R19.1 ตัวเลข (Observed fact ของการจัดกลุ่มในทะเบียน — `tests/food.test.js`)

- จัดหมวดได้ 68,887 จาก 96,507 ร้าน (ร้านในชุดข้อมูล 46,626 · สาขาเครือ 22,261) ไม่จัดหมวด 27,620
- ไทยจานเดียว 21,786 · เครื่องดื่ม/ของหวาน 17,872 · ไทยนั่งทาน 12,669 · ตะวันตก/ฟาสต์ฟู้ด 8,080 · เอเชีย 4,561 · กินเป็นกลุ่ม 3,919
- แขวงสีลม: 261 ร้าน จัดหมวด 190 ไม่จัดหมวด 71 · หมวดเด่น เครื่องดื่ม/ของหวาน 96 · กลุ่มเด่น กาแฟ/คาเฟ่ 48

### R19.2 สิ่งที่เปลี่ยน (Project evidence)

- 0.9.2 `0e70d71`: `build-segments.py` เก็บกลุ่มและกลุ่มย่อยต่อแถวพร้อม codebook (`meta.food`) · ตัวกรอง “หมวดอาหาร” (`?food=` หมวด กลุ่ม กลุ่มย่อย) · ชิป “ดูตามหมวดอาหาร” ในภาพรวม · ส่วน “หมวดอาหาร” ในแผงแขวง เขต สถานที่ อาคาร · บรรทัด หมวด › กลุ่ม › เมนู ในแผงร้านและสาขา · วิธีใช้มีหัวข้อ “หมวดอาหาร” · INV40 แคบลง INV43 ใหม่
- 0.9.3 `471050b`: ป้าย “อนุมาน” อยู่บรรทัดเดียวกับชื่อตัวกรอง (พบบนเว็บจริง 0.9.2: ป้ายกลายเป็นแถวของตัวเองดูเหมือนช่องกรอก และช่องหมวดอาหารต่ำกว่าช่องประเภท) · จังหวัดได้แถวของตัวเอง

### R19.3 Automated

- `npm test` 110/110 (ใหม่: `tests/food.test.js` 6 ชุด — codebook และความสอดคล้องหมวด/กลุ่ม แผงแขวง ข้อเท็จจริงร้านและสาขา ชิปภาพรวม แผงสถานที่ ตัวกรองใน `index.html`)
- `npm run verify:live` 823/823 บน `0e70d71` และ `471050b` · ajv ผ่านทั้ง 3 ไฟล์ handoff
- ในเครื่อง (แผงขวา แผนที่โหลดไม่ได้): desktop สว่าง/มืด และ 390 px ไม่มี scroll แนวนอน ชื่อกลุ่มยาวตัดบรรทัดได้ ไม่ถูกตัดด้วย …

### R19.4 Live (Claude in Chrome ของเจ้าของ แผนที่จริง)

- desktop มืด ลิงก์เปล่า (เครือระดับชาติ): ชิป “ดูตามหมวดอาหาร อนุมาน” 5 หมวด (ไทยนั่งทานไม่มีเครือ 200+) · กด “เครื่องดื่ม/ของหวาน” → ตัวกรอง FC03 ชิปกดอยู่ ชิปตัวกรอง “เครื่องดื่ม/ของหวาน · อนุมาน” ป้ายความหนาแน่นบนแผนที่เปลี่ยน · “กลุ่มและเมนูทั้งหมด” เปิดตัวกรองที่ช่องหมวดอาหาร (focus ring เห็นชัด) กลุ่มใต้หมวด กาแฟ/คาเฟ่ 10,320 · ของหวาน/เบเกอรี่ 4,410 · ชา/ชานม/น้ำปั่น 2,323 · บาร์/ร้านนั่งดื่ม 819
- แขวงสีลม: ส่วนหมวดอาหารหลังประเภทร้าน 6 หมวด 8 กลุ่ม “อีก 10 กลุ่ม · 34 ร้าน” “ไม่จัดหมวด 71 ร้าน” · กด “กาแฟ/คาเฟ่” → แผงยังอยู่ที่สีลม 48 ร้าน 31.7 ร้าน/ตร.กม.
- ร้านชายสี่บะหมี่เกี๊ยว (`?store=b33a98112001`): “หมวดอาหาร ไทยจานเดียว › ก๋วยเตี๋ยว/เส้น › บะหมี่/เกี๊ยว อนุมาน” ทั้งสามคำกดกรองได้ · Central Pinklao: เอเชีย 4 · ญี่ปุ่น 2 · เกาหลี 2 · ไม่จัดหมวด 2
- 0.9.3: ช่องหมวดอาหารเสมอแนวช่องประเภทร้าน (ขอบบน 277 = 277) ราคา/ขนาด 349 จังหวัดและเครือร้านแถวละช่อง
- มือถือ (iframe ธีมสว่าง): 390 px แผงสีลมขยาย ชื่อกลุ่มครบทุกชื่อ (“ฟาสต์ฟู้ด (ไก่ทอด/เบอร์เกอร์)”) ไม่มี scroll แนวนอน · 360 px ภาพรวม ชิปหมวดตัดบรรทัดในกรอบ (ขอบขวาสุด 346 จาก 360)
- หลังตรวจตั้งธีมในเบราว์เซอร์ของเจ้าของกลับเป็น Auto และปิดแท็บที่เปิด
- ยังไม่ได้ตรวจ: มือถือเครื่องจริง · ความแม่นของหมวด (ยังไม่มีผลสุ่มตรวจ 1,550 ตัวอย่าง) · พบระหว่างตรวจ ไม่ได้แก้ในรอบนี้: รายชื่อจังหวัดในภาพรวมพิมพ์ “ชลบุรีสาขาเครือเท่านั้น” ติดกันไม่มีช่องว่าง (มีมาก่อนรุ่นนี้)

## R18. รุ่น 0.9.0–0.9.1 — ข้อค้นพบแรก 3 มุม · ไอคอนวางข้างคำ · ไม่แสดง caveat (3 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 3 พ.ย. 2569 · เจ้าของเลือกข้อค้นพบแรก 3 มุม หมวดอาหารรอผลตรวจ 1,550 ตัวอย่าง และไอคอนใหม่ราว 12 ตัว

### R18.1 ตัวเลขของข้อค้นพบ (Observed fact — หน้าเว็บจริง 3 พ.ย. และ `tests/lenses.test.js`)

- เครือระดับชาติ (`?size=S5`): วังใหม่ · ปทุมวัน · ถนนพญาไท ร้าน 187 จาก 695 = 26.9% เป็นเครือ 200+ สาขา เทียบทุกพื้นที่ 7,605 จาก 80,629 = 9.4% · เครือที่มีมากสุด Café Amazon 30 · Starbucks 23 · Dairy Queen 13 (นับเป็นเครือ: KFC สามเครือข่ายแยกกัน) · 22 เครือในสามแขวง
- 1,000+ บาท (`?price=P6`): 215 จาก 886 = 24.3% อยู่ใน คลองตันเหนือ 107 · ลุมพินี 73 · ทุ่งมหาเมฆ 35
- แน่นที่สุด (`?lens=density`): 169.4 ร้าน/ตร.กม. ใน สีลม · ตลาดยอด · สุริยวงศ์ (เดิม)
- ลักษณะแขวงสีลม: คาเฟ่และของหวาน 27% · ราคาที่ระบุบ่อยสุด เริ่ม 1,000 บาทขึ้นไป 32 จาก 64 ร้านที่ระบุราคา · เครือ 200+ สาขา 20.3% (ทุกพื้นที่ 9.4%)

### R18.2 สิ่งที่เปลี่ยน (Project evidence)

- 0.9.0 `1a8a94a`: มุม 3 แบบเป็นตัวกรองสำเร็จรูป (`js/lenses.js`) ลิงก์เปล่าเปิดเครือระดับชาติ · ปุ่ม “ลองกับร้านแบบคุณ” · ตัดประโยค caveat ทุกแผง คงบรรทัดแหล่งข้อมูล ป้าย “อนุมาน” และสถานะค่าว่าง · ไอคอน 12 ตัวในไฟล์ subset ใหม่ (2,380 B, sha256 `de2167a8…acccd0`) ชุด 8 ตัวเดิมไบต์ไม่เปลี่ยน · บรรทัดลักษณะพื้นที่ · คู่มือ “วิธีใช้” แก้ข้อความ ค้นต่อ ให้ตรง 0.8.1
- 0.9.1 `8656ca8`: บรรทัดลักษณะพื้นที่ตัดบรรทัดได้ (พบบนเว็บจริง 0.9.0 ที่ 390 px โทเค็นราคาเหลือ 14 px ถึงขอบ)
- ไม่ได้ทำ: ตารางขนาดเครือ × ราคา — สาขาเครือไม่มีราคา และร้าน 49,459 จาก 68,980 แถวไม่ระบุราคา ตารางจะอ่านผิด

### R18.3 Automated

- `npm test` 104/104 (ใหม่: `tests/lenses.test.js` มุมและลักษณะพื้นที่ · `tests/pictograms.test.js` ไบต์ hash และ unicode-range ของไอคอน · `CAVEATS` ใน views/register = 0 ต่อหน้า)
- `npm run verify:live` 823/823 บน `1a8a94a` และ `8656ca8`
- ในเครื่องตรวจได้เฉพาะแผงขวา (แผนที่โหลดไม่ได้ในเครื่อง build): desktop และ 390 px ไม่มี scroll แนวนอน

### R18.4 Live (Claude in Chrome ของเจ้าของ แผนที่จริง)

- desktop มืด ลิงก์เปล่า → `?size=S5` ชิป “เครือระดับชาติ” กดอยู่ กล้องโฟกัสวังใหม่ · ถนนพญาไท · ปทุมวัน ข้อค้นพบ 26.9% และโลโก้ 6 เครือ · กด “1,000+ บาท” → `?price=P6` 24.3% กล้องย้ายไป คลองตันเหนือ · ลุมพินี · ทุ่งมหาเมฆ · กด “แน่นที่สุด” → `?lens=density` 169.4 ไม่มีชิปตัวกรอง · “ลองกับร้านแบบคุณ” เปิดตัวกรองและโฟกัสที่ประเภทร้าน
- แขวงสีลม: บรรทัดลักษณะพื้นที่พร้อมไอคอน · ร้าน McDonald's Silom (ธีมสว่าง): ไอคอนข้างทุกหัวข้อ ป้าย “อนุมาน” ที่เครือร้านและขนาดเครือ “จุดตกในอาคารเดียวกันอีก 3 ร้าน →” อาคารขึ้นสี · Q House Lumpini (Land): “สูง 148 ม. · 19 ส่วนอาคาร” ตึกขึ้นสีทั้งหลัง · หน้าเครือ Café Amazon: ไม่มีชิปมุม ช่อง “ประเภท · อนุมาน”
- มือถือ (iframe 390 px และ 360 px ธีมสว่าง): แถบข้อค้นพบบนแผนที่ “เครือ 200+ สาขา 26.9% ของร้านใน 3 พื้นที่” · แผงสีลม 0.9.1 ที่ 360 px ไม่มี scroll แนวนอน โทเค็นราคาตัดบรรทัด · สาขา S&P Sathorn Square อาคารขึ้นสีทั้งหลัง
- ยังไม่ได้ตรวจ: มือถือเครื่องจริง · ธีมมืดบนมือถือของรอบนี้ · หลังตรวจตั้งธีมในเบราว์เซอร์ของเจ้าของกลับเป็น Auto

## R17. รุ่น 0.8.4–0.8.6 — อาคารของร้านที่เปิดดูขึ้นสีทั้งหลัง (3 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 3 พ.ย. 2569 (พร้อมภาพหน้าจอสาขา Café Amazon QHouse Lumpini ที่สีข้อมูลอยู่แค่ยอดตึก): เน้นสีทั้งอาคาร และทุกอาคารที่มีแบรนด์ผูกอยู่

### R17.1 สาเหตุ (Project evidence)

- OpenStreetMap วาด Q House Lumpini เป็นตัวตึก 0–140 ม. และยอดตึก 18 รูปที่ 140–148 ม. ซึ่งครอบจุดของสาขาด้วย กติกา “รูปเล็กที่สุดที่ครอบจุด” จึงเลือกยอดตึกเป็นอาคาร Land — วาดสีข้อมูลเฉพาะยอด
- ร้านหรือสาขาที่จุดไม่อยู่ในอาคาร Land หรือสถานที่ ไม่มีอาคารขึ้นสีเลย (สีข้อมูลมีเฉพาะอาคาร Land และอาคารของสถานที่)

### R17.2 สิ่งที่เปลี่ยน (Project evidence)

- 0.8.4 `a165dd2`: เลือกรูปที่ตั้งบนพื้นก่อนแล้วจึงเล็กที่สุด ทั้งตอนสร้าง Land และตอนจับคู่บนหน้าเว็บ · อาคาร Land ที่มีรูปซ้อนบนตัวเองวาดเป็นส่วนอาคารจาก OpenStreetMap (`osm_parts`) — 53 อาคารในการจับคู่ 32 อาคารที่เผยแพร่ (LOD2 15 → 47 ส่วนอาคาร 64 → 200) · host 1,091 → 1,093 (Abdulrahim Place, Pier 111) · สาขาในอาคาร 3,464 → 3,468 · อาคารของร้าน/สาขาที่เปิดดูขึ้นสีข้อมูล มี x-ray และกล้องสองจุด · build ซ้ำได้ไบต์เดิม (เรียง `nameLinkReview`)
- 0.8.5 `f0e4a74`: พบบนเว็บจริงของ 0.8.4 — สาขา S&P Sathorn Square ขึ้นสีส่วนเดียว (ตึก 160 ม.) ซ่อนหลังตึกข้างหน้า x-ray ว่าง → ใช้ขอบอาคารที่ tile ซ่อนไว้ (`hide_3d`) รวมทุกส่วนของหลังเดียวกัน (ไม่รวมด้วยรหัส OSM อย่างเดียว เพราะ OpenFreeMap รวมอาคารสูงเท่ากันไว้ใต้รหัสเดียว) และวาด x-ray/ฉากบังใหม่เมื่อรู้อาคาร
- 0.8.6 `d240b09`: ปุ่ม “มุมสถาปนิก” ของสาขาเปิดใช้ได้เมื่อรู้อาคาร (0.8.5: กล้องอยู่มุมสถาปนิกแต่ปุ่มยังกดไม่ได้)

### R17.3 Automated

- `npm test` 98/98 (ใหม่: ตึก + ยอด + โพเดียม + ตึกข้างเคียง; อาคารหลายส่วน — ตึก โพเดียม ครีบ ส่วนข้าม tile เทียบอาคารข้างเคียงรหัสเดียวกัน; ข้อมูล Land — 4 host ที่มีส่วนจากพื้น และอาคารเดียวที่เริ่มเหนือพื้นตามแหล่ง คือ บาราคูดา รีสอร์ท 3–66 ม.; massing เก็บขอบที่ซ่อนเฉพาะในโฟกัส)
- `npm run verify:live` 820/820 บน `a165dd2`, `f0e4a74` และ `d240b09` (รอบแรกของ `d240b09` ได้ 503 หนึ่งไฟล์โลโก้ระหว่างเผยแพร่ ตรวจซ้ำครบ)
- ในเครื่องตรวจภาพแผนที่ไม่ได้ (เครื่อง build ต่อ tile และ CDN ของแผนที่ไม่ได้) — ผลภาพทั้งหมดจากเว็บจริง

### R17.4 Live (Claude in Chrome ของเจ้าของ แผนที่จริง desktop มืด)

- Café Amazon QHouse Lumpini (`?outlet=S1OBS-85d0f5fb2df7539e498a5912`): อาคาร Land 20 features (ขอบ + ตัวตึก 0–140 ม. + ยอด 18 ส่วนถึง 148 ม.) ขึ้นสีข้อมูลทั้งหลัง มุมสถาปนิก ป้าย “อาคารในทะเบียน Land”
- McDonald's Silom (`?store=576bb804e0ca`, ไม่อยู่ในอาคาร Land): อาคาร OSM สูง 5 ม. ที่จุดตกขึ้นสีข้อมูล มุมสถาปนิก ป้าย “อาคารที่เปิดอยู่”
- S&P Sathorn Square (`?outlet=RBO-3988e360c62b2643bfa89f49`): 0.8.5 ขึ้นสี 18 ส่วน (25–181 ม.) ของอาคารหลังเดียวกัน x-ray วาดทับตึกข้างหน้า · 0.8.6 ปุ่มมุมสถาปนิกกดได้และกดอยู่
- ยังไม่ได้ตรวจ: มือถือและธีมสว่างของรอบนี้ (ใช้โค้ดกล้องและสีชุดเดียวกับที่ตรวจใน R15) · การนับ “จุดตกในอาคาร” ยังนับตามรูปที่จุดตก ไม่รวมทุกส่วนของอาคาร

## R16. รุ่น 0.8.1–0.8.3 — ค้นต่อได้คำตอบทันที · Street View หันเข้าหาร้าน (3 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 3 พ.ย. 2569 (พร้อมภาพหน้าจอ “Continue with this search?” ของ Google ทับลิงก์ AI Mode): ลิงก์ AI Mode เปิดแล้วได้คำตอบทันที และ Street View หันกล้องไปที่หน้าร้าน

### R16.1 สิ่งที่พบก่อนแก้ (Project evidence — Chrome ของเจ้าของ)

- กล่องยืนยันเป็นการตรวจความปลอดภัยของ Google เองสำหรับคำถาม AI Mode ที่มาจากลิงก์ — หน้าเว็บไม่ควรหาทางข้าม (ไม่คัด token ของ session ไม่ใช้พารามิเตอร์ที่ไม่มีเอกสาร)
- ลิงก์ค้นหา Google ปกติ (`google.com/search?q=`) ของคำถามร้าน (Prime Burger Khaosan Road) ย่าน (แขวงสีลม) และเครือ (MK) เปิดผลทันทีและมี AI Overview บนสุดทั้งสามแบบ · กดแท็บ AI Mode ในหน้าผลแล้วได้คำตอบ AI Mode ทันทีโดยไม่มีกล่องยืนยัน
- คำถามของสาขาเครือพูดชื่อเครือซ้ำ (“Prime Burger Prime Burger Khaosan Road”)

### R16.2 สิ่งที่เปลี่ยน (Project evidence)

- 0.8.1 `468a74e`: “ค้นต่อ” เปิดหน้าค้น Google (ป้าย “Google · …”) แทน `udm=50` · Street View ของร้าน สาขา สถานที่ อาคาร ยืนบนถนนที่ใกล้ที่สุดจากข้อมูลถนนของแผนที่แล้วหันเข้าหาจุด · คำถามไม่ซ้ำชื่อเครือ
- 0.8.2 `0d9b2fa`: เลือกถนนที่ชื่อร้านหรือที่อยู่ในทะเบียนระบุก่อน (ภายใน 30 ม. จากระยะถนนที่ใกล้ที่สุด) · ลิงก์ Google Maps ของร้านค้นด้วยชื่อ + พื้นที่ เปิดหน้าร้านของ Google (รูปหน้าร้าน เวลาเปิด รีวิว)
- 0.8.3 `57e771e`: แก้ที่พบบนเว็บจริงของ 0.8.2 — `querySourceFeatures` ให้ `geometry` ผ่าน getter สำเนาแบบ spread จึงไม่มีเส้นถนนตามชื่อ (`nearLines` อ่านจาก feature เอง; เทสต์ใช้ feature แบบ getter)

### R16.3 Automated

- `npm test` 95/95 (ใหม่: “outbound (0.8.1)” — ไม่มี `udm=50` ในทุกหน้า, ชื่อร้านไม่ซ้ำ, คณิตของกล้อง, ถนนตามชื่อร้านหัวมุม, ที่อยู่ภาษาไทย, ถนนตามชื่อที่ไกลเกินไม่ถูกใช้, ลิงก์ Maps ของร้าน)
- `npm run verify:live` 820/820 บน `468a74e`, `0d9b2fa` และ `57e771e`

### R16.4 Live (Claude in Chrome ของเจ้าของ แผนที่จริง)

- Prime Burger Khaosan Road (`?store=83f4d0f58fb0`): ลิงก์ Google “Google · รีวิว เมนู เวลาเปิด” → `google.com/search?q=Prime Burger Khaosan Road แขวงบวรนิเวศ …` · Google Maps ค้น “Prime Burger Khaosan Road แขวงบวรนิเวศ เขตพระนคร กรุงเทพมหานคร” เปิดหน้าร้าน (141 Khaosan Rd, รูปหน้าร้าน) · Street View 0.8.1 ยืนบนถนนตะนาว (12 ม.) หัน 97° เห็นร้านข้างเคียง “Silver Today” → 0.8.3 เลือกถนนข้าวสารตามชื่อ (14 ม.) หัน 68° Google เลือกภาพที่ 143 ถ.ตะนาว (ภาพ ม.ค. 2024) หันเข้าหัวมุม — จุดของร้านอยู่ฝั่งตะวันออกของปากถนนข้าวสาร ภาพถนนจึงยังยืนยันหน้าร้านไม่ได้ (Inference: จุดแสดงผล ≈ 9.55 ม. และวันที่ของภาพถนนจำกัดผล)
- ประจักษ์เป็ดย่าง (`?store=7194f69773ef`): ยืนบนถนนเจริญกรุง 5 ม. หัน 113° — ป้าย “ประจักษ์เป็ดย่าง” อยู่ในภาพ (1411 ถ.เจริญกรุง ภาพ ส.ค. 2024)
- ข้อจำกัด: Street View หันเข้าหาจุดของร้าน ไม่ได้รับรองว่าเห็นประตูร้านทุกครั้ง — ร้านในห้างเห็นอาคาร ร้านหัวมุมอาจหันไปอีกถนน ภาพถนนอาจเก่ากว่าร้าน · ลิงก์ Google Maps ของร้านเปิดหน้าร้านของ Google ซึ่งมีรูปหน้าร้านและ Street View ที่ Google เล็งเอง

## R15. รุ่น 0.8.0 — ทะเบียนร้านเครือฉบับอ่าน 3 พ.ย. · ราคา 6 ช่วง · ขนาดเครือ (3 พ.ย. 2569)

ที่มา: ตามคำขอของเจ้าของ 3 พ.ย. 2569 · ดาวน์โหลดจาก Google Sheets ผ่าน Chrome ของเจ้าของ (ตามคำขอของเจ้าของ): ทะเบียนร้านเครือ `chain-restaurants-20261103.xlsx` 88,751,874 ไบต์ SHA-256 `0022662c…d4d8ce` และชีต 1 `restaurants-master-20261103.xlsx` 51,241,134 ไบต์ SHA-256 `55ed44cc…f3a5` (ไฟล์ภายใน ไม่ commit) · ประตูตรวจ: ตามคำขอของเจ้าของ

### R15.1 ข้อมูลที่ได้ (Observed fact)

- ชีต 1: แถว Restaurants master ตรงกับฉบับ 28 ต.ค. ทุกไบต์หลังแปลงเป็น JSON → `data/restaurants.json` ไม่เปลี่ยน
- ทะเบียน: 27,527 สาขา (+407) · 22,547 มีพิกัด (+365) · 907 เครือที่มีสาขา (+86) · 397 บริษัท/บทบาท (+61) · พิกัดประมาณ 938 (ไม่วาด) · ไม่ทราบจังหวัด 2,236 · ตรวจ 25–31 ต.ค. · เติมพิกัดและโลโก้ 30 ต.ค. — ไฟล์โลโก้ที่สร้างซ้ำ 408 ไฟล์ตรงกับชุดที่ส่งอยู่ทุกไบต์ (`data/brand-logos.json` คงเดิม)
- แท็บใหม่ `10_CLASSIFICATION` 95,341 แถว (ชีต 1 68,980 + สาขา 26,361; CPF 1,166 ไม่อยู่ในแท็บ) ทุกแถว `unreviewed` · `rules.QA` = seed `six-axes-20261102-v1`, 50 ต่อกลุ่มย่อย, ถูก ≥ 48 · กลุ่มย่อยหลักมี 33,117 แถว (31 กลุ่มย่อย เล็กสุด FSG12 ข้าวซอย 83 แถว)
- ราคา 6 ช่วงที่หน้าเว็บคำนวณจาก `p0`/`p1` ตรงกับ `price_band_observed` 68,980/68,980 (`data/segments.json` `meta.priceCheck`)
- Land join รันซ้ำ `--checked-on 2026-11-03` (tile ชุดเดิม กติกาเดิม): สาขาในอาคาร 3,464 · รอบอาคาร 1,908 · ตำแหน่งแสดงในอาคาร 494

### R15.2 สิ่งที่เปลี่ยน (Project evidence)

- `scripts/build-segments.py` → `data/segments.json` (199,896 ไบต์): ขนาดเครือ + วิธีนับ ต่อแถว/สาขา จัดแนวกับ `cols.key` / `cols.id` ด้วย SHA-256; CPF = `x` ไม่จัดขนาด; ไม่มีลิงก์หรือรหัสชีต
- `js/model.js`: `priceTier` (P1–P6) แทนถังของ API · `LEGACY_PRICE` (ลิงก์ 0.1–0.7) · `SIZE_*` · `attachSegments` (เครือเดียวใช้ช่วงที่ใหญ่ที่สุด ยก 726 แถว ไม่ลด) · `filterRows` รับราคาหลายช่วงและขนาด · `mixOf.bySize`
- `js/scales.js#lutPicks` + `priceColors` P1–P6 = ค่าที่ 0, 8, 16, 24, 32, 40 ของ LUT `price` · แถบขนาดเครือสีเดียว (`.size-fill`)
- `js/app.js` / `index.html`: ตัวกรอง “ขนาดเครือ” (`?size=`), แถบราคา/ขนาดกดเพื่อกรอง (`filter-field`) โดยคงพื้นที่ที่เปิด, ตารางบอกขนาดเครือ, cache tag `20261103-r1`
- `js/panel.js` / `js/register-panel.js`: แถบ “ขนาดเครือ” ในแผงแขวง/ตำบลและเขต/อำเภอ · บรรทัดขนาดเครือ + วิธีนับในหน้าร้าน/สาขา · ระดับราคาบอกว่าจัดจากราคาสูงสุดหรือราคาเริ่ม
- ข้อค้นพบแรก (fixture จากการรัน): สีลม · ตลาดยอด · สุริยวงศ์ 169.4 ร้าน/ตร.กม. (391 / 2.31 ตร.กม.; 0.7.1: ตลาดยอด · สีลม · สุริยวงศ์ 164.6) · ฐาน 9.85 บน 476 กรอบ (ไม่มีข้อมูล 105)

### R15.3 Automated / harness (ก่อนเผยแพร่ · stub tiles · Chromium)

- `npm test` 94/94 ผ่าน (ใหม่: segments, เอกลักษณ์ของช่วงราคาเทียบถัง API, view “0.8.0 segments in views”; fixture ทะเบียน/ข้อค้นพบแรก/ความครอบคลุมอัปเดตจากการรัน)
- harness (Playwright, http.server ในเครื่อง, tile ถูกตัด): ประชากร 96,507 · segments ติด 95,341 ยก 726 · ตัวเลือกขนาด 5 ช่วง (67,411 / 1,162 / 3,398 / 6,338 / 17,032) · ราคา 6 ช่วง + ไม่ระบุ · `?size=S5` → ข้อค้นพบ วังใหม่ · ถนนพญาไท · ปทุมวัน 40.0 ร้าน/ตร.กม. · `?price=R100_300` → ค่า `P2,P3` ชิป “101–300 บาท (ช่วงของลิงก์เดิม)” 8,600 ร้าน · `?area=100402` มีแถบขนาดเครือและราคา กดแถบ 200+ แล้วยังอยู่ที่สีลม (`?size=S5&area=100402`) · ร้านที่ถูกยกขนาดแสดง “ใช้ขนาดที่ใหญ่ที่สุดที่นับได้ของเครือเดียวกัน” · 390 px ไม่มี scroll แนวนอน · ไม่มี error ใน console ทุกหน้า
- ภาพ: แถบขนาดเครือ (มืด) · แถบราคา 6 ช่วง (มืด) · กราฟราคา 6 ช่วง (สว่าง/มืด) · ตัวกรอง 5 ช่องบนมือถือ — ป้ายแถบยาวถูกตัด จึงเปลี่ยนเป็นชื่อสั้น (“200+ สาขา”) ชื่อเต็มอยู่ใน title และชิป

### R15.4 Live 0.8.0 (`0570fb3`) — Claude in Chrome ของเจ้าของ (แผนที่จริง OpenFreeMap)

- Pages run 41508738319 success · `npm run verify:live` 820/820 ไฟล์ SHA-256 ตรง manifest (2026-11-02T19:20:56Z = 02:20 น. 3 พ.ย. เวลาไทย)
- โหลดครั้งแรกทันทีหลัง deploy: หน้า “ยังโหลดข้อมูลไม่สำเร็จ” — `fetchJSON` ได้สถานะไม่ OK ที่ `data/districts.geojson` (index 2) · ดึงซ้ำในหน้าเดียวกันได้ 200 ทุกไฟล์ (restaurants, areas, districts, chains, segments) และโหลดหน้าใหม่ผ่าน — Observed fact ของช่วงเผยแพร่ ไม่ใช่ข้อบกพร่องของไฟล์ (ไบต์ตรง 820/820); Inference: CDN ยังกระจายไฟล์ไม่ครบใน 1–2 นาทีแรก ปุ่ม “ลองโหลดใหม่” ของหน้าเว็บใช้ได้
- desktop 1440 × 900 มืด (Auto): ข้อค้นพบแรก 169.4 ร้าน/ตร.กม. สีลม · ตลาดยอด · สุริยวงศ์ 391 ร้าน 2.3 ตร.กม. ฐาน 9.9 · ป้าย สีลม 172.3 · ตลาดยอด 171.9 · สุริยวงศ์ 161.4 · ประชากร 96,507 · segments ติด 95,341 ยก 726 · ตัวเลือกขนาด 5 ช่วงและราคา 6 ช่วงตรงกับ harness
- `?size=S5`: ข้อค้นพบ 40.0 ร้าน/ตร.กม. วังใหม่ · ถนนพญาไท · ปทุมวัน 187 ร้าน 4.7 ตร.กม. ฐาน 0.93 · ชิป “เครือระดับชาติ 200+ สาขา” · มวลอาคารโฟกัส 3 แขวง
- `?area=100402` (สีลม): แถบราคา 10 / 11 / 6 / 5 / 32 (ไม่ระบุ 197) · แถบขนาดเครือ 117 / 14 / 31 / 46 / 53 + “1 สาขา = พบแถวเดียว ไม่ได้แปลว่าเป็นร้านอิสระ” · บรรทัดแหล่งข้อมูลมี “ขนาดเครือจัดกลุ่ม 2 พ.ย. 2569” · กดแถบ “200+ สาขา” → `?size=S5&area=100402` ยังอยู่ที่สีลม 53 ร้าน 35.0 ร้าน/ตร.กม. อันดับ 4 จาก 86
- `?store=57e59f342770` McDonald's Mega Plaza: “101–200 บาท · ราคาที่ระบุ 100–200 บาท · จัดช่วงจากราคาสูงสุดที่ระบุ” · “ขนาดเครือ เครือระดับชาติ 200+ สาขา · ใช้ขนาดที่ใหญ่ที่สุดที่นับได้ของเครือเดียวกัน” (ชีต 1 นับได้ 50–199)
- `?outlet=` สาขาชุด Five Star network: “ขนาดเครือ ไม่จัดขนาด · ทะเบียนจุดขายหลายแบรนด์ ไม่ใช่เครือเดียว” · ยังไม่มีพิกัด
- `?price=R100_300` (ลิงก์เดิม): ค่า `P2,P3` ชิป “101–300 บาท (ช่วงของลิงก์เดิม)” 8,600 ร้าน
- desktop สว่าง `?size=S3&price=P2`: 81 ร้าน → ข้อค้นพบแบบนับ “10% ของร้านอยู่ใน 3 แขวงนี้ ลาดยาว · วังใหม่ · บางบำหรุ”
- มือถือ 390 × 740 (iframe 390 px ในหน้าเดียวกัน เพราะสั่งย่อหน้าต่าง Chrome เป็น 390 × 844 แล้ว `innerWidth` ยังเป็น 1,710): สว่างและมืด แผงตลาดยอดขยาย แถบราคา/ขนาดเครืออ่านครบ ป้ายไม่ถูกตัด · ตัวกรอง 5 ช่อง “200+ สาขา (17,032)” ไม่มี scroll แนวนอน · คืนธีมเป็น Auto หลังตรวจ

## R14. รุ่น 0.7.1 — ทะเบียนร้านเครือฉบับ 30 ต.ค. (พิกัด + โลโก้) · สเกลสีครบ 41 ค่า (30 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ 30 ต.ค. 2569 (xlsx “CityMETER Chain Restaurants Thailand — Research Master — 2026-10-30.xlsx” 56,959,257 ไบต์ SHA-256 `70a5196b…99e1` และ `Restaurants_Brand_Logos_Web-20261029T174213Z-1-001.zip` 29,484,009 ไบต์ SHA-256 `25c77559…a1f9` ใน ~/Downloads ของเครื่องเจ้าของ — คัดลอกผ่าน device bridge ลงโฟลเดอร์ว่างของตัวเอง) · สเกลสีใช้ครบ 41 ค่าตามคำขอเดียวกัน

### R14.1 ข้อมูลที่ได้ (Observed fact, ชีต 2 ฉบับ 30 ต.ค.)

- README ของทะเบียน: “ตรวจเติมโลโก้และพิกัด อ่านกลับ 2026-10-29” · 27,120 สาขา · 1,149 แบรนด์/รูปแบบ · 336 บริษัท/บทบาท · “พิกัดหลักที่มีหลักฐาน 22,137 / 27,120 (81.63 %)” (ค่าที่อ่านได้จากคอลัมน์ latitude/longitude ในช่วงประเทศไทย: 22,182) · “พิกัดประมาณแยกต่างหาก 1,014 แถว (latitude_approx … ไม่เติมลง latitude/longitude หลัก)” · “หยุดตามเติมชุด CPF 1,166 แถวตามคำสั่งเจ้าของ” · “มีไฟล์ใน 546 โปรไฟล์ … ลิงก์โลโก้ 25,162 / 27,120 แถวสาขา” · `20_CHAIN_LOGOS` 585 แถว (brand 548 · venue 37; sha256 576)
- `01_BRANDS.logo_sha256` 553 โปรไฟล์ — ทุกไฟล์อยู่ใน zip (577 ไฟล์: png 262 · jpg 222 · svg 74 · webp 18 · gif 1 + manifest ของ PARC ซึ่งเป็นคนละ scope); 155 ไฟล์ sha ตรงชุดที่ส่งอยู่แล้ว · 27 ไฟล์ใน zip ที่ทะเบียนไม่ได้ชี้ถึง (ไม่ส่งขึ้น)
- TP TEA (`BEVBR-f0e832116277ea4e3d22`): 12 สาขา 11 มีพิกัดแล้ว (ฉบับ 28 ต.ค.: 0) มีโลโก้ (`BL-3964c3424941fb0d`)

### R14.2 สิ่งที่เปลี่ยน (Project evidence)

- `scripts/xlsx-dump.py` → dump 42 แท็บ (`$S/v3/src/chain-0730`) · `scripts/build-data.py` ด้วยชีต 2 ใหม่: `restaurants.json` เนื้อหาเท่าเดิม (ลิงก์ `national` มาจากชีต 1) · `scripts/build-chains.py` (+ `--logo-files`, `register_logo_files()`: จับคู่ sha256 ของทุกไฟล์ในโฟลเดอร์กับ `01_BRANDS.logo_sha256` ของเครือที่มีสาขา ตรวจ SVG ปลอดภัย ตรวจรูปด้วย PIL คัดลอกไบต์เดิม ชื่อไฟล์ sanitise พื้นรองจาก `recommended_surface` → `image_info`; `stats.approxOnly`; `meta.readBackOn`) → `chains.json` 8,011,760 ไบต์: withPoint 22,182 · approxOnly 936 · inCovered 11,353 · provinceByPoint 22,174 · provinceByText 2,733 · noProvince 2,213 · pointOutsideProvinces 8 · logos 541 · brands 821 · companies 336; `brand-logos.json`: 563 assets (155 + 408; issues 0) 619 links (registerLinks added 459) version 2026-10-30-r1 · `scripts/build-land.py --checked-on 2026-10-30` → `land.json` / `land-buildings.geojson`: host 1,089 (1,036) อาคาร 989 features 1,053 สาขาในอาคาร 3,396 (2,038) near 1,842 display positions 478 (299) snapshot ด้านร้านเท่าเดิม (in 2,239 / 595) · `docs/land-join-check.json` checkedOn 2026-10-30
- `js/scales.js`: `RAMP_CLASSES = 41` เป็นค่าเริ่มต้นของ `buildCountClasses` / `buildDensityClasses` (`classColors(41)` = LUT; ช่วงเล็กเก็บเฉพาะ breakpoint ที่ต่างกันตามความละเอียดป้าย ดัชนีสีเพิ่มตามค่า class บนสุดใช้สีท้ายเสมอ), `rampAnchors(model)` หัว · กลาง · ท้าย, `classify` fallback classIndex ตามโมเดล · `js/legend.js` ใหม่ (`rampMarkup`: แถบ 41 ช่อง + ป้าย 3 ค่า role="img" ชื่อเข้าถึงได้) ใช้ใน `js/app.js#updateLegend` (จังหวัด · ร้าน / แขวง·ตำบล · ร้าน/ตร.กม.) และ `js/charts.js` matrix · `js/provinces.js` ไม่ส่ง 5 · `styles.css` `.legend-ramp*` · `js/register-panel.js#checkedRange` “ตรวจ 25–28 ต.ค. 2569 · เติมพิกัดและโลโก้ 29 ต.ค. 2569”; `js/app.js#setSourceDates` ส่ง `registerReadBack`
- fixtures จากการรัน: `tests/insight.test.js` ตลาดยอด · สีลม · สุริยวงศ์ [32, 250, 98] 380 / 2.3079 ตร.กม. = 164.6 ฐานเทียบ 9.83 ไม่ระบุจังหวัด 2,213 · `tests/data.test.js` 68,980 + 27,120 · `tests/register.test.js` 27,120 / 22,182; สยามพารากอน 38 แถวในอาคาร → แสดงร้อยละ (คอลัมน์ ≥ 30) และตัวอย่างตัดเหลือ 5 แถวยังไม่แสดงร้อยละ · `tests/logos.test.js` 563 · `tests/views.test.js` 164.6 · `tests/scales.test.js` 41 ค่า / anchors · `npm test` 92/92 · import map 42 รายการ (`legend.js`) cache tag `20261030-r2` · เอกสาร README, DATA_METHOD (§8.2 §9 §12), PRODUCT_STATEMENT (ข้อค้นพบแรก 164.6), AGENTS (หมวด 0.7.1), handoff/{README, START_HERE, PRODUCT_BRIEF, IMPLEMENTATION_PLAN}.md, JSON ส่งต่อ (productVersion 0.7.1; `changesSince.release071` 7 ข้อ, `firstAha.defaultSnapshot` ใหม่ + `previousSnapshots`, `data.registerSnapshot`/`landSnapshot`/`snapshot` ใหม่, INV36–INV37, P18, AC51–AC53, N21 ปิดบางส่วน N22 ปิด N23–N24 ใหม่) ผ่าน ajv ทั้งสามไฟล์

### R14.3 Automated / harness (ก่อนเผยแพร่ · stub tiles · Chromium)

- `npm test` 92/92 · ทุกไฟล์โลโก้ 563 ไฟล์ sha256 และขนาดตรง registry ไม่มีไฟล์นอก registry ใน `assets/brand-logos` · `configureBrandLogos` issues 0
- harness `probe-one` 15 ฉาก ไม่มี console error (`$S/qa7/probe-071.result.json`): ภาพรวม tile “380 ร้าน ในโฟกัส · 164.6 ร้าน/ตร.กม. · 170,168 รีวิว · 98 เครือร้าน” ข้อค้นพบ “164.6 ร้าน/ตร.กม. — … ตลาดยอด · สีลม · สุริยวงศ์ 380 ร้าน ใน 2.3 ตร.กม. · ทั้งพื้นที่ที่มีข้อมูล 9.8” สถานะ “4,422 ร้านในจอ · บริบท 68,786” คำอธิบายเป็นแถบไล่สี “แขวง/ตำบล · ร้าน/ตร.กม. >0 · 84 · 172 · ไม่มีข้อมูล” (AC53) · ค้น “tp tea”: 12 ร้าน 11 หมุด 3 จังหวัด ข้อค้นพบ “42 % ของร้านอยู่ใน 3 แขวงนี้ สีลม · คลองตันเหนือ · วังใหม่ (5 จาก 12)” สถานะ “11 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 1” รายการ “TP TEA · Central World · สาขาเครือ · ชั้น 2 · แขวงปทุมวัน” ซูม 10.52 (AC51) · หน้าเครือ TP TEA: tile “12 ร้าน · 3 จังหวัด · 11 บนแผนที่ · คาเฟ่และของหวาน” “ยังไม่มีพิกัด 1 ร้าน” แถบ “TP TEA · 12 ร้าน · 3 จังหวัด · ยังไม่มีพิกัด 1” · `?brand=RBR-kfc`: 1,274 ร้าน 74 จังหวัด 1,257 บนแผนที่ (เดิม 1,197) “ยังไม่มีพิกัด 17” (เดิม 77) หมุด 929 คำอธิบายแถบ “จังหวัด · ร้าน 1 · 195 · 399 · 0” · `?province=CBI` 1,346 ร้าน (เดิม 1,279) หมุด 1,279 “ยังไม่มีพิกัด 67” 129 เครือ · `?chains=1` “857 เครือ · 96,100 ร้าน · 91,162 บนแผนที่ · 336 บริษัท/บทบาท” หมุด 22,182 แถบ “1 · 25,200 · 51,659” · `?land=SC-001244` “38 ร้านในอาคาร · 21 ร้านรอบ 100 ม. · 30 เครือ” โลโก้ 5 · `?area=100703` ปทุมวัน 306 ร้าน 145.3 ร้าน/ตร.กม. (เดิม 213 / 101.1) · `?group=cafe` 220 ในโฟกัส 44.4 “ยังไม่มีพิกัด 815” (เดิม 2,846) · `?chain=R2BR-AU-AFTER-YOU` 81 ร้าน 78 บนแผนที่ · สาขา After You Terminal 21 Pattaya เปิดได้ ค้นต่อ 3 ลิงก์ · มือถือ 390 × 780: tp tea สถานะ “11 ร้านในจอ · ยังไม่มีพิกัด 1” ซูม 9.21 · KFC หมุด 929 ซูม 4.43
- ยังไม่ตรวจบนเว็บจริง — §R14.4 บันทึกหลังเผยแพร่

### R14.4 Live 0.7.1 (`da61385`)

- GitHub Pages run 40928505579 success (2026-10-29T18:12:57Z) · `npm run verify:live` 819 ตรง 0 ไม่ตรง (410 ของ 0.7.0 + โลโก้ 408 ไฟล์ + `js/legend.js`; `evidence/live-attestation.json` 2026-10-29T18:14:00Z) · cache tag `20261030-r2` บนเว็บจริง · ผ่าน DOM ของเว็บจริง (แผงซ่อน แผนที่ยังไม่วาด): `?search=tp tea` scope 12 สาขา 12 รายการ “TP TEA · Central World · สาขาเครือ · ชั้น 2 · แขวงปทุมวัน” จังหวัด 3 แถว ข้อค้นพบ “42% ของร้านอยู่ใน 3 แขวงนี้ สีลม · คลองตันเหนือ · วังใหม่ (5 จาก 12)” ชิป TP TEA มีโลโก้ คำอธิบายแถบ 41 ช่อง “ระดับสี >0 · 0.65 · 1.33 ร้าน/ตร.กม. · 41 ระดับเท่าช่วง” บรรทัดแหล่งข้อมูล “ทะเบียนร้านเครือ ตรวจ 25 ต.ค. 2569–28 ต.ค. 2569 · เติมพิกัดและโลโก้ 29 ต.ค. 2569”
- เดินตรวจภาพจริงได้บางส่วนขณะแผงแสดง (desktop 1440 × 900 ธีมสว่าง แผนที่จริง): `?search=tp tea` วาดหมุด TP TEA 11 จุดทั่วกรุงเทพฯ นนทบุรี สมุทรปราการ (สถานะ “11 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 1”) choropleth 41 ค่า (แขวงที่มี 1–2 สาขาเป็นสีอ่อน 3 แขวงโฟกัส สีลม · คลองตันเหนือ · วังใหม่ เข้มกว่า) ข้อค้นพบ “42% … 5 จาก 12 ร้าน” tile “5 ร้าน ในโฟกัส · 0.49 ร้าน/ตร.กม. · — รีวิว · 1 เครือร้าน” ชิป TP TEA มีโลโก้ → หน้าเครือ TP TEA (โลโก้ `BEVBR-…-3964c3424941.jpg` tile “12 ร้าน · 3 จังหวัด · 11 บนแผนที่ · คาเฟ่และของหวาน” จังหวัด 3 แถว แถบ “TP TEA · 12 ร้าน · 3 จังหวัด · ยังไม่มีพิกัด 1”) ซูม 10.52 จัดกรอบทุกจุด — ภาพใน `evidence/live-built-in-browser-0.7/0.7.1-live-*.jpg` (AC51 ผ่านบนเว็บจริงสำหรับ tp tea; AC53 แถบไล่สีบนแผนที่จริง)
- ยังไม่ได้เดินบนเว็บจริง (แผง Browser ของแอปถูกซ่อน หน้าเบื้องหลังไม่มี animation frame MapLibre จึงไม่วาด — กติกา 0.5.0): หน้าเครือ KFC กับกรอบจังหวัด 41 ค่า, โลโก้ใหม่บนหมุดที่ซูม ≥ 15, คำอธิบาย matrix, ธีมมืด, มือถือ 390 px — ตรวจผ่าน harness แล้ว (R14.3) และ DOM ของเว็บจริงให้ค่าเดียวกัน (KFC tile “1,274 ร้าน · 74 จังหวัด · 1,257 บนแผนที่ · ฟาสต์ฟู้ด”) บันทึกเพิ่มเมื่อแผงแสดง

## R13. รุ่น 0.7.0 — คำเดียว “ร้าน” ทั้งสองชีต · เครือหนึ่งคีย์ · โลโก้และเครือขึ้นก่อน · ค้นต่อ (30 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ 29 ต.ค. 2569 พร้อมภาพหน้าจอค้น “tp tea” บน 0.6.2 (ข้อค้นพบบอก 12 สาขา แต่แผนที่ว่าง คำอธิบาย “ไม่มีร้านในตัวกรองนี้” สถานะ “0 ร้านในจอ · บริบท 0” และรายชื่อจังหวัดของคำค้นก่อนหน้า): ค้น กรอง และคำนวณรวมกันทั้งสองตาราง โลโก้และชื่อแบรนด์ขึ้นก่อนชื่อสาขา แผงข้างกระชับ ลิงก์ค้นต่อตามบริบท และตรวจโลโก้เพิ่มจากชีต

### R13.1 สาเหตุที่พบ (Observed fact, ทะเบียน 28 ต.ค.)

- TP TEA 12 สาขา: ทุกแถวไม่มี lon/lat และไม่มีจังหวัด (`provBy` 0) — ไม่มีอะไรให้วาด ไม่ใช่บั๊กของชั้นแผนที่; ทั้งทะเบียน 625 จาก 756 เครือไม่มีสาขาที่มีพิกัดเลย (9,613 สาขา) 210 เครือ (2,082 สาขา) ไม่มีจังหวัด `provBy` {0: 3,241 · 1: 16,720 · 2: 6,858}
- รายชื่อจังหวัดในแผงมาจาก `state.provinceModel` ที่แผนที่เขียนไว้สำหรับตัวกรองก่อนหน้า (0.6.2) — ค้นคำใหม่แล้วแผงยังแสดงจังหวัดของคำเก่า (ภาพตามคำขอของเจ้าของ ใต้ 12 ร้านที่ไม่มีจังหวัด)
- ชีตฉบับ 29 ต.ค. บน Drive (README “ตรวจเติมโลโก้และพิกัด อ่านกลับ 2026-10-29”; สาขา 27,120 แบรนด์ 1,149 บริษัท 336 แท็บ 20_CHAIN_LOGOS) ใหญ่เกิน export ของ Drive MCP (32 MB) ยังไม่อยู่ในรุ่นนี้ → N22 / 0.7.1 เมื่อได้ไฟล์ xlsx และ zip โลโก้

### R13.2 สิ่งที่เปลี่ยน (Project evidence)

- `js/chains.js` ใหม่: `buildChainIndex({rows, brands, register})` คีย์ = `brandKey` (รหัสแบรนด์ทะเบียนเมื่อ candidate ลิงก์ถึง ไม่เช่นนั้นรหัส candidate) → 792 เครือ นับร้าน + สาขาเป็นตัวเลขเดียว; `chainsOf`, `chainLabel`, `chainLogoBrand` · ตัวกรองเครือ (`#brand`) ชิปเครือ ทำเนียบ (`chains`) และหน้าเครืออ่านรายการเดียวกัน · มุมมอง `chain` ของทะเบียนและช่องค้นหาของทะเบียนยกเลิก `?chain=` → `filterBrand` ผ่าน `chainKeyOf`
- `js/model.js`: `deriveChainGroups` + `formatGroup` (`CHAIN_TYPE_MIN_ROWS` 3; whole-token; “restaurant” ไม่ชี้ประเภทเว้น pizza/burger/sandwich; juice ก่อน bar) → 188 เครือได้ประเภท (83 จากร้านชื่อเดียวกัน 105 จาก format) 15,751 จาก 26,819 สาขา; `outletRows` ให้ `group/groupId/series/groupBy` จากประเภทที่อนุมาน (`REGISTER_GROUP` ยกเลิก); `entryParts` เครือก่อนสาขา (วงเล็บท้ายชื่อถอดเป็นสาขา); `PRICE_LABELS` เป็นช่วง
- `js/panel.js` เขียนใหม่: `PROXY_NOTE` บรรทัดเดียวบอกสองชีต, `metricTile(value, label, kind, title)`, `entryMarkup` (`<strong>เครือ</strong> <span class="entry-branch">สาขา</span>`, รูปทรงประเภทแทนโลโก้ที่ไม่มี), `renderBrandHead` (โลโก้ · ชื่อ · บริษัท · tile ร้าน / จังหวัด (— เมื่อทะเบียนไม่ระบุ) / บนแผนที่ / ประเภท (อนุมาน) · “ยังไม่มีพิกัด N ร้าน” · หลักฐานสาขา · ค้นต่อ · จังหวัด), `renderOverview` (ข้อค้นพบเมื่อไม่มีกรอบ “N ร้าน · สาขาเครือ + เหตุผล”, หน้าเครือไม่ซ้ำข้อค้นพบ/tile, รายการเมื่อไม่มีจุด, ชิป “เครือที่ตรงกับคำค้น”, จังหวัด 8 + `<details>`, อันดับ 8, แถว “ค้นต่อ”), area/district/venue/building/store มีแถวค้นต่อและ title ฐาน ตร.กม./คะแนน
- `js/register-panel.js` เขียนใหม่: `REGISTER_RULE` “สาขาเครือ = รายการในทะเบียนร้านเครือที่มีหลักฐาน … นับรวมกับร้านในชุดข้อมูลเป็นประชากรเดียว”; `renderChains` ตามคำค้นหลัก, `renderCompany`, `renderOutlet` (h2 = เครือ บรรทัดรอง = สาขา ประเภท + “(อนุมาน)”), `renderLand` (รายการในอาคารผ่าน `entryMarkup`); renderRegisterSummary/renderRegisterInArea/renderChain ถอดออก
- `js/register-layer.js#update({…, logos, quiet})` โลโก้บนหมุดทุกมุมมอง aria-label เครือก่อน · `js/outbound.js` ใหม่ (`googleAI` udm=50, `streetView` map_action=pano, `mapsSearch`, `mapsPoint`, `outboundFor`) · `js/profile-model.js#chainsIn` คืน `{key, brand, brands[], count, rows, outlets}`
- `js/app.js`: `state.chains`, `state.chainGroups`; `renderPanel` สร้างรายชื่อจังหวัดใหม่ทุกครั้ง (`buildProvinceModelSafe()` → `{provinces, classes, zeroCount, unknown}`); `registerSelection()` narrowed = เครือ / คำค้น ≤ 2,000 สาขา / สาขาล้วน → หมุดทุกซูม; `fitMap` จัดกรอบทุกจุดของเครือหรือคำค้น < 5,000 แถว; หน้าเครือไม่มี auto focus 3 พื้นที่ (`state.focusIds = … && !f.brand`); `renderMapAha` สาขาเครือ/ไม่มีพิกัด + โลโก้; สถานะ “… · ยังไม่มีพิกัด N” เมื่อมีตัวกรอง; คำอธิบาย “จังหวัด · ร้าน” และประโยคความครอบคลุมเฉพาะเมื่อกรองจังหวัดนอก 7 จังหวัด; ตารางเครือก่อน “(ตามเครือ)”; `document.title` มีชื่อเครือ
- `index.html`: ข้อความ (คำถามหน้าแรก “ร้านอาหารและเครื่องดื่มแน่นตรงไหน เป็นร้านแบบไหน และเครือไหนอยู่แล้ว”, ชิป “หมุดสาขา”, คำอธิบาย “สาขาเครือ”, “ทุกเครือ”, help “ค้นต่อ”), import map เพิ่ม `chains.js` `outbound.js`, cache tag `20261030-r1` (41 รายการ) · `styles.css` บล็อก 0.7.0 (`.entry-branch`, `.entry-cue`, `.outbound`, `.more-list`, `.brand-head .metrics.compact`, `.map-aha-logo`) ไม่มี glyph ตกแต่ง · `package.json` / `design-intent.json` 0.7.0
- เอกสาร: AGENTS (หมวด 0.7.0 9 ข้อ), DATA_METHOD (§8.2, §12), PRODUCT_STATEMENT (0.7), README, handoff/{README, START_HERE, PRODUCT_BRIEF, IMPLEMENTATION_PLAN}.md, JSON ส่งต่อ (productVersion 0.7.0; `changesSince.release070` 9 ข้อ, `chainIndexContract`, `derivedTypeContract`, `outboundContract`, INV35, P17, AC45–AC50, N22, `data.snapshot.chainsTotal` 792, `outletsTyped` 15,751) ผ่าน ajv ทั้งสามไฟล์

### R13.3 Automated / harness (ก่อนเผยแพร่ · stub tiles · Chromium)

- `npm test` 92/92 (`tests/helpers.js` อนุมาน `chainGroups` แบบเดียวกับ `init()`; `tests/data.test.js` สาขามี group จากเครือ KFC → ฟาสต์ฟู้ด สาขาที่ได้ประเภท > 1,000; `tests/views.test.js` ส่วนแยกอยู่ในบรรทัดแหล่งข้อมูลครั้งเดียว ไม่มีคำ “สาขาในทะเบียน” ใน tile/ข้อค้นพบ/hint ป้ายราคา “100–300 บาท” แถวค้นต่อ; `tests/register.test.js` `buildChainIndex`/`chainsOf` provenance และจำนวน; `tests/release.test.js` 41 tags import map 2 โมดูลใหม่)
- harness `probe-one` 15 ฉาก (desktop 1440 × 900 + มือถือ 390 × 780) ไม่มี console error ทุกฉาก (`$S/qa7/probe-one.result.json`, ภาพ `$S/qa7/*.png`):
  - ค้น “tp tea”: scope 12 (สาขา 12 ร้าน 0) tile “12 ร้าน · — ร้าน/ตร.กม. · — รีวิว · 1 เครือร้าน” ข้อค้นพบ “ค้นหา “tp tea” 12 ร้าน · สาขาเครือ ทุกร้านยังไม่มีพิกัดในทะเบียน จึงยังไม่อยู่บนแผนที่ — ดูรายชื่อด้านล่าง” รายการ “TP TEA · Central World · สาขาเครือ · ชั้น 2 · ยังไม่มีพิกัด” … ชิป “TP TEA 12” สถานะ “0 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 12” รายชื่อจังหวัด 0 แถว (ไม่ใช่ของคำค้นก่อน) แถบมือถือ “12 ร้าน · “tp tea” ยังไม่มีพิกัดในทะเบียน จึงยังไม่อยู่บนแผนที่ · รายการ” (AC45)
  - “tp tea” แล้ว “kfc”: scope 1,629 (328 + 1,301) ข้อค้นพบ 3 พื้นที่ สถานะ “1,184 ร้านในจอ · บริบท 305 · ยังไม่มีพิกัด 140” หมุด 1,161 จังหวัด 77 แถว — รายชื่อจังหวัดเปลี่ยนตามคำค้น
  - หน้าเครือ `?brand=RBR-kfc`: ส่วนหัว “เครือร้าน · Central Restaurants Group · KFC” tile “1,274 ร้าน · 74 จังหวัด · 1,197 บนแผนที่ · ฟาสต์ฟู้ด ประเภท” “ยังไม่มีพิกัด 77 ร้าน” หลักฐานสาขา 368 ค้นต่อ 3 ลิงก์ (AI Mode สาขาและข่าว / แฟรนไชส์และคู่แข่ง / Google Maps) จังหวัด 74 แถว ซูม 4.68 (จัดกรอบทุกจุดทั่วประเทศ) หมุด 869 แสดงที่ซูมประเทศ ไม่มีข้อค้นพบซ้ำ title “KFC · ประเทศไทย · …” (AC46) · ชิป TP TEA จากคำค้น → หน้าเครือ tile “12 ร้าน · — จังหวัด · 0 บนแผนที่ · คาเฟ่และของหวาน (อนุมานจาก format)” แถบ “TP TEA · 12 ร้าน · ไม่ระบุจังหวัด · ยังไม่มีพิกัด 12” · `?chain=R2BR-AU-AFTER-YOU` เปิดเป็นตัวกรองเครือ After You 81 ร้าน (38 + 43) 9 จังหวัด 78 บนแผนที่ ซูม 4.97 · มือถือ `?brand=RBR-kfc` สถานะ “1,197 ร้านในจอ · ยังไม่มีพิกัด 77” หมุด 869 ซูม 4.43
  - `?province=CBI`: 1,279 ร้าน (สาขาล้วน) หมุด 980 ซูม 8.51 ข้อค้นพบ “ชลบุรี 1,279 ร้าน · สาขาเครือในชลบุรี ไม่มีแขวง/ตำบลในจังหวัดนี้ (ข้อมูลร้านครอบคลุม 7 จังหวัด)” สถานะ “980 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 299” ไม่มีคำ “สาขาในทะเบียน”
  - ทำเนียบ `?chains=1`: “เครือร้าน · ทั้งประเทศ 792 เครือ · 95,799 ร้าน · 85,708 บนแผนที่ · 311 บริษัท/บทบาท” หมุด 16,728 ไม่มีช่องค้นหาของตัวเอง (AC47) · `?group=cafe` 11,652 (2,597 + 9,055) สถานะ “ยังไม่มีพิกัด 2,846” (AC48) · ตัวกรองประเภท: ร้านอาหารทั่วไป 54,489 · อาหารไทย 4,650 · ฟาสต์ฟู้ด 5,705 · ญี่ปุ่น 2,724 · คาเฟ่และของหวาน 11,652 · จีนและเอเชีย 2,083 · ปิ้งย่าง บุฟเฟต์ ซีฟู้ด 2,046 · ตะวันตกและนานาชาติ 433 · อื่น ๆ 810 · ไม่ระบุประเภท 11,207 (= 95,799)
  - สาขา `?outlet=R2BO-ff43549020ce68425a4c4241`: หัว “คาเฟ่และของหวาน · สาขาเครือ · After You Public Company Limited” h2 After You บรรทัดรอง Terminal 21 Pattaya ค้นต่อ (AI Mode รีวิว เมนู เวลาเปิด / Street View viewpoint=12.950206,100.888678 / Google Maps) เครือ After You 43 สาขาเครือ ซูม 16.2 (AC49, AC50)
  - Land `?land=SC-001244` สยามพารากอน: tile “28 ร้านในอาคาร · 14 ร้านรอบ 100 ม. · 21 เครือ” รายการเครือก่อน (“After You · Siam Paragon · สาขาเครือ · กรุงเทพมหานคร”) ค้นต่อ 4 ลิงก์ (ร้านในสถานที่นี้ / พื้นที่เช่า / Street View / Maps) โลโก้ 5 ซูม 17.6 · พื้นที่ `?area=100703` ปทุมวัน 213 ร้าน 101.1 ร้าน/ตร.กม. 69,242 รีวิว 4.4 คะแนน ค้นต่อ (ร้านดังและราคาแถวนี้ / ทำเลและค่าเช่า / Street View / Maps) · ร้าน `?store=00223dffd170` ค้นต่อ 3 ลิงก์ ซูม 17.6 · ภาพรวม tile เดิม 422 / 122.0 / 228,692 / 68 สถานะ “2,870 ร้านในจอ · บริบท 68,729” ตัวกรองเครือ 793 ตัวเลือก (ทุกเครือ + 792)
- ยังไม่ตรวจบนเว็บจริง — §R13.4 บันทึกหลังเผยแพร่

### R13.4 Live 0.7.0 (`f272616`) ใน built-in browser ของ Claude desktop (แผงแสดงอยู่ · แผนที่จริง OpenFreeMap)

- GitHub Pages run 40923241383 success · `npm run verify:live` 410 ตรง 0 ไม่ตรง (408 เดิม + `chains.js` + `outbound.js`; `evidence/live-attestation.json` 2026-10-29T17:39Z) · cache tag `20261030-r1` บนเว็บจริง · ไม่มี console error ในทุกหน้าที่เดิน
- desktop 1440 × 900 ธีมมืด (ธีมที่โปรไฟล์ของเบราว์เซอร์เก็บไว้) `?search=tp tea`: scope 12 (สาขา 12 ร้าน 0) tile “12 ร้าน · — ร้าน/ตร.กม. · — รีวิว · 1 เครือร้าน” ข้อค้นพบ “ค้นหา “tp tea” 12 ร้าน · สาขาเครือ ทุกร้านยังไม่มีพิกัดในทะเบียน จึงยังไม่อยู่บนแผนที่ — ดูรายชื่อด้านล่าง” รายการ “TP TEA · Central World · สาขาเครือ · ชั้น 2 · ยังไม่มีพิกัด” … รายชื่อจังหวัด 0 แถว ชิป “TP TEA 12” สถานะ “0 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 12” คำอธิบาย “ไม่มีร้านในตัวกรองนี้ · 0 · ไม่มีข้อมูล” (แขวง/ตำบลทั้ง 7 จังหวัดเป็น measured zero ภายใต้ตัวกรอง — treatment เดิมของ EVID-05) ค้นต่อ “AI Mode · เครือร้านอาหารในไทย” `rel="noopener" target="_blank"` (AC45 ผ่าน) · กดชิป → `?search=tp+tea&brand=BEVBR-…` หน้าเครือ TP TEA (บริษัท มายชา จำกัด) tile “12 ร้าน · — จังหวัด · 0 บนแผนที่ · คาเฟ่และของหวาน (อนุมาน)” “ยังไม่มีพิกัด 12 ร้าน — อยู่ในตัวเลข ไม่อยู่บนแผนที่” หลักฐานสาขา 12 · not_attested_current_national_census ค้นต่อ 3 ลิงก์ (AI Mode “TP TEA มีกี่สาขาในไทย สาขาใหม่ล่าสุด ข่าวการขยายสาขา” / “TP TEA แฟรนไชส์ …” / Google Maps “TP TEA ประเทศไทย”) title “TP TEA · ประเทศไทย · …” ไม่มีโลโก้ (ชุดโลโก้ 28 ต.ค. ไม่มี TP TEA — รอ 0.7.1)
- desktop `?brand=RBR-kfc`: ส่วนหัวโลโก้ KFC · “เครือร้าน · Central Restaurants Group” tile “1,274 ร้าน · 74 จังหวัด · 1,197 บนแผนที่ · ฟาสต์ฟู้ด ประเภท” “ยังไม่มีพิกัด 77 ร้าน” จังหวัด 74 แถว (8 + ดูเพิ่ม) ซูม 4.68 กลาง 101.85, 10.76 (ทั้งประเทศ) หมุด 869 แสดงที่ซูมประเทศ ป้ายจังหวัดพร้อมจำนวน คำอธิบาย “จังหวัด · ร้าน 1–79 … 317–395” แถบ “KFC · 1,274 ร้าน · 74 จังหวัด · ยังไม่มีพิกัด 77” ไม่มีข้อค้นพบซ้ำ ไม่มี auto focus (`focusIds` 0) ตัวกรองเครือ 793 ตัวเลือก (AC46 ผ่าน)
- desktop `?chains=1`: “เครือร้าน · ทั้งประเทศ · 792 เครือ · 95,799 ร้าน · 85,708 บนแผนที่ · 311 บริษัท/บทบาท” หมุด 16,728 ช่องค้นหาในแผงมีเฉพาะ `#search` หลัก คำว่า “สาขาในทะเบียน” 0 ครั้ง บรรทัดแหล่งข้อมูลของทะเบียน “ชุดข้อมูล ทะเบียนร้านเครือ · แหล่ง … · ตรวจ 25–28 ต.ค. 2569 · ขอบเขต ประเทศไทย · สาขาเครือ = รายการในทะเบียนร้านเครือที่มีหลักฐาน ไม่ใช่จำนวนร้านที่เปิดอยู่จริง” (AC47 ผ่าน)
- desktop `?outlet=R2BO-ff43549020ce68425a4c4241`: หัว “คาเฟ่และของหวาน · สาขาเครือ · After You Public Company Limited” h2 “After You” บรรทัดรอง “Terminal 21 Pattaya” โลโก้ ค้นต่อ (AI Mode “After You Terminal 21 Pattaya ชลบุรี รีวิว เมนู ราคา เวลาเปิด-ปิด” / Street View viewpoint=12.950206,100.888678 / Google Maps) “ประเภท คาเฟ่และของหวาน · ตามร้านชื่อเดียวกัน 38 ร้านในชุดข้อมูล (อนุมาน)” ซูม 16.2 pitch 60 x-ray อาคาร Terminal 21 Pattaya หมุดมีโลโก้ (AC48, AC49 ผ่าน) · กด “Street View” → Google Maps เปิดภาพ Street View “Terminal21 Pattaya” ที่พิกัดนั้น (ภาพผู้ใช้ภายในศูนย์) — ลิงก์ใช้ได้จริง (AC50 ผ่าน; ใน pane ของแอปเปิดในแท็บเดิม เบราว์เซอร์ทั่วไปเปิดแท็บใหม่ตาม `target="_blank"`)
- desktop `?land=SC-001244` สยามพารากอน: tile “28 ร้านในอาคาร · 14 ร้านรอบ 100 ม. · 21 เครือ” รายการเครือก่อน (After You · Siam Paragon มีโลโก้; Amici / Ann Kua Gai ใช้รูปทรงประเภทแทน) ตาราง “ในอาคารเทียบรอบอาคาร” ค้นต่อ 4 ลิงก์ (“ร้านอาหารใน สยามพารากอน กรุงเทพมหานคร มีร้านอะไรบ้าง ชั้นไหน” / “สยามพารากอน พื้นที่เช่าร้านอาหาร …” / Street View / Maps) ซูม 17.6 pitch 75 อาคาร LOD2 7 ส่วน โลโก้บนหมุดสาขาในอาคาร (nara, Sushiro, McDonald's …) สถานะ “478 ร้านในจอ · โลโก้ 5/250 · บริบท 68,971”
- มือถือ 390 × 780 ธีมสว่าง `?search=tp tea`: แถบ y 545–626 “ประเทศไทย · 12 ร้าน · “tp tea” · ยังไม่มีพิกัดในทะเบียน จึงยังไม่อยู่บนแผนที่ · [รายการ]” คำอธิบาย y 634–700 ทับกัน 0 px สถานะ “0 ร้านในจอ · บริบท 0 · ยังไม่มีพิกัด 12” · `?brand=RBR-kfc`: แถบ y 542–626 มีโลโก้ “KFC · 1,274 ร้าน · 74 จังหวัด · ยังไม่มีพิกัด 77 · [รายการ]” คำอธิบาย 634–700 ทับ 0 ป้ายจังหวัดพร้อมจำนวน หมุด 869 ซูม 4.43
- ภาพหน้าจอ: `evidence/live-0.7.0/` ในชุดส่งต่อ (desktop มืด: tp tea, KFC, สาขา After You, Street View, Land สยามพารากอน; มือถือสว่าง: tp tea, KFC)
- ไม่พบสิ่งผิด; ข้อจำกัดที่เห็นบนเว็บจริง: เครือที่ไม่มีพิกัดเลย (625 เครือในทะเบียน 28 ต.ค.) ยังไม่มีอะไรให้วาด — แก้ที่ข้อมูลใน 0.7.1 (ทะเบียน 30 ต.ค. ที่เจ้าของเติมพิกัดและโลโก้ ได้รับไฟล์ 30 ต.ค. 00:43)

## R11. รุ่น 0.6.1 — แถบข้อค้นพบบนแผนที่ (มือถือ) สำหรับจังหวัดที่มีเฉพาะสาขา (28 ต.ค. 2569)

ที่มา: สิ่งที่พบใน R10.3 (มือถือ `?province=CBI` แถบข้อค้นพบว่าง)

### R11.1 สิ่งที่เปลี่ยน (Project evidence)

- `js/app.js#renderMapAha(insight, summary)`: ขอบเขตที่มีเฉพาะสาขาและมีตัวกรองจังหวัด → แถบบอก “N สาขาในทะเบียนร้านเครือ · ไม่มีแขวง/ตำบลและความหนาแน่น — ชุดข้อมูลร้านครอบคลุม 7 จังหวัด” พร้อมปุ่ม “ทะเบียน” (เปิดทะเบียนร้านเครือ) แทนการซ่อนแถบ · รุ่น 0.6.1 · cache tag `20261028-r12`

### R11.2 Automated / harness

- `npm test` 92/92 · harness `probe-strip`: มือถือ 390 × 780 `?province=CBI` แถบแสดง “ประเทศไทย › ชลบุรี 1,279 สาขาในทะเบียนร้านเครือ …” กด “ทะเบียน” เปิดมุมมองทะเบียน (sheet เปิด) · `?province=BKK` และทั้งประเทศยังเป็นข้อค้นพบความหนาแน่นเดิม · ไม่มี console error

### R11.3 Live 0.6.1 (`6f4baf1`) ใน built-in browser (แผงแสดงอยู่)

- GitHub Pages run 40729527225 success · `npm run verify:live` 408/408 · cache tag `20261028-r12` บนเว็บจริง
- มือถือ 390 × 780 ธีมสว่าง `?province=CBI`: แถบ “ประเทศไทย › ชลบุรี · 1,279 สาขาในทะเบียนร้านเครือ · ไม่มีแขวง/ตำบลและความหนาแน่น — ชุดข้อมูลร้านครอบคลุม 7 จังหวัด · [ทะเบียน]” แสดง (y 534–634) หมุด 980 จุด สถานะ “980 ร้านในจอ” — พบ: แถบสูงกว่าเดิมและคำอธิบายมีแถว “สาขาร้านเครือ” เพิ่ม แถบจึงทับแถวบนของคำอธิบาย (ระยะจากคำอธิบายเป็นค่าคงที่ 70 px) → 0.6.2

## R12. รุ่น 0.6.2 — แถบข้อค้นพบบนมือถือวางเหนือคำอธิบายตามความสูงจริง (28 ต.ค. 2569)

### R12.1 สิ่งที่เปลี่ยน (Project evidence)

- `js/app.js#trackAttribution`: วัดความสูงคำอธิบายแผนที่ (`#map-legend`) ด้วย ResizeObserver เป็น `--legend-height`; `styles.css` `.map-aha` bottom = แผงล่าง + attribution + `--legend-height` + 12 px (เดิม + 70 px คงที่) · รุ่น 0.6.2 · cache tag `20261028-r13`

### R12.2 Automated / harness

- `npm test` 92/92 · harness `probe-strip` (390 × 780): ชลบุรี แถบ y 472–572 คำอธิบาย y 580–700 (`--legend-height` 120px) ทับกัน 0 px · กรุงเทพฯ แถบ 504–585 คำอธิบาย 594–684 (91px) ทับ 0 · ทั้งประเทศ แถบ 514–595 คำอธิบาย 603–700 (97px) ทับ 0 · ไม่มี console error

### R12.3 Live 0.6.2 (`162d978`) ใน built-in browser (แผงแสดงอยู่)

- GitHub Pages run 40730234143 success · `npm run verify:live` 408/408 · cache tag `20261028-r13` บนเว็บจริง
- มือถือ 390 × 780 ธีมสว่าง `?province=CBI`: แถบ y 472–572 คำอธิบาย y 580–700 (`--legend-height` 120px) ทับกัน 0 px — ตรงกับ harness; แถบ “1,279 สาขาในทะเบียนร้านเครือ … [ทะเบียน]” และคำอธิบาย “จังหวัด · ร้านและสาขา … สาขาร้านเครือ” อ่านได้ครบ

## R10. รุ่น 0.6.0 — ประชากรเดียว (ร้านในชุดข้อมูล + สาขาในทะเบียน) · ทั้ง 77 จังหวัดบนมุมมองทั้งประเทศ (28 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ (พร้อมภาพหน้าจอมุมมองทั้งประเทศ): แสดงครบทุกจังหวัด และนับร้านของสองชีตรวมกัน

### R10.1 สิ่งที่เปลี่ยน (Project evidence)

- กติกานับ (Owner-stated): ร้าน = ร้านชีต 1 68,980 + สาขาในทะเบียนร้านเครือ 26,819 = 95,799; แถวที่ย้ายไปทะเบียน 1,234 แถวนับครั้งเดียวฝั่งทะเบียน (ทางเลือก 70,214 + 26,819 = 97,033 จะนับซ้ำ) — แทนกติกา 0.3.0 “ทะเบียนไม่บวกกับ snapshot” เฉพาะการนับและการแสดงผล บันทึกเป็นคำตัดสินเจ้าของใน `AGENTS.md`, `DATA_METHOD.md`, `PRODUCT_STATEMENT.md` §ข้อ 6 และ `handoff/product-brief.json#registerContract`, INV34
- `js/model.js#outletRows`: สาขาทุกรายการเป็นแถวของกลุ่ม “สาขาร้านเครือ” (`REGISTER_GROUP`, kind `outlet`, สัญลักษณ์หมุด, ราคา UNSPECIFIED, คะแนน/รีวิว null, `brandKeys`); `js/app.js#init` รวมแถวเป็น `state.data.rows`; ตัวกรองทุกตัวถึงสาขา (กลุ่ม จังหวัด เครือผ่าน `brandKey` ค้นหา); `scopeRestaurants`/`scopeOutlets` แยกชั้นสัญลักษณ์
- ตัวเลขทุกที่นับรวม: tile ภาพรวม + บรรทัด “ร้าน = N ร้านในชุดข้อมูล (7 จังหวัด) + M สาขาในทะเบียนร้านเครือ (ทั่วประเทศ)”, รายชื่อจังหวัด 77 + “ไม่ทราบจังหวัด 3,241”, ความหนาแน่นแขวง/ตำบล (สาขาที่จุดตกในกรอบ), แผงพื้นที่/เขต/อาคาร (บรรทัดส่วนแยก; ราคาแยก “สาขาในทะเบียน N ไม่มีข้อมูลราคา”), แผง Land (tile ร้านในอาคาร = ร้าน + สาขา, ตารางประเภทในอาคารรวมสาขา, สาขาตามตัวกรองเหมือนร้าน), รายการ Land ในภาพรวม (เรียงตามร้าน + สาขา, สาขาตามตัวกรอง), กราฟ (บรรทัดขอบเขตบอกส่วนแยก), ตาราง (สาขา = “สาขาในทะเบียน”, ราคา/คะแนน —, จังหวัดจากทะเบียนเมื่อไม่มีแขวง/ตำบล), สถานะ “ร้านในจอ” นับหมุดสาขาด้วย
- ค่าที่ไม่มีไม่เป็น 0: tile รีวิว/คะแนนแสดง — เมื่อไม่มีแถวใดมีค่า (`summary.reviewed`, `p.reviewed`); สาขาที่ไม่มีพิกัด (10,091) อยู่ในยอดรวมและรายชื่อจังหวัด ไม่อยู่ในความหนาแน่น; ฐานเทียบ = แถวที่มีกรอบ ÷ ตร.กม. ของกรอบที่มีข้อมูล (`js/area-insight.js#framedRows`)
- ทั้ง 77 จังหวัด: `data/provinces.geojson` 77 กรอบ (7 จังหวัดเดิมจากกรอบแขวง/ตำบล ไม่เปลี่ยน + 70 จังหวัดจากรูป PROVINCE ของ production ลดทอน 300 ม. — `scripts/build-provinces.py`; ใบรับ 70 ใบใน `data/boundary-receipts.json#provinceReceipts` สถานะ 200 ทุกใบ sha256 ตรง) · ป้ายและคำอธิบาย “จังหวัด · ร้านและสาขา” 5 ระดับ (1–10,199 … 40,800–50,999; น้อยสุด แม่ฮ่องสอน 18) · ชิปตัวกรองใช้ชื่อไทยทั้ง 77 จังหวัด
- จังหวัดนอกชุดข้อมูลร้าน (เช่น `?province=CBI`): ข้อค้นพบ “1,279 สาขาในทะเบียนร้านเครือในชลบุรี” + ประโยคความครอบคลุม (ไม่ใช่ “0% … 0 พื้นที่”), tile — สำหรับความหนาแน่นและรีวิว, หมุดสาขา 980 จุดทุกระดับซูม (`registerSelection().scoped`), กล้องจับกรอบจังหวัด (`fitMap` → `provinceBounds`), คำอธิบาย “ชลบุรี · สาขาในทะเบียน”, รายชื่อเครือตามจังหวัด, ไม่มีรายการ Land (host ทุกแห่งอยู่ใน 7 จังหวัด — เดิมแสดงทั้ง 1,036 แห่ง), ชิปทะเบียนทั้งประเทศถูกตัดเมื่อกรองจังหวัด (ซ้ำกับรายการเครือด้านบน)
- ข้อค้นพบแรกบนประชากร: สุริยวงศ์ · สีลม · วังใหม่ 422 / 3.459 ตร.กม. = 122.0 ร้าน/ตร.กม. ฐานเทียบ 9.37 (76,610 แถวที่มีกรอบ ÷ 8,171.8 ตร.กม., 475 กรอบ) รีวิวมากที่สุด คลองตันเหนือ 214,826 — เดิม 0.5 บนร้านอย่างเดียว 99.66 / 18.01 (308 กรอบ)
- เอกสาร: README, PRODUCT_STATEMENT (0.6), DATA_METHOD, docs/AREA_METHOD, AGENTS (หมวด 0.6.0 + คำตัดสินเจ้าของ), handoff/{README, START_HERE, PRODUCT_BRIEF, IMPLEMENTATION_PLAN}.md, JSON ส่งต่อ (productVersion 0.6.0; P16, AC42–AC44, N21, INV34, registerContract/coverageContract/metricContract/firstAha/provinceContract/landJoinContract/rowScopes/data/changesSince.release060) ผ่าน ajv ทั้งสามไฟล์ · รุ่น 0.6.0 · cache tag `20261028-r11`

### R10.2 Automated / harness (ก่อนเผยแพร่)

- `npm test` 92/92 (fixture ใหม่ใน tests/data, insight, views, register; helpers สร้างประชากรแบบเดียวกับ `init()`)
- harness ประชากรเดียว (`probe-pop`, stub tiles): ภาพรวม scope 95,799 (68,980 + 26,819) tile “422 ร้าน ในโฟกัส · 122.0 ร้าน/ตร.กม. · 228,692 รีวิว · 68 เครือร้าน” สถานะ “2,870 ร้านในจอ · บริบท 68,729” รายชื่อจังหวัด 78 แถว (77 + ไม่ทราบจังหวัด) ป้ายจังหวัด 77 · `?areas=all` tile 95,799 / 9.4 / 5,922,059 / 792 คำอธิบาย “จังหวัด · ร้านและสาขา 1–10,199 … 40,800–50,999” สถานะบอก “หมุดสาขาแสดงจากซูมระดับเมือง” · `?province=CBI` 1,279 สาขา tile “1,279 ร้าน · — · — · 114 เครือร้าน” สถานะ “980 ร้านในจอ” ซูม 8.46 (กรอบจังหวัด) ไม่มีรายการ Land · `?group=register` 26,819 (ข้อค้นพบ 57.1 ร้าน/ตร.กม. ปทุมวัน · วังใหม่ · สีลม; tile รีวิว —) · `?brand=RBR-kfc` 1,274 (328 + 946) · `?area=100703` ปทุมวัน 213 ร้าน (75 ร้าน + 138 สาขา) 101.1 ร้าน/ตร.กม. · `?search=starbucks` 590 (5 + 585) · `?outlet=R2BO-ff43549020ce68425a4c4241` (After You Terminal 21 Pattaya) เปิดได้ทั้ง desktop และ 390 × 780 · ไม่มี console error ทุกฉาก
- harness โฟกัสอาคาร (`probe-focus`) ไม่เปลี่ยนจาก R9.2: Land สยามพารากอน desktop 17.6 / มือถือ 16.70, สาขา Ootoya 17.59, x-ray ทุกฉาก · แผง Land สยามพารากอน: tile 28 ร้านในอาคาร (9 ร้าน · 19 สาขา · 18 เครือ) ตารางประเภท “สาขาร้านเครือ 19 | 10”

### R10.3 Live 0.6.0 (`8abfa54`) ใน built-in browser ของ Claude desktop (แผงแสดงอยู่ · แผนที่จริง OpenFreeMap)

- GitHub Pages run 40727999414 success · `npm run verify:live` 408 ตรง 0 ไม่ตรง (`evidence/live-attestation.json`) · cache tag `20261028-r11` บนเว็บจริง
- desktop 1440 × 900 ธีมสว่าง `?areas=all`: กรอบจังหวัด 77 (`querySourceFeatures('provinces')` 77 id) ป้ายจังหวัด 77 ตัว (DOM; ที่เห็นบนจอลดตามการชนกัน) tile “95,799 ร้าน · 9.4 ร้าน/ตร.กม. · 5,922,059 รีวิว · 792 เครือร้าน” บรรทัด “ร้าน = 68,980 ร้านในชุดข้อมูล (7 จังหวัด) + 26,819 สาขาในทะเบียนร้านเครือ (ทั่วประเทศ) · 1,234 แถวที่ย้ายไปทะเบียนนับฝั่งทะเบียน” รายชื่อจังหวัด 78 แถว (ท้ายสุด แม่ฮ่องสอน 18 “สาขาในทะเบียนเท่านั้น” และ “ไม่ทราบจังหวัด 3,241 สาขา”) คำอธิบาย “จังหวัด · ร้านและสาขา 1–10,199 … 40,800–50,999” สถานะ “68,980 ร้านในจอ · บริบท 0 · หมุดสาขาแสดงจากซูมระดับเมือง” ไม่มี console error
- กดแถว ชลบุรี ในรายชื่อ → `?province=CBI` กล้องจับกรอบจังหวัด (ซูม 8.46) กรอบที่เลือกเน้น หมุดสาขา 980 จุดทุกระดับซูม (ตรวจที่ 8.46 · 13.2 · 16.5: สถานะ “980 / 165 / 23 ร้านในจอ”) ข้อค้นพบ “1,279 สาขาในทะเบียนร้านเครือในชลบุรี” tile “1,279 ร้าน · — · — · 114 เครือร้าน” ชิปตัวกรอง “ชลบุรี” คำอธิบายที่ซูมเมือง “ชลบุรี · สาขาในทะเบียน …” · กดหมุดที่ Terminal 21 Pattaya เปิดสาขา (สเวนเซ่นส์ เทอมินอล 21 พัทยา — หมุดสองสาขาซ้อนจุดเดียวกัน) กล้อง model (ไม่มีอาคาร Land นอกความครอบคลุม จึงไม่เข้า eye/x-ray ตามสัญญา)
- `?land=SC-001244` (สยามพารากอน): eye 17.6 pitch 75 x-ray + ตึกบัง 5 หลังจาง tile “28 ร้านในอาคาร · 14 ร้านรอบ 100 ม.” บรรทัด “9 ร้าน · 19 สาขาในทะเบียน · 18 เครือ” ตารางประเภท “สาขาร้านเครือ 19 | 10”
- มือถือ 390 × 780 ธีมมืด: `?areas=all` ทั้งประเทศ 77 กรอบ/ป้าย แถบข้อค้นพบ “122.0 ร้าน/ตร.กม. ใน 3 พื้นที่ที่แน่นที่สุด สุริยวงศ์ · สีลม · วังใหม่” “รายการ 95,799” · `?province=CBI` กรอบจังหวัดพอดีจอ (ซูม 7.62) หมุด 980 จุด คำอธิบาย “สาขาร้านเครือ” “รายการ 1,279” — แถบข้อค้นพบบนแผนที่ว่าง (ไม่มีพื้นที่จัดอันดับ) ผู้ใช้ต้องเปิดแผงจึงเห็น “1,279 สาขา” → แก้ใน 0.6.1 · `?outlet=R2BO-ff43549020ce68425a4c4241` (After You Terminal 21 Pattaya) ซูม 16.2 คำอธิบายหมุดอยู่เหนือขอบแผง (y 382 < 390) `--sheet-height` 390px

## R8. รุ่น 0.5.0 — เดินหน้าเว็บจริงของ 0.4.1 ด้วย built-in browser · อาคารที่ดูอยู่ไม่ถูกบังและใช้ 2-point perspective เสมอ · รายการเดียวในอาคาร Land · แก้ตำแหน่งคำอธิบายหมุดบนมือถือ (28 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ หลังส่วนขยาย Chrome หลุดการเชื่อมต่อก่อนเดินตรวจ 0.4.1 (R7.2); คำขอในคืนเดียวกัน: อาคารอื่นไม่บังอาคารที่กำลังดู อาคารที่เลือกแสดงด้วยมุมมอง 2-point perspective เสมอ และร้านของสองชีตในอาคารแสดงรวมกัน

### R8.1 Live 0.4.1 (`477d36b`) ใน built-in browser ของ Claude desktop — แผนที่จริง OpenFreeMap · viewport จำลอง 1440 × 900 (ย่อลงพอดีกรอบ 800 × 500), 800 × 500 และ 390 × 780 · ธีมสว่างและมืด

- ร้าน `?store=00223dffd170` (ร้านตอง ต. อาหารตามสั่ง — จุดต้นทางห่างขอบ 6.7 ม.): แผงบอก “อาคาร ชาลีน่า ปริ๊นเซส (โรงแรม) จุดต้นทางห่างขอบอาคาร 6.7 ม. (ไม่เกิน 10 ม. นับเป็นในอาคาร หมุดแสดงในอาคาร) · ทะเบียน Land จับคู่ 28 ต.ค. 2569” · พิกัดบนแผง 13.764229, 100.623779 (ต้นทาง; ตำแหน่งแสดงผลในข้อมูล 13.7642199, 100.6237041) · “ไม่ได้ยืนยัน” 0 ครั้ง “จุดอยู่ในขอบอาคาร” 0 ครั้ง · state.rowsSnapped 595 · cache tag `20261028-r8`
- อาคาร Land `?land=HT-58ac70dd-b183-4731-9f61-3c3b28bf8c02` (ชาลีน่า ปริ๊นเซส): 1 ร้านในอาคาร · 0 สาขา · 5 ร้านรอบ 100 ม. · “อาคาร OpenStreetMap · สูง 5 ม. ตามแหล่ง” · ตาราง “ร้านในอาคารของ ชาลีน่า ปริ๊นเซส” พิมพ์พิกัดต้นทาง 13.76423, 100.62378 (ไม่ใช่ตำแหน่งแสดงผล) · ตึก Land สีข้อมูล 1 หลัง (osm 31242270, `fpBy point_in_osm`) · มวลอาคารรอบ 86 รูป ไม่มีรูปใดใช้จุดมุมร่วมกับขอบตึก (คู่แฝด OSM ซ่อน) · สัญลักษณ์ร้านอยู่ในตึก
- แขวงปทุมวัน `?area=100703`: รายการอาคาร Land 11 อาคาร บรรทัดแหล่งข้อมูลมี “เฉพาะ host ที่มีรูปอาคาร OpenStreetMap ที่จุด” 1 ครั้ง · “คนละหน่วย” 1 ครั้ง (ส่วนทะเบียน) · “ไม่ได้ยืนยัน” 0 ครั้ง · แผนที่ซูม 15.2 pitch 60: มวลอาคาร 848 รูป อาคารของสถานที่ 38 สัญลักษณ์ร้าน 79 หมุดสาขา 340 · สถานะ “79 ร้านในจอ · บริบท 70,135” · attribution อ่านได้เหนือถาดกราฟ
- สยามพารากอน `?land=SC-001244`: 10 ร้าน · 19 สาขา · 4 รอบ 100 ม. · “อาคาร OpenStreetMap · 7 ส่วนอาคาร (LOD2) · สูง 3.5–38 ม. ตามแหล่ง” · host features 10 (lod 2) · มวลอาคารรอบ 150 รูป ไม่มีรูปใดใช้จุดมุม ≥ 3 จุดร่วมกับขอบ OSM (29 จุด) · โลโก้ 10/10 โหลด · สถานะ “10 ร้านในจอ · โลโก้ 6/250 · บริบท 70,204” · ปุ่ม “ร้านที่ชื่ออ้างถึง Siam Paragon” → หน้าสถานที่: “ไม่ได้ยืนยัน” 1 ครั้ง · “จุดของร้านเหล่านี้ตกในอาคาร 1 หลังเดียวกับร้านของสถานที่นี้ 7 ร้าน”
- สาขา `?outlet=BEVOUT-03c46648b458b6431d270d45` (Ootoya True Digital Park — จุดต้นทางห่างขอบ 2.4 ม.): “อาคาร ทรู ดิจิทัล พาร์ค (สถานที่ค้าปลีก) · True Digital Park (อาคารสำนักงาน) จุดต้นทางห่างขอบอาคาร 2.4 ม. (ไม่เกิน 10 ม. นับเป็นในอาคาร หมุดแสดงในอาคาร)” · พิกัดต้นทาง 13.685380, 100.611159 · ตึก Land สีข้อมูล 1 หลัง หมุดโลโก้อยู่ในตึก (hit test ที่หมุด = ตึก Land) โลโก้ Ootoya โหลด · ตึกสำนักงานข้างกันเป็นมวลบริบทสีเทา
- console error 0 ทุกหน้า · `?store` / `?land` / `?outlet` / `?area` เปิดจากลิงก์โดยตรงรอข้อมูลเสริมราว 10–20 วินาที (CDN ช้าคืนนี้ เหมือน R6.3)
- **พบ** (มือถือ 390 × 780 ธีมมืด `?land=SC-001244` เปิดจากลิงก์): `--sheet-height` = 0px → คำอธิบายหมุด “สาขาร้านเครือ” อยู่ใต้แผงครึ่งจอ (คำอธิบาย y 735–772 ใต้ขอบแผง 390) — สิ่งที่ R7.1 บอกว่าแก้แล้วไม่ทำงานบนเว็บจริงเมื่อโหลดช้า (harness ผ่านเพราะโหลดเร็ว; ตัวจับเวลา 260 ms วัดก่อนแผงเลื่อนขึ้น) · ขยายแล้วย่อ: ค่าค้าง 718px → คำอธิบายลอยขึ้นบนสุด (y 17–54) ซ่อนใต้แถบชิป · ขณะขยาย: คำอธิบายยัง display grid (กฎ `.has-sheet-expanded` 2 คลาสแพ้กฎ `.is-detail-zoom.has-register-dots` 3 คลาส) จึงโผล่ในแถบแผนที่เหนือแผง → แก้ใน 0.5.0 (R8.2)
- ข้อสังเกต (ไม่ใช่ความผิดของผลิตภัณฑ์): ขณะแผง Browser ของ Claude desktop ซ่อนอยู่ หน้าเว็บเป็น background page — requestAnimationFrame ไม่ทำงาน แผนที่จึงไม่โหลด/ไม่วาดต่อ (`map.getStyle()` ว่าง, ไม่มี tile) จนกว่าจะเปิดแผงให้เห็น (ยืนยันด้วย probe: rAF ไม่ยิงใน 2 วินาที → เปิดแผงแล้วยิงทันที) — ต้องให้แผงแสดงอยู่ตลอดการตรวจ · ที่ 800 × 500 (desktop แคบ นอกขนาด AC23) legend ทับ attribution

### R8.2 สิ่งที่เปลี่ยน (Project evidence)

- อาคารที่ดูอยู่ไม่ถูกบัง + กล้อง 2-point perspective เสมอ (`js/app.js#buildingFocus`, `#focusBuildingFeatures`, `#focusTargets`): นิยามเดียวสำหรับ “อาคารที่เลือก/โฟกัส” — อาคาร Land (หน้า Land), อาคารของสถานที่ที่มีรูปอาคาร (หน้าสถานที่ หรือร้านของสถานที่นั้น), อาคาร Land ที่จุดของสาขาหรือร้านที่เปิดอยู่ตก (ร้านได้อาคาร Land สีข้อมูลเหมือนสาขาแล้ว — `storeLand`), อาคารที่กด (host ทางการ หรือตึก OSM จากขอบเดิมของ massing พร้อมความสูงจาก tile) และตึก OSM ของสถานที่ที่จับจากชื่อเมื่อ join พบแล้ว — ป้อนให้ (1) preset กล้อง `eye` (pitch 75 · fov 24; ปุ่มมุมสถาปนิกกดอยู่และใช้ได้; `?cam=model` ปิดได้) ทั้ง desktop และมือถือ (เดิมมือถือและร้าน/สาขา/อาคารที่กดใช้ model/plan) (2) venue x-ray วาดทับทุกอย่าง (3) ฉาก `eye` ของ massing ที่ทำให้ตึกระดับโฟกัสซึ่งบังเป้าหมายจางลง (ตามแนว Luxury Brands 0.5 / Shopping Center) · กรอบกล้อง (`#frameVenue`): desktop จัดรอยอาคารและหลังคาในกรอบ; มือถือจัดกลางเหนือแผงครึ่งจอด้วย `easeTo` + offset ที่ซูมตามขนาดอาคาร (ตึก 90 ม. ≈ 17.6, ห้าง 300 ม. ≈ 15.9) เพราะการจัดหลังคาทั้งหมดที่ pitch 75 ในพื้นที่ที่เหลือทำให้ตึกเล็กเป็นเส้น · หน้าอาคารที่กด: กล้องย้ายไปจัดกรอบอาคารนั้น (brief 0.2 “กล้องอยู่ที่เดิม” ถูกคำสั่ง 22:03 แทน) · กดตึก x-ray ของร้าน/สาขาที่เปิดอยู่ → เปิด host ใน Land; หมุดและจุดสาขาบนตึกยังกดได้ก่อนเสมอ · สถานที่ที่จับจากชื่อ: จัดกรอบตึก OSM ที่ join พบครั้งเดียวต่อสถานที่ (`applyJoin`)
- แผงอาคาร Land (`js/register-panel.js#inBuildingRows`): รายการเดียว “ร้านและสาขาในอาคาร” — ร้านในชุดข้อมูล (ชีต 1) กับสาขาในทะเบียน (ชีต 2) เรียงรวมกัน ก–ฮ A–Z แต่ละรายการบอกหน่วย (ร้าน · ประเภท · คะแนน / สาขาในทะเบียน · เครือ · ชั้น · หลักฐาน) แถวที่ย้ายไปทะเบียนและมีสาขาที่ตรงกันแสดงครั้งเดียว ชิปเครือคงอยู่เหนือรายการ หัวข้อ “N ร้าน · M สาขา · K เครือ” นับแยกหน่วย ไม่บวก (เทสต์ใหม่ใน `tests/register.test.js`)
- `js/app.js`: `measureSheet()` แยกจาก `syncSheetState()` — วัดขอบพักของแผงเมื่อเปิด/ขยาย, หลังแผงเลื่อนเสร็จ (`transitionend`), เมื่อขนาดแผงเปลี่ยน (`ResizeObserver` — ขยาย ย่อ วาดใหม่) และเมื่อ resize; ค่า 0 (แผงยังอยู่นอกจอ) ไม่เขียน จึงตกไปใช้ขอบ 50dvh ของ CSS แทนที่จะอยู่ใต้แผง; ปิดแผงแล้วลบตัวแปร
- `styles.css`: กฎซ่อนคำอธิบายเมื่อขยายแผง (`.has-sheet-expanded`) เพิ่ม selector 4 คลาสให้ชนะกฎคำอธิบายหมุดที่ detail zoom
- รุ่น 0.5.0 · cache tag `20261028-r9` · P15, AC40–AC41, AC39 ขยายความ, INV33, สัญญากล้อง/x-ray/massing/landJoin ใน product-brief.json · handoff JSON ผ่าน ajv (schema 1.5.0)

### R8.3 Automated / harness

- `npm test` 91/91 (ปรับเทสต์รายการเดียวในอาคาร Land)
- harness โฟกัสอาคาร (`evidence/harness-0.5.0/probe-focus.mjs`, tile stub จึงไม่มีมวลอาคารจริง): สาขา Ootoya True Digital Park · ร้านตอง ต. (อาคาร Land ของร้าน) · Land สยามพารากอน · สถานที่ Siam Paragon · ร้านอีกร้านที่จุดตกในอาคาร Land — desktop 1440 × 900 ทุกหน้า pitch 75 fov 24 preset `eye` ปุ่มมุมสถาปนิกกดอยู่ อาคาร Land/สถานที่ถูกวาด (1 หรือ 8 features) ชั้น `venue-xray` ติดตั้ง console error 0 · มือถือ 390 × 780: Land สยามพารากอน ซูม 15.69 และสาขา Ootoya ซูม 16.8 รอยอาคารอยู่ที่ y 166–186 ของแผนที่ เหนือขอบแผง (y 350 ในพิกัดแผนที่) · แผง Land มี “ร้านและสาขาในอาคาร 10 ร้าน · 19 สาขา · 18 เครือ” ไม่มีหัวข้อ “สาขาร้านเครือในอาคาร” แยกอีก
- harness มือถือ 390 × 780 (Playwright Chromium, tile stub) ด้วย CPU throttling 8× เพื่อจำลองลิงก์ลึกบนมือถือช้า (`evidence/harness-0.5.0/probe-sheet2.mjs`): **ก่อนแก้** — เปิด `?land=SC-001244` ได้ `--sheet-height` 0px (คำอธิบาย y 772 ใต้ขอบแผง 390), ขยายแล้วคำอธิบายยัง display grid ที่ y 17–54 · **หลังแก้** — 390px (คำอธิบาย y 382 เหนือขอบแผง 390), ขยาย → display none, ย่อ → 390px, ปิดแผง → ลบตัวแปร (คำอธิบายกลับที่เดิม y 700) · ไม่ throttle ผลเหมือนกัน · throttling 20× คลิกปุ่มไม่ทันใน 30 วินาที (ข้อจำกัดของ harness)

### R8.4 Live 0.5.0 (`c20ff5d`) ใน built-in browser (แผงแสดงอยู่ — ขณะแผงซ่อน หน้าเว็บไม่ได้ render เพราะ requestAnimationFrame หยุด แผนที่จึงดูเหมือนค้าง; ไม่ใช่ความผิดของผลิตภัณฑ์ และข้อสังเกตเรื่อง “สไตล์โหลดซ้ำ” ใน R8.1 คือเรื่องเดียวกัน)

- GitHub Pages run 40715307214 success · `npm run verify:live` 408/408 ครั้งแรก · cache tag `20261028-r9` บนเว็บจริง
- desktop 1440 × 900 ธีมสว่าง: สาขา Ootoya True Digital Park — กล้อง eye (pitch 75 · fov 24 · ซูม 17.6) ปุ่มมุมสถาปนิกกดอยู่ ตึก Land วาดทับด้วย x-ray (120 จุดยอด; hit test ที่หมุด = ตึก) ตึกระดับโฟกัสที่บัง 2 หลังจางลง · ร้านตอง ต. — โรงแรมชาลีน่าเป็นอาคาร Land ของร้าน (สีข้อมูล x-ray 30 จุดยอด ตึกบัง 2 หลัง) กล้อง eye · Land สยามพารากอน — eye, x-ray 795 จุดยอด (LOD2), ตึกบัง 5 หลัง (11 features ในชั้น occluder) โลโก้ 10/10, รายการเดียว “ร้านและสาขาในอาคาร 10 ร้าน · 19 สาขา · 18 เครือ” ปุ่มร้าน 10 ปุ่มสาขา 19 ไม่มีหัวข้อ “สาขาร้านเครือในอาคาร” แยก · กดตึก OSM ในแขวงปทุมวัน (12 ม. 2 ร้าน) → หน้าอาคาร: กล้อง eye ซูม 17.6, ตึกสีข้อมูล, x-ray 48 จุดยอด, ตึกบัง 4 หลังจางลง, คำอธิบาย “อาคารที่เปิดอยู่” · console error 0
- มือถือ 390 × 780 ธีมมืด `?land=SC-001244` เปิดจากลิงก์: `--sheet-height` 390px ตั้งแต่โหลด (คำอธิบาย “สาขาร้านเครือ” y 345–382 เหนือขอบแผง 390 — บั๊ก R8.1 หาย) กล้อง eye ซูม 15.69 รอยอาคาร y 229–250 เหนือแผง x-ray/occluders ทำงาน — แต่ตึกเล็กเกินไปบนจอแคบ (ซูมตามขนาดอาคาร ไม่ใช่ fit) → ตามคำขอของเจ้าของ → 0.5.1
- พบเล็กน้อย → 0.5.1: ร้านที่มีอาคาร Land ป้ายคำอธิบายยังเขียน “อาคารของสถานที่” (ควรเป็น “อาคารในทะเบียน Land”) · รายการเดียวในอาคารใช้ชื่อสาขา (“สยาม พารากอน”) เป็นชื่อหลัก ควรเป็นชื่อเครือและมีชื่อสาขาต่อท้าย

## R9. รุ่น 0.5.1 — zoom to fit อาคารบนมือถือ · ป้ายและชื่อในรายการ (28 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ และสิ่งที่พบใน R8.4

### R9.1 สิ่งที่เปลี่ยน (Project evidence)

- มือถือ: อาคารที่โฟกัสจัดให้พอดีแถบแผนที่ที่เห็น (ระหว่างแถบชิปกับแผงครึ่งจอ) ทั้งรอยอาคารและหลังคา (`js/camera.js#fitPitched` รับ `shift` เป็น padding ของแถบ: เป็น padding ของกล้องและกรอบทดสอบจุดยอดพร้อมกัน; `js/app.js#frameVenue`) — เดิมใช้ซูมตามขนาดอาคาร (ตึกเล็ก) และการ fit แบบเดิมล้มเหลวเพราะจุดกลางแผนที่อยู่ใต้แผง · desktop fit อยู่แล้ว · พื้นที่ (แขวง/ตำบล เขต/อำเภอ) fit อยู่แล้วทั้งสองจอ (`fitFeature` + `cameraPadding` คิดความสูงแผง)
- คำอธิบาย “อาคารในทะเบียน Land” สำหรับร้านที่มีอาคาร Land · รายการเดียวในอาคาร: สาขาใช้ชื่อเครือเป็นชื่อหลัก ชื่อสาขาต่อท้าย (`inBuildingRows`)
- รุ่น 0.5.1 · cache tag `20261028-r10`

### R9.2 Automated / harness

- `npm test` 91/91 · harness โฟกัสอาคาร: มือถือ 390 × 780 Land สยามพารากอน ซูม 16.70 (เดิม 15.69) รอยอาคาร y 172–277 ของแผนที่ (ขอบแผง y 350) · สาขา Ootoya ซูม 17.59 · desktop ไม่เปลี่ยน (17.6) · harness คำอธิบายหมุด throttling 8× ผ่านเหมือนเดิม

### R9.3 Live 0.5.1 (`b41e9a1`) ใน built-in browser (แผงแสดงอยู่)

- GitHub Pages run 40718514903 success · `npm run verify:live` 408/408 · cache tag `20261028-r10` บนเว็บจริง
- มือถือ 390 × 780 `?land=SC-001244` (สยามพารากอน): อาคารจัดพอดีแถบแผนที่ระหว่างแถบชิปกับแผงครึ่งจอ ซูม 16.62 (harness 16.70; เว็บจริงมีมวลอาคารจริงจึงต่างเล็กน้อย) คำอธิบายหมุดอยู่เหนือขอบแผง

## R7. รุ่น 0.4.1 — แก้ตามผู้ตรวจอิสระรอบ 0.4.0 (28 ต.ค. 2569)

ที่มา: ผู้ตรวจอิสระให้คะแนน 0.4.0 = 85.4% (0.3.2 = 84.4%; G1 87.5 · G2 75.0 · G3 93.8) และยกประเด็นใหม่ 7 ข้อ (`evidence/who-score/score-independent-040.json`)

### R7.1 สิ่งที่เปลี่ยน (Project evidence)

- จุดที่รวบเข้าอาคาร (ห่างขอบ ≤ 10 ม.) ไม่พูดว่า “จุดอยู่ในขอบอาคาร” อีก: แผงร้าน/สาขาบอก “จุดต้นทางห่างขอบอาคาร N ม. (ไม่เกิน 10 ม. นับเป็นในอาคาร หมุดแสดงในอาคาร)” (`js/register-panel.js#renderStoreLand` ใช้ `rel.d`; เทสต์ใหม่ใน `tests/register.test.js`)
- ความครอบคลุมของอาคาร Land บอกบนหน้าจอ: บรรทัดแหล่งข้อมูลของรายการอาคาร Land ระบุ “เฉพาะ host ที่มีรูปอาคาร OpenStreetMap ที่จุด”; ตัด “คนละหน่วย” ซ้ำในรายการ Land (ส่วนทะเบียนบอกอยู่แล้ว)
- ตารางร้านพิมพ์พิกัดต้นทางเหมือนแผงร้าน (`js/app.js` ตาราง) · caveat “ไม่ได้ยืนยัน…” เหลือครั้งเดียวต่อหน้าในหน้าสถานที่/ร้าน (`js/panel.js`; `tests/views.test.js` นับ 1)
- มือถือ: คำอธิบายหมุดสาขาอยู่เหนือแผงครึ่งจอ (`.map-panel.has-sheet` + `--sheet-height` วัดหลังแผงเลื่อนเสร็จ; ซ่อนเมื่อขยายเต็ม) — ตรวจใน harness: legend bottom 414 px เหนือขอบแผง 422 px
- ยังไม่แก้ (บันทึกเป็น backlog): ความครอบคลุมที่ลดลง 30% จากกติกา OSM อย่างเดียว (N20 งานวิจัย) · ปุ่ม “ร้านเครือ” บนมือถือยังต้องเลื่อนแถบชิป (N19) · ลิงก์ API ของแหล่ง (N11 เดิม) · ป้ายราคา (N18)

### R7.2 Automated / harness / live

- `npm test` 91/91 · cache tag `20261028-r8` · harness 4 สถานการณ์ (มือถือ Land/สาขา, ร้าน, ภาพรวม) ไม่มี console error
- Live (`05e2715`): GitHub Pages run 40704739056 success · `npm run verify:live` 408/408 (ครั้งแรก 1 HTTP 503 ชั่วคราวที่ `assets/venue-logos/jj-mall.png` รันซ้ำผ่าน) · ส่วนขยาย Chrome หลุดการเชื่อมต่อหลัง push จึงเดินหน้าเว็บจริงของ 0.4.1 ใน built-in browser ภายหลัง (R8.1) — ข้อความแผงและตารางตรงตาม R7.1 ทุกข้อ แต่ตำแหน่งคำอธิบายหมุดบนมือถือที่ harness บอกว่าผ่านไม่ทำงานบนลิงก์ลึกที่โหลดช้า → แก้ใน 0.5.0

## R6. รุ่น 0.4.0 — อาคาร Land เป็น OpenStreetMap อย่างเดียว · จุดริมตึกรวบเข้าอาคาร · บรรทัดแหล่งข้อมูลเดียว · layout กระชับ (28 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ

### R6.1 สิ่งที่เปลี่ยน (Project evidence — `dfed722`)

- อาคาร Land = รูปอาคาร OpenStreetMap จาก tile OpenFreeMap z14 หลังเดียวกับที่แผนที่วาด (938 tiles ดึงในเบราว์เซอร์ของเจ้าของ ส่งเป็นไฟล์ `osm-buildings-20261028.json.gz` 712,424 ไบต์ SHA-256 `43f9f704…e2ae7` เพราะเครื่อง build และ shell เข้าถึง tiles.openfreemap.org ไม่ได้) · `scripts/build-land.py --osm` เขียนใหม่: ไม่ใช้ footprint V4; รูปทรงของทะเบียนใช้เลือกหลัง (หลังซ้อนกัน IoU ≥ 0.3) และใส่ส่วนอาคาร LOD2 เมื่อเป็นอาคารเดียวกัน (IoU ≥ 0.5, ส่วนอาคารอยู่ในขอบ ≥ 90%) — 942 อาคาร (LOD2 15 อาคาร 64 ส่วน) 1,036 host · ร้านในอาคาร 2,239 (595 จากห่างขอบ ≤ 10 ม.) สาขา 2,038 (299)
- `js/massing.js`: การทับซ้อนกับตึก host ตัดสินด้วยจุดภายใน (`ringsOverlap`) — รูปเดียวกันทุกจุดมุมก็ซ่อน (เดิมไม่ซ่อน จึงตีกัน); ขอบ LOD1 ของ Land คงตึกที่ซ้อนอยู่ข้างใน (`keepNested`) · `js/land.js`: ความสัมพันธ์ in/near เท่านั้น ตำแหน่งแสดงผลในอาคาร (`applyRowDisplay`/`applyOutletDisplay` พิกัดต้นทางคงไว้) · `js/register-panel.js`: บรรทัดแหล่งข้อมูลเดียวต่อหน้า (`REGISTER_RULE`/`LAND_RULE`) ป้าย “ร้านในอาคาร” “สาขาร้านเครือ” ไม่มี “ติดขอบ/คนละหน่วย/ไม่ได้ยืนยัน” ซ้ำ
- layout: มือถือ header 40 px ชิปแผนที่ 34 px มี pictogram ที่ LDS อนุมัติแล้ว (province/area/brand) แผงเป็น sheet ครึ่งจอ (≤ 50 dvh) ขยาย/ย่อได้ (`#expand-mobile-panel`) รายละเอียดขึ้นก่อน (ส่วนหัวผลิตภัณฑ์และช่องค้นหาเฉพาะภาพรวม) attribution พับหลังปุ่ม (i) แถบกราฟ 42 px · desktop ช่องค้นหาและตัวกรองแถวเดียว ส่วนหัวเฉพาะภาพรวม · หมุดสาขาเงียบเล็กและโปร่งที่ซูมเมือง (`SIZE.quiet`/`OPACITY.quiet`)
- เอกสาร: `docs/LAND_JOIN_CHECK.md` เขียนใหม่ทั้งฉบับ (รุ่น 0.3 อยู่ใน git `ee889a1`) · DATA_METHOD · PRODUCT_STATEMENT 0.4 · handoff P14, AC36–AC39, N20 · AGENTS.md บันทึกคำสั่งและข้อขัดกับกติกาถ้อยคำ 23 ต.ค. (คำสั่ง 18:27 เป็นหลัก)

### R6.2 Automated และ harness

- `npm test` 91/91 (ใหม่: รูปเดียวกันทุกจุดมุมต้องซ่อน / ตึกซ้อนใน LOD1 คงไว้ / land.json schema 2 มีแต่ in, ทุกจุดที่ย้ายอยู่ในอาคารจริง / ทุกหน้าทะเบียนและ Land มีบรรทัดแหล่งข้อมูล 1 บรรทัดและคำเตือนไม่เกิน 1 ครั้ง) · รุ่น 0.4.0 ตรงกันทุกไฟล์ · cache tag `20261028-r7`
- harness (tile อาคารของ harness ยังเป็นชุด V4 เดิม ใช้ตรวจ layout และแผงเท่านั้น): 7 สถานการณ์ desktop/มือถือ สว่าง/มืด ไม่มี console error

### R6.3 Live (`dfed722`)

- GitHub Pages run 40696084138 success · `npm run verify:live` 408/408 (ครั้งแรก 407 + 1 HTTP 503 ชั่วคราวที่ `assets/venue-logos/pmk.png` รันซ้ำผ่าน)
- Chrome ของเจ้าของ แผนที่จริง (OpenFreeMap) desktop 1512 × 802: สาขา THE COFFEE CLUB สามย่านมิตรทาวน์ — ตึก Land เป็นฐาน OpenStreetMap หลังเดียว (22 ม.) หมุดอยู่ในตึก ไม่มีก้อน V4 180 ม. ซ้อนกับตึก OSM อีก · Land สามย่านมิตรทาวน์ (6 ร้าน 19 สาขา 6 รอบ) · สยามพารากอน (LOD2 7 ส่วน 3.5–38 ม. รูปคู่แฝด OSM ซ่อน) · เอ็ม บี เค เซ็นเตอร์ (LOD2 2 ส่วน) · แขวงปทุมวัน ธีมสว่าง · ซูมเมือง 12.6 หมุดสาขาเงียบเป็นจุดเล็กโปร่ง ไม่ท่วมจอ · ไม่มี console error
- มือถือ 390 × 780 (iframe บน origin เดียวกัน เพราะย่อหน้าต่างไม่ได้) ธีมมืด: Land สามย่าน (แผงครึ่งจอ รายละเอียดขึ้นก่อน ขยายเป็น 92 dvh ได้ ป้าย “ย่อ”) · ภาพรวม (แผนที่เต็ม attribution พับ แถบกราฟ 42 px) · สาขา (หมุดในตึก)
- ไม่ได้ตรวจบนเว็บจริง: แนวนอนบนมือถือ และ Safari/iOS จริง (ตรวจได้เฉพาะ Chrome บนเครื่องเจ้าของ)

## R5. รุ่น 0.3.2–0.3.4 — สองหน่วยบนแผนที่เดียวต้องอ่านแยกได้ (28 ต.ค. 2569)

ที่มา: ผู้ตรวจอิสระให้คะแนน 0.3.1 ซ้ำ (84.4%) และพบปัญหาใหม่ 6 ข้อจากการรวมแผนที่; ให้คะแนน 0.3.2 ซ้ำ (84.4%) และพบว่ารูปข้าวหลามตัดชนกับรูปทรงของกลุ่ม “จีนและเอเชีย”

### R5.1 สิ่งที่เปลี่ยน (Project evidence)

- 0.3.2 (`26daae5`): มุมมองทะเบียนให้ชุดร้านเป็นบริบทเงียบ (ไม่มีสัญลักษณ์โฟกัสของชุดร้าน ไม่มีป้ายตัวเลขจังหวัดทับสาขา) · แถบสถานะ “สาขาในทะเบียนที่เลือก N ทั้งประเทศ (คนละหน่วย) · ร้านในชุดข้อมูลเป็นจุดบริบท …” · ปุ่ม “ร้านเครือ” (`?rdots=0`) · ชิปที่ปิดใช้งานทึบ ไม่เห็นโลโก้ทะลุ · หัวข้อเครือ/สถานที่ของชุดร้านนับยอดรวมจริงพร้อม “แสดง n จาก N”
- 0.3.3 (`28219ce`): สาขาเป็นรูปหมุด (SDF icon, ปลายหมุดตรงจุด) นอกชุดรูปทรง 10 แบบของประเภทร้าน · ข้อมูลทะเบียน/Land ในหน้าร้านมีวันที่ · ถาดกราฟบอกชุดข้อมูล · แหล่ง · วันที่ · ขอบเขต · แถบปุ่มบนมือถือมีขอบจางบอกว่าเลื่อนได้
- 0.3.4: มือถือแสดงคำอธิบายหมุดสาขาร้านเครือทุกครั้งที่หมุดอยู่บนแผนที่ (เดิมคำอธิบายสัญลักษณ์ถูกซ่อนบนมือถือ)

### R5.2 Automated และ harness

- `npm test` 90/90 (เพิ่มการทดสอบยอดรวมของหัวข้อเครือในแผงแขวง) · handoff JSON ผ่าน ajv · รุ่น 0.3.4 ตรงกันทุกไฟล์ · cache tag `20261028-r6`
- harness บนโค้ด 0.3.2: 29 สถานการณ์ ไม่มี console error ไม่ล้นแนวนอน · ปุ่ม “ร้านเครือ” ซ่อนจุด (`has-register-dots` true → false, `?rdots=0`, aria-pressed false) · หน้าเครือ Café Amazon ที่ระดับประเทศ: ป้ายจังหวัด 0 · โลโก้สาขาที่สยาม 38 · บนโค้ด 0.3.3–0.3.4: หมุดสาขา คำอธิบายบนมือถือ (legend grid, เฉพาะรายการสาขาร้านเครือ)

### R5.3 Live

- `npm run verify:live` 408/408 ที่ `26daae5` (0.3.2) และ `28219ce` (0.3.3) · 0.3.4 บันทึกใน RELEASE_RECEIPT.json หลังเผยแพร่
- Chrome ของเจ้าของ แผนที่จริง (OpenFreeMap) บน 0.3.3 หน้าต่าง 606 × 757 (layout มือถือ — ย่อ/ขยายหน้าต่างไม่ได้): มุมมองทะเบียนซูม 16.6 ที่สยาม มวลอาคาร 592 รูป แขวงปทุมวันเป็นโฟกัส โลโก้สาขา 24 แถบสถานะถูกต้อง ไม่มี tab แล้ว · หน้าเครือทั้งประเทศ: หมุดทั่วประเทศ สีจังหวัดของชุดร้านมีป้ายคำอธิบาย ไม่มีป้ายตัวเลขทับ · หน้าสาขา KFC SIAM PARAGON: อาคาร Land สีข้อมูล หมุดพร้อมวงเลือกอยู่เหนือแผ่นข้อมูล (y 251 < 273) มวลอาคารรอบ 92 รูป · อาคาร Land สยามพารากอน: โลโก้โหลดครบ (ภาพเสียจากการโหลด 0) — กล่องโลโก้ว่างใน harness เป็นจังหวะการจับภาพ
- ยังไม่ได้ตรวจบนเว็บจริง: layout desktop ของ 0.3.x (ส่วนขยาย Chrome หลุดการเชื่อมต่อระหว่างตรวจ) — desktop ตรวจใน harness ด้วยไฟล์ชุดเดียวกัน

## R4. รุ่น 0.3.1 — แผนที่เดียวสำหรับร้านและสาขาร้านเครือ · แก้ตามผู้ตรวจอิสระ (28 ต.ค. 2569)

ที่มา: ตามคำขอของเจ้าของ และผลให้คะแนน Who โดยผู้ตรวจอิสระ (13 ข้อที่พบบนหน้าจอ 0.3.0)

### R4.1 สิ่งที่เปลี่ยน (Project evidence — `de7b81a`)

- ไม่มี tab แยกชุดข้อมูล: กรอบจังหวัด/แขวง ป้าย จุดบริบท มวลอาคาร อาคาร กราฟ และตารางของชุดร้านอยู่ในทุกมุมมอง; จุดสาขาร้านเครือทุกจุดขึ้นจากซูม 11 (เล็กกว่าสัญลักษณ์ร้าน) และมุมมองทะเบียนวาดสาขาที่เลือกทุกระดับซูมพร้อมโลโก้จากซูม 15; แถบสถานะบอกสองหน่วยแยกกัน (“… ร้านในจอ · สาขาในทะเบียน … (คนละหน่วย)”)
- ตึกในมุมมองทะเบียน: ซูม ≥ 13.5 แขวง/ตำบลใต้กลางจอได้มวลอาคารเต็ม (คำนวณใหม่หลังเลื่อนแผนที่); หน้าสาขาแสดงมวลอาคารรอบสาขาและอาคาร Land ที่จุดสาขาตกเป็นสีข้อมูล
- แก้ตามผู้ตรวจ: หัวข้อนับยอดรวมจริงและรายการที่ตัดบอก “แสดง n จาก N” (สาขาอื่นของเครือ · เครือในแขวง · อาคาร Land · ชิปและรายการสาขาในอาคาร) · ส่วนทะเบียน/Land ในมุมมองร้านมีชุดข้อมูล · แหล่ง · วันที่ · ขอบเขตของตัวเอง (Land ระบุวันที่ของร้าน ทะเบียน และรูปทรงอาคาร) · Five Star network (ทะเบียนจุดขายหลายแบรนด์) ไม่นับและไม่จัดอันดับเป็นเครือ → 755 เครือ · KFC 3 รายการแสดงชื่อผู้ดำเนินงาน · เครือที่สาขาส่วนใหญ่เป็นรถเข็นหรือแหล่งรองมีป้ายคำ · ตารางในอาคาร/รอบอาคารแสดงร้อยละเฉพาะคอลัมน์ ≥ 30 ร้าน และบอกเหตุผล · แผง Land บอกว่าร้านในชุดข้อมูลไม่ใช่ร้านทั้งหมด · การจับจุดกับอาคารของสถานที่นับอาคาร LOD2 เป็น 1 หลัง (สยามพารากอน “8 หลัง” → “1 หลัง”) · กรอบกล้องทันที (เปิดลิงก์) คง offset เหนือแผ่นข้อมูลบนมือถือ · ปลายทาง API ของแหล่งสาขาบอกว่าไม่ใช่หน้าเว็บ · ช่องค้นทะเบียนบอกว่าค้นจากชื่อเท่านั้น
- ยังไม่แก้ (backlog): ป้ายราคา “เกิน 100–300 บาท” (N18) · แถบปุ่มบนแผนที่มือถือลอดใต้ปุ่มซูม (N19)

### R4.2 Automated

- `npm test` 89/89 (เพิ่ม 1 ข้อใน `tests/register.test.js`: ยอดรวมไม่ใช่ความยาวรายการ, ทะเบียนจุดขายหลายแบรนด์, ชื่อผู้ดำเนินงาน, ป้ายหลักฐาน, แหล่งของส่วนทะเบียน/Land, ร้อยละเฉพาะคอลัมน์ ≥ 30 ร้าน)
- handoff JSON (product-statement / product-brief / implementation-plan) ผ่าน ajv กับ schema 1.5.0 · รุ่น 0.3.1 ตรงกันใน package.json, design-intent.json และ handoff JSON · cache tag `20261028-r3`

### R4.3 Rendered harness (Playwright, Chromium + SwiftShader, basemap stub) บนโค้ด `de7b81a`

35 สถานการณ์: 34 ผ่าน (console error 0, panel และหน้าไม่ล้นแนวนอน) · 1 สถานการณ์ล้าสมัยโดยตั้งใจ (`v3-switch` กดปุ่ม tab ที่ถอดออกแล้ว) · ค่าที่วัด: มุมมองทะเบียนซูม 16.6 ที่สยามพารากอน → แขวงปทุมวันเป็นโฟกัสมวลอาคาร โลโก้สาขา 38 แถบสถานะ “0 ร้านในจอ · บริบท 70,078 · สาขาในทะเบียน 16,728 (คนละหน่วย)” · หน้าสาขา KFC SIAM PARAGON วาดอาคาร Land 8 features (รอยอาคาร + ส่วน LOD2) ป้ายอาคาร “อาคารในทะเบียน Land” · มือถือ 390 px จุดสาขาอยู่ที่ y = 277 เหนือขอบแผ่นข้อมูล y = 304 (0.3.0: อยู่ใต้แผ่นข้อมูล) · ตารางในอาคาร/รอบอาคารของสยามพารากอน (10 · 4 ร้าน) แสดงจำนวนไม่มีร้อยละ · แผงสถานที่สยามพารากอน “ตกในอาคาร 1 หลัง”

### R4.4 Live (GitHub Pages)

- `npm run verify:live` ที่ `de7b81a` 408 ตรง 0 ไม่ตรง (Pages run 40669957444 success)
- ยังไม่ได้เดินตรวจด้วย Chrome และแผนที่จริง (OpenFreeMap) ของรุ่นนี้: ส่วนขยาย Chrome บนเครื่องเจ้าของเชื่อมต่อไม่ได้ระหว่างการตรวจ — การที่ตึกขึ้นในมุมมองทะเบียนกับ tile จริงจึงยังเป็นผลจาก harness (tile อาคารทดสอบ) ไม่ใช่ผลบนเว็บจริง

## R3. รุ่น 0.3 — สองชีต · ทะเบียนร้านเครือ · Land join · LOD2 (28 ต.ค. 2569)

### R3.1 ข้อมูลที่สร้างซ้ำ (Observed fact)

- `scripts/build-data.py` อ่านชีต 1 (`02_STORES` 68,980 แถว) + ชีต 2 (`16_MASTER_OBSERVATIONS` 1,234 แถว) → `data/restaurants.json` 70,214 แถว คอลัมน์ข้อมูลร้านทุกคอลัมน์ (`cols`) ตรงกับรุ่น 0.2.1 ทุกค่า; ต่างเฉพาะลิงก์ที่ชีตฉบับใหม่บันทึก: เครือ 167 → 169 (COUCOU, HITORI SUKIYAKI) · แถวที่มีลิงก์เครือ 3,152 → 3,154 และเปลี่ยนเครือ 1 แถว (HITORI SUKIYAKI Ekkamai 12 จาก Hitori Shabu/Sukiyaki เป็นเครือใหม่ตามชีต), ชีตผูกสถานที่เพิ่ม 27 แถว (แถวใหม่ 19 + แถวเดิมที่จับคู่จากคำลงท้าย 8 — suffixRows 11 → 3; แถวที่มีลิงก์สถานที่ 1,942 → 1,961), สถานที่ที่มีอาคาร 25 → 26 (MBK Center ส่วนอาคาร LOD2 ด้วย uuid)
- `scripts/build-chains.py` → `data/chains.json` 26,819 outlet_id (ตรงกับ README ของทะเบียน), 756 เครือ, 311 บริษัท/บทบาท, 16,728 จุด, จังหวัดจากจุด 16,720 · จากข้อความ 6,858 · ไม่ทราบ 3,241; ลิงก์ที่มาเป็น https สาธารณะทั้งหมด
- `scripts/build-land.py` → `data/land.json` + `data/land-buildings.geojson` (1,478 host · 1,399 อาคาร · 1,492 features · ส่วนอาคาร LOD2 93 ใน 18 อาคาร) + `docs/land-join-check.json`; รันซ้ำบนอินพุตเดิมได้ไบต์เท่ากัน (SHA-256 ของ land.json / land-buildings.geojson ตรงกันสองรอบ ก่อนเพิ่มกติกาอาคารซ้อน); V4 tiles 2,260 ไฟล์ ข้ามไฟล์ที่เสีย 0 ไฟล์
- ตรวจจับคู่ด้วยเรขาคณิตของเบราว์เซอร์ (`js/land.js`) กับผลของสคริปต์ทุก 7 รายการ: in ⇒ จุดอยู่ในขอบอาคาร, edge ⇒ ห่างขอบ ≤ 10.5 ม. (`tests/register.test.js`)

### R3.2 Automated — `npm test`

88/88 ผ่าน (เดิม 75 + `tests/register.test.js` 13 ข้อ: หน่วยนับของทะเบียน, พิกัดและจังหวัดที่บอกวิธีได้มา, หลักฐาน/สถานะตรง meta, ไม่มีลิงก์ภายใน, snapshot = ชีต 1 + แถวที่ย้าย, ลิงก์เครือด้วย id, โลโก้ทะเบียนตรง sha256, การค้น, ความสัมพันธ์ Land ที่เรขาคณิตเบราว์เซอร์ทำซ้ำได้, ส่วนอาคาร LOD2 อยู่ในอาคารของตน, ลิงก์ venue ↔ host ด้วย uuid, โปรไฟล์ Land รวมอาคารซ้อน, คำในแผง)

### R3.3 Rendered harness (Playwright, Chromium + SwiftShader, basemap stub)

27 สถานการณ์ (`qa/harness3.mjs`, ไม่ ship): overview สว่าง/มืด/มือถือ, ทะเบียนร้านเครือ (สว่าง/มืด/มือถือ/ค้นหา/2D), สลับชุดข้อมูลไป–กลับ, เครือ, บริษัท, สาขา (desktop/มือถือ), back flow สองชั้น, อาคาร Land (สยามพารากอน LOD2 สว่าง/มืด/มือถือ, เซ็นทรัลเวิลด์ 15 ส่วน, อาคารสำนักงานที่ใช้อาคารเดียวกับเซ็นทรัลเวิลด์, โรงแรม), MBK Center (venue LOD2), venue → Land, area → Land, ร้าน → อาคาร Land/ทะเบียน, เปลี่ยนธีมระหว่างเปิดอาคาร — console error 0 ทุกสถานการณ์, panel ไม่ล้นแนวนอน (หลังแก้ตารางเทียบที่รับ `min-width: 820px` ของตารางร้าน), ทะเบียนซ่อนกรอบ ป้าย จุดบริบท กราฟ และตาราง, ภาพก่อน (0.2.1) ของ 6 มุมมองเก็บไว้เทียบ

### R3.4 Live (GitHub Pages) — 28 ต.ค. 2569

- Live bytes: `npm run verify:live` ที่ `ee889a1` (cache tag `20261028-r1`) 408 ไฟล์ตรง 0 ไม่ตรง; หลังแก้ที่ `79544c5` (tag `20261028-r2`) 408 ตรง 0 ไม่ตรง (`evidence/live-attestation.json`)
- Chrome บนเว็บจริง desktop สว่าง: ภาพรวม (99.7 ร้าน/ตร.กม. ใน 3 แขวง) · ทะเบียนร้านเครือ (756 เครือ · 26,819 สาขาในทะเบียน · 16,728 มีจุด · 311 บริษัท/บทบาท) · Café Amazon (4,495 สาขา · 77 จังหวัด) · สาขา KFC SIAM PARAGON (หลักฐาน · จังหวัดจากจุด · จุดตกในอาคารของสยามพารากอน) · อาคาร Land สยามพารากอน (LOD2 7 ส่วน · จุดตกใน 9 · ติดขอบ 1 · สาขาเครือ 19) · เซ็นทรัลเวิลด์ (LOD2 15 ส่วน · 20 · 0 · 35 · อาคารเดียวกับสำนักงาน 2 รายการ) · ร้าน Wisdom International Buffet Siam Paragon (อาคาร Land + ทะเบียนเครือ) · MBK Center (venue LOD2) · แขวงปทุมวัน (รายการอาคาร Land); desktop มืด: ทะเบียนร้านเครือ; 390 px มืด (เฟรม 390 px ใน origin เดียวกัน เพราะย่อหน้าต่างเบราว์เซอร์ไม่ได้): อาคารสยามพารากอน ตารางในอาคาร/รอบอาคาร และสาขา KFC — ทุกจุด panel และหน้าไม่ล้นแนวนอน, console error 0 ในการเปิดตามปกติ (exception 2 ครั้งเกิดหลังการทดสอบแทนที่ document ของหน้าด้วยเฟรม 390 px ขณะแผนที่เดิมยังทำงาน — `#map-status` ถูกลบ ไม่ใช่เส้นทางของผู้ใช้)
- พบบนเว็บจริงและแก้แล้ว (`79544c5`): รายการอาคาร Land ในแขวงปทุมวันแสดงชื่อในทะเบียนที่ใช้ขอบอาคารเดียวกันเป็น 5 แถวที่มีร้าน 20 ร้านเท่ากัน (ศูนย์การค้า + สำนักงาน 2 รายการบนอาคารเซ็นทรัลเวิลด์ และสำนักงานอีก 2 รายการบนขอบอาคารรอบนอก) → ตอนนี้ 1 แถวต่ออาคาร พร้อม “อาคารเดียวกับ …” และ “นับร้านซ้ำกับ เซ็นทรัลเวิลด์ 20 ร้าน” + หมายเหตุว่ารวมแถวกันไม่ได้; ตรวจซ้ำบนเว็บจริงหลังแก้แล้ว
- ข้อจำกัดที่ยังอยู่ (Observed fact): ร้านจากชุดข้อมูลที่จุดตกในอาคารห้างใหญ่มีน้อย (สยามพารากอน จุดตกใน 9 ติดขอบ 1) — ชุดข้อมูลเป็นรายการจาก API ไม่ใช่รายชื่อผู้เช่า จึงอ่านเป็นจำนวนร้านในห้างไม่ได้; ราคาไม่ระบุ 50,215 จาก 70,214 ร้าน; สาขาในทะเบียนที่ไม่มีพิกัด 10,091 รายการไม่ขึ้นแผนที่และไม่นับในพื้นที่

## 0. รุ่น 0.2 — สถานที่จากท้ายชื่อร้าน · จุดของร้าน × อาคาร · ย้ายพื้นที่ (23 ต.ค. 2569)

### 0.1 ข้อมูลที่สร้างซ้ำ (Observed fact)

`data/restaurants.json` สร้างซ้ำจากชีตและชุดร้านเดิม (ดึง 22 ต.ค. 2569) ด้วย `suffix_venue_rules` แล้วเทียบกับไฟล์ของ 0.1.1:

| รายการ | ผล |
|---|---|
| คอลัมน์ร้าน (`cols`: ชื่อ ประเภท ราคา คะแนน รีวิว รหัสพื้นที่ พิกัด) | เหมือนเดิมทุกค่า |
| ลิงก์สถานที่เดิม | ไม่เปลี่ยน ไม่หาย (0 / 0) |
| ลิงก์ใหม่ | 263 แถว = 11 จากชื่อในชีตที่อยู่ท้ายชื่อร้าน + 252 จากสถานที่จากชื่อร้าน |
| สถานที่ | 1,016 → 1,100 (+84 `RX-…`); ระเบียนสถานที่เดิมเปลี่ยนเฉพาะจำนวนแถวและ `match` |
| ไม่จับเพราะเป็นคำบอกตำแหน่งข้างเคียง | 41 แถว (เช่น “ข้าวต้มลุงเล็ก หน้าโลตัสศรีนครินทร์”, “Por Prathip … - Behind Central Bangna”) |
| สถานที่จากชื่อร้าน: ระยะจากจุดกลางมากสุด (พิกัดแสดงผล) | 196.9 ม. (เกณฑ์ 200 ม.; ตัดจุดไกลจนคงที่) |
| `meta` ที่เปลี่ยน | `venueRule`, `venueSuffix` เท่านั้น; โลโก้และอาคารของสถานที่เหมือนเดิม |

### 0.2 Automated — `npm test`

75/75 ผ่าน (เพิ่ม 7): `tests/building-join.test.js` (4: ขอบเล็กสุดที่มีจุด ช่องว่างในอาคารไม่นับ; อาคารของสถานที่ ≥ max(1, 20 %) และข้อมูลอาคารของสถานที่มาก่อน; ผลการกดอาคาร venue/store/building/none; พื้นที่โฟกัสรอบสถานที่ไม่ยืดตามจุดไกล), `tests/data.test.js` (+1: จำนวน 11/252/84, ตัวอย่าง KFC Gateway Bangsue, คำบอกตำแหน่งข้างเคียง, ทุกจุดของสถานที่จากชื่อร้านในรัศมี 200 ม. + ครึ่งช่องกริด, Charn At The Avenue 14, “ตลาดพระราม 5” รวมแบบไม่สนเว้นวรรค), `tests/views.test.js` (+1 และแผงอาคารใน provenance test: ข้อความวิธีจับคู่ “จุดตกในอาคาร” ไม่มี “ตั้งอยู่ใน”, รีวิวที่ไม่มีไม่เป็น 0), `tests/massing.test.js` (+1: id คงที่ต่อหลัง ขอบเดิมสำหรับ join ชั้นสีอาคารของสถานที่ hit test; ปรับ test เดิมให้ใช้ `osm_id`)

### 0.3 Rendered harness + interaction flows (Playwright, Chromium 141 + SwiftShader)

- 26 สถานการณ์เดิม: ready ครบ ไม่มี console error/warning ไม่มี scroll แนวนอน ภาพแรกเหมือนเดิม (zoom 13.51 pitch 56 ป้าย 10/3) — แขวง/ร้าน/สถานที่มีป้ายของพื้นที่บนจอเพิ่ม (แขวง 1 → 5 ป้าย)
- harness ใช้ tile อาคารของพื้นที่ทดสอบ: ขอบอาคารของ CityMETER production (`building/detailMvt` V4 ราย subdistrict) รวมราย z14 แล้วเข้ารหัสเป็น schema `building` ของ OpenMapTiles (7 tiles, 46,305 หลัง) — ใช้ทดสอบเท่านั้น เว็บจริงใช้ OSM จาก OpenFreeMap
- 8 flows ผ่านทั้งหมด:

| flow | ผล |
|---|---|
| แขวงสี่แยกมหานาค + join | มวลอาคารโฟกัส 352 หลัง; 15 จาก 40 จุดตกในอาคาร 12 หลัง; ป้ายพื้นที่บนจอ 5 (สี่แยกมหานาค วัดโสมนัส ถนนเพชรบุรี รองเมือง สวนจิตรลดา) |
| กดแขวงข้าง ๆ ใน 3D | ย้ายไปแขวงคลองมหานาคในการกดครั้งเดียว ป้ายพื้นที่รอบข้าง 8 ป้าย อาคารของสถานที่ 1 หลังสีน้ำเงิน |
| กดจุดบริบทสีเทาของแขวงอื่น | ย้ายไปแขวงนั้น (100203) ไม่เปิดร้าน |
| กดอาคาร (แผนผัง) | อาคารที่มี 2 จุด → แผง “ร้านที่จุดตกในอาคารนี้” 2 ร้าน (อาคารเป็นสีน้ำเงิน); อาคารที่มี 1 จุด → หน้าร้าน |
| กดอาคารของ Gateway Bangsue (แขวงบางซื่อ) | อาคาร OSM ที่จับได้ 1 หลังเป็นสีน้ำเงินก่อนกด → เปิดสถานที่ Gateway Bangsue |
| สถานที่จากชื่อร้าน Charn At The Avenue | มวลอาคารโฟกัสรอบสถานที่ 169 หลัง; อาคารของสถานที่ 3 หลังสีน้ำเงิน; แผงบอกที่มาของชื่อสถานที่ |
| อาคารของสถานที่ระดับพื้นที่ (Siam Paragon, แขวงปทุมวัน) | ข้อมูลอาคารของสถานที่ในพื้นที่แสดง 30 features; กดแล้วเปิดสถานที่ Siam Paragon |
| มือถือ 390 px แขวงสี่แยกมหานาค | ป้าย 4 (ที่เลือก + 3 พื้นที่ข้าง ๆ) |

### 0.4 Live (GitHub Pages, 23 ต.ค. 2569 เวลาไทย)

| commit | Pages run (`pages build and deployment`) | ไบต์บนเว็บ | ตรวจในเบราว์เซอร์ |
|---|---|---|---|
| commit ปล่อยรุ่น 0.2.1 (เอกสารนี้ + version 0.2.1; โค้ดและ tag เดียวกับ `1630c75`) | ดู `RELEASE_RECEIPT.json` | `verify:live` ทุกไฟล์ → `evidence/live-attestation.json` ใน bundle | — |
| `1630c75` (tag `20261023-r3`) | 39835385258 · success · 01:54 น. | ตรวจผ่าน bundle ของ commit ปล่อยรุ่น | เปิดสถานที่จากมุมมองพื้นที่ไม่ค้าง, กดแขวงข้าง ๆ, กดอาคาร, ธีมมืด, มือถือ, console |
| `a8a431b` (tag `20261023-r2`) | 39833945944 · success · 01:44 น. | — | id อาคารไม่ซ้ำ 776/776 ในแขวงคลองมหานาค |
| `a0ffead` 0.2.0 (tag `20261023-r1`) | 39833145643 · success · 01:39 น. | 399/399 | พบประเด็นใน §0.5 |

Chrome ของเจ้าของ (macOS, DPR 2, tiles OpenFreeMap จริง) — Project evidence: หน้าต่างอัตโนมัติกว้าง 606 px (ปรับขนาดไม่ได้) จึงตรวจมือถือในหน้าต่างจริงด้วยการกดจริง และตรวจ desktop 1440×900 ใน iframe ที่ origin เดียวกัน (ย่อภาพ 0.42 เท่า; การกดแผนที่ส่งผ่าน event `click` ของ MapLibre ที่จุดบนจอ)

| flow | ผลที่เห็น |
|---|---|
| ย้ายแขวงด้วยการกดจริง (มือถือ, 3D) | สี่แยกมหานาค → กดพื้นที่ด้านล่าง → แขวงคลองมหานาค ในการเคลื่อนกล้อง 672 ms, เฟรมกลาง 16.7 ms (p90 17.7 ms) |
| ย้ายแขวง (desktop 3D) | ภาพรวม → สี่แยกมหานาค: ทำงาน 92 ms แล้วกล้องเคลื่อน 666 ms เฟรมกลาง 16.7 ms (p90 17.9); สี่แยกมหานาค → สวนจิตรลดาด้วยการกดแผนที่: 70 ms + 645 ms เฟรมกลาง 16.7 ms (p90 18.6) |
| กดจุดสีเทาของแขวงอื่น | ย้ายไปแขวงนั้น (ถนนนครไชยศรี 100201) ไม่เปิดร้าน; กดในแขวงที่เลือกอยู่ — กล้องและแผงไม่เปลี่ยน |
| เมาส์ชี้แขวงอื่น | เส้นขอบ hover ขึ้นที่แขวงนั้น + cursor pointer |
| ป้ายพื้นที่บนจอ | สุริยวงศ์: สีลม วังใหม่ ทุ่งมหาเมฆ ยานนาวา สี่พระยา ปทุมวัน มหาพฤฒาราม; คลองมหานาค: 7 พื้นที่รอบข้าง; มือถือ ≤ 4 |
| อาคารที่มีจุดร้านเดียว (มือถือ กดจริง) | เปิดร้านขจร (Kajohn) แผงบอก “อาคาร: จุดของร้านตกในอาคารบนแผนที่ …” |
| อาคารหลายจุด (desktop) | หอสูง 149 ม. ในแขวงสุริยวงศ์ → แผง “ร้านที่จุดตกในอาคารนี้” 2 ร้าน (25 Degrees Burger Bar, Scarlett Wine Bar & Restaurant) อาคารเป็นสีน้ำเงิน legend “อาคารที่เปิดอยู่” ตาราง 2 แถว |
| อาคารของสถานที่จากการจับจุด | Gateway Bangsue: อาคาร OSM 1 หลังเป็นสีน้ำเงินในมุมมองพื้นที่ กดแล้วเปิดสถานที่; แผงบอก “3 ร้านจับจากชื่อที่ลงท้ายด้วยชื่อสถานที่” และ “ร้านอื่นที่จุดตกในอาคารเดียวกัน 5 ร้าน” (เช่น WASHI เกทเวย์ บางซื่อ ชั้น3) |
| สถานที่จากชื่อร้าน | Charn At The Avenue: อาคาร 3 หลังเป็นสีน้ำเงิน 9 จาก 14 จุดตกในอาคาร “ร้านอื่นที่จุดตกในอาคารเดียวกัน” 1 ร้าน |
| อาคารของสถานที่ระดับพื้นที่ (ข้อมูลอาคาร) | ปทุมวัน: 30 features ของ Siam Paragon, centralwOrld, Siam Square, Siam Center แสดงและกดได้; กด Siam Paragon → มุมสถาปนิก pitch 75 zoom 17.6, ทำงาน 87 ms (ก่อนแก้ 593–603 ms), อาคารบังโปร่ง 7 หลังหลังกล้องหยุด |
| ธีมมืด | สลับธีมขณะเปิดแผงอาคาร: แผงคงอยู่ อาคารใช้ #65B6DB (map.activeLayer ธีมมืด) — คืนค่าธีมเดิมของเบราว์เซอร์ (Light) หลังตรวจ |
| วิธีใช้ (มือถือ) | 8 หัวข้อ รวม “ย้ายพื้นที่” และ “อาคาร” เลื่อนอ่านได้ ปิดด้วย Escape |
| console | หน้าแรก → แขวง → ป้ายแขวงข้าง ๆ → แผง → กลับ: ไม่มีข้อความ error/warning |

### 0.5 สิ่งที่พบบนเว็บจริงและแก้แล้ว

| พบ | แก้ใน |
|---|---|
| ในแขวงคลองมหานาค อาคาร 499 หลังได้ id เดียวกัน (feature เดียวของ OpenFreeMap มีหลายร้อย polygon และ index ถูกตัดที่ 255) → อาคารสีน้ำเงินกินทั้งบล็อก และ join รวมร้านของหลายหลังใต้ key เดียว | `a8a431b` (id = ลำดับ polygon ใน tile) |
| เปิดสถานที่ที่มีข้อมูลอาคาร (Siam Paragon) จากมุมมองพื้นที่ ค้าง ~600 ms: การจัดกล้องกระโดด ~16 ครั้งในงานเดียวและแต่ละครั้งคำนวณอาคารบัง (530,182 ครั้งของ `map.project`) ป้าย และ fade ใหม่ | `1630c75` (รวมงานไว้หลังเหตุการณ์สุดท้าย; fade เขียนหลังกล้องหยุด) |
| ข้อความ “จุดตกในอาคารที่แผนที่วาด …” อ่านไม่ลื่น | `1630c75` (“จุดของร้านตกใน…”) |

### 0.6 ข้อสังเกตจากเว็บจริง (Observed fact · Inference)

- ขอบอาคาร OSM ใน OpenFreeMap บางย่านบาง เช่น แขวงสี่แยกมหานาคมีอาคารในส่วนโฟกัส 71 หลัง จุดของร้าน 5 จาก 40 ตกในอาคาร — ผลการจับขึ้นกับความครบของ OSM ในแต่ละพื้นที่ (Observed fact) ส่วนย่านที่ OSM ละเอียด (สุริยวงศ์ 1,308 หลัง 43 จุด) ได้ผลมากกว่า
- จุดของร้านในโรงแรม Prince Palace 2 ร้านตกในอาคารเตี้ย 5 ม. ข้างหอสูง 66 ม. ไม่ใช่ตัวหอ — อาจเป็นโพเดียมของโรงแรมจริงหรือคลาดจากกริด 9.55 ม. (Inference; ยังไม่ยืนยัน) จึงต้องคงคำว่า “จุดตกในอาคาร” และคำเตือนความละเอียด
- “WASHI เกทเวย์ บางซื่อ ชั้น3” สะกด “เกทเวย์” ต่างจากชื่อเรียก “เกตเวย์” ในชีต จึงไม่ถูกจับจากท้ายชื่อ แต่การจับจุดแสดงไว้ใน “ร้านอื่นที่จุดตกในอาคารเดียวกัน” — การรวมคำสะกดไทยแบบนี้เข้าชื่อเรียกเป็นงานตรวจของชีต (backlog N14) ไม่ได้ทำอัตโนมัติ

## 1. Data reproduction (Observed fact)

ดึง overlay ของ CityMETER Restaurants API สาธารณะใหม่ทั้งชุด (22 ต.ค. 2569: 399 point-tile requests, 154 province requests, 78 area requests — ทุกคำขอ HTTP 200; 94,428 feature views → 70,214 owning-tile observations หลังตัด 24,214 มุมมองซ้ำ) แล้วเทียบกับ `data/restaurants.json` ที่สร้างจากชีตวิจัย:

| รายการ | ผล |
|---|---|
| คีย์ observation ตรงกัน | 70,214 / 70,214 |
| ความต่างของ field (ชื่อ, primary type, ราคาเริ่ม/สิ้นสุด, ระดับราคา, คะแนน, จำนวนรีวิว, รหัสแขวง/ตำบล, พิกัดแสดงผล ≤ 5×10⁻⁷°) | 0 ทุก field |
| ความต่างพิกัดสูงสุด | 0° |
| นับต่อแขวง/ตำบล (7,436) และจังหวัด (77) เทียบ aggregate ของ API | ตรงทั้งหมด (ผลของชุดตรวจต้นทาง) |

## 2. Automated (unit) — `npm test`

68/68 ผ่าน (node --test, Node 22) บนข้อมูลจริงใน repository:

- `tests/data.test.js` (7): 70,214 แถวไม่หลุด คีย์ไม่ซ้ำ; ตรง `meta.rowsByProvince`, `meta.priceBuckets`, รีวิวรวม 6,185,635, แถวมีคะแนน 53,703, มีราคา 19,999; ทุกแถวอยู่ในแขวง/ตำบลของเขตและจังหวัดตัวเอง; สูตรถอดพิกัดตรงตัวถอดของงานวิจัย; เครือ/สถานที่เป็น candidate, 3 holds ไม่มีโลโก้, 25 สถานที่มีอาคาร; ขอบเขต 581/90/7 + hash ชุดใบรับ; ความครอบคลุม 308/273
- `tests/insight.test.js` (6): snapshot ข้อค้นพบแรก (100204/101303/100403, 136 ร้าน, 99.7, ฐานเทียบ), Σ/Σ, โหมดจำนวนสำหรับการเลือกเล็ก, missing ≠ 0, สถานะ EVID-05 ของ choropleth (no_data 273, measured_zero เมื่อกรอง, กทม. 180 แขวงมีข้อมูลทุกแขวง), จังหวัดใช้ count
- `tests/scales.test.js` (7): LUT 41 ค่า anchors 0/20/40, classes 3/5/7/9, ไม่มี override ฝั่ง dark, การจัดระดับ density (ทศนิยมตามขนาด), count, ราคา, ink contrast
- `tests/views.test.js` (9): provenance ในทุกมุมมอง, missing ในหน้าร้าน, กราฟ (ผลรวม matrix, สัดส่วนราคา), breadcrumb + ลิงก์ /D/ /S/, รูปทรงประจำกลุ่ม, filter chips escape, รูปแบบความหนาแน่น (ค่าที่วัดได้ไม่แสดงเป็น 0), ยอดของสถานที่บอกส่วนที่เป็นรายการของสถานที่เอง (Central Pinklao 24,563 จาก 30,900 รีวิว), การเลือกที่ว่าง (no_data ไม่มีช่องตัวเลข 0; measured_zero บอกจำนวนที่พบในพื้นที่อื่น)
- `tests/logos.test.js` (5): โลโก้ 155 + 157 ไฟล์ตรง sha256/ขนาด/ชนิด, ค้นด้วย id เท่านั้น, holds ไม่มีโลโก้, role caption, ไม่มีไฟล์นอก registry
- `tests/release.test.js` (2): cache tag เดียวทุก entry และทุกโมดูลใน import map (ทุก import แบบ relative อยู่ใน map), รุ่นเดียวกันใน package.json · design-intent · handoff JSON
- tests ที่ใช้ร่วมกับ Luxury Brands (32): geometry, massing, mvt, map-style + camera, pins (การวางหมุดและโลโก้), venue x-ray

## 3. LDS 0.9.7 parity (script, ไม่ ship)

เทียบกับ machine records ใน `Landometer-Design-System-v0.9.7.md` (Project source, 1,142,051 bytes, SHA-256 `d3085cbc0a50195f1cbf0c77b1d77c0d19b84364daf2948eb367348d65432d96` ตรงตามที่ owner amendment ระบุ): **72/72 ผ่าน**

- `density.area`, `count`, `price` × light/dark: LUT 41 ค่าตรง `js/scales.js`, classes 3/5/7/9 = LUT[round(i·40/(n−1))], scaleVersion ตรง
- `machine.tokens.dataState` noData/zero light+dark = `--data-no-data` / `--data-zero-outline`
- categorical `landometer-series-10-v8` series 01–10 fill/ink light+dark = `assets/theme.css`; ลำดับรูปทรงใน `js/cues.js` = ลำดับ cue ของ LDS
- foundation (surface, text, border) และ map roles light+dark = `assets/theme.css`
- `--scale-count-1..5` = count classes[5]; ไม่มี analytical token ถูก override ใต้ dark

**ความต่างที่พบในเอกสาร LDS (รายงาน ไม่เลือกข้างเงียบ ๆ):** analytical scale records ระบุ dark `noData #3B4849` / `zeroOutline #BAC6C0` ขณะที่ `machine.tokens.dataState` ระบุ dark `#404844` / `#93A398` และ EVID-05 treatments อ้าง `dataState` — เดโมใช้ `dataState` ตาม treatment

## 4. Rendered harness (Playwright, Chromium 141 + SwiftShader)

MapLibre 5.6.2 จาก npm package (เวอร์ชันเดียวกับที่ pin), TileJSON ของ OpenFreeMap ถูก stub ด้วย tiles ว่าง (basemap และมวลอาคารเมืองไม่แสดงใน harness — ภาพจริงตรวจใน §5) ทุกชั้นที่ผลิตภัณฑ์วาดเอง (แขวง/ตำบล, จังหวัด, สัญลักษณ์, ป้าย, อาคารสถานที่, x-ray, แผง, กราฟ, ตาราง) render จริง

26 สถานการณ์ — 1440×900, 1180×760 และ 390×844 (DPR 2), light/dark: overview, country (zoom 7.2), แขวง, เขต (dark), ร้าน, สถานที่ (desktop + mobile dark), ร้านในสถานที่ (dark), สลับธีม, ปิด 3D, URL `?store=`, ค้นหา, back ×2, กราฟสามมุมมอง, ตาราง, `?province=NBI`, `?brand=RBR-kfc`, mobile sheet, detail zoom 16.6, ตำบลที่ไม่มีข้อมูล (`?area=120502`), แขวงที่ตัวกรองเหลือ 0 (`?brand=RBR-kfc&area=100204`, dark) — รอบสุดท้ายรันบน source ของรุ่น 0.1.1 (import map + null guard): 26/26 ready ใน 0.70–0.93 วินาที และโมดูลทั้ง 26 ไฟล์โหลดด้วย `?v=20261022-r2`

| ผล | ค่า |
|---|---|
| launch state | ready ทุกสถานการณ์ (≈ 0.7–1.0 วินาทีบน localhost) |
| console error / warning | 0 |
| horizontal overflow | ไม่มี (รวม 390 px) |
| ภาพแรก | preset city pitch 56, โฟกัส 100204/101303/100403, ป้าย 10 (desktop) / 3 (มือถือ) |
| แขวง / ร้าน | model pitch 60 zoom ≈ 16.1–16.5, หมุด HTML 24–33 ตัว, โลโก้ |
| สถานที่ | eye pitch 75 zoom ≈ 17.5, อาคารสีน้ำเงิน + โลโก้เครือ; มือถือที่ sheet เปิดใช้ plan |
| ประเทศ | กรอบ 7 จังหวัด สี count, legend เปลี่ยนเป็นจำนวนร้านต่อจังหวัด |

พบและแก้ระหว่างรอบนี้: expression ของ `province-selected` (zoom ใน `*`), ปุ่มมุมสถาปนิกที่ disabled แต่ดูเหมือนเปิด, การส่งจุดบริบท 70k จุดพร้อมกับ fills (หน่วงจุดบริบทครั้งแรก), ป้ายนอกโฟกัสหนักเกิน (ชิปอ่อน + จำกัดจำนวน), legend ชิดกัน, การจัดระดับความหนาแน่นสำหรับค่าน้อย, ตาราง/ตัวนับระดับสถานที่, ค้นหาแล้วแผนที่ไม่ตามผล, แท่งความหนาแน่นของการเลือกเล็ก

## 5. Live checks (GitHub Pages, 22 ต.ค. 2569)

### 5.1 commit ที่เผยแพร่ (ใหม่สุดอยู่บน)

| commit | Pages run (`pages build and deployment`) | ไบต์บนเว็บ | ตรวจในเบราว์เซอร์ |
|---|---|---|---|
| commit ปล่อยรุ่น 0.1.1 (เอกสารนี้ + cache tag `20261022-r2` ทุก entry และทุกโมดูลผ่าน import map + null guard) | ดู `RELEASE_RECEIPT.json` | `verify:live` ทุกไฟล์ → `evidence/live-attestation.json` ใน bundle | smoke หลัง deploy บันทึกใน receipt |
| `01737ee` | 39808721711 · success · 22:51 น. | hash ของไฟล์ที่เปลี่ยนตรงก่อนตรวจ | คลิกพื้นที่ลายทแยงจริง, ตัวกรองเหลือ 0 → ดูพื้นที่ที่พบ |
| `e69d89f` | 39806788664 · success · 22:38 น. | hash ของไฟล์ที่เปลี่ยนตรงก่อนตรวจ | ชิป attribution ธีมมืด, 390 px, ใช้งานปกติพร้อมอ่าน console |
| `36645da` | 39806137328 · success · 22:34 น. | 398/398 | หน้าแรก, ตาราง + กราฟ (ธีมมืด), ข้อความยอดของสถานที่ |
| `d5d4c43` | 39801963634 · success · 22:08 น. | 398/398 | เดินครบทุก flow ครั้งแรก — พบประเด็นใน 5.3 |

เวลาเป็นเวลาไทย ข้ามการเทียบไบต์ของ tests/ scripts/ dotfiles และ package.json (ไม่ได้ส่งถึงผู้ใช้)

### 5.2 Chrome จริงของเจ้าของ (macOS, viewport 1710×822, DPR 2, tiles/basemap จริง)

Project evidence — ตรวจบนเว็บจริงด้วย Chrome ของผู้ใช้ ไม่ใช่ harness; ผลด้านล่างเป็นสถานะหลังแก้ (commit ในวงเล็บ):

| flow | ผลที่เห็น |
|---|---|
| เปิดหน้าแรก (`36645da`) | launch ready, preset city: zoom 13.33 · pitch 56 · bearing 28, โฟกัส 100204/101303/100403, มวลอาคารโหลดจริง, ป้าย 111.8 / 97.5 / 93.9 ตรงกับแผง, attribution อ่านได้เหนือถาด, ไม่มี scroll แนวนอน |
| แขวง → ร้าน (`d5d4c43`) | แขวงสี่แยกมหานาค 40 ร้าน · 111.8 ร้าน/ตร.กม. · อันดับ 1 จาก 273; ร้าน Hainan noodles Jae Wa - Jae Yong แสดงราคา/ช่วงราคา พิกัด tile z10/797/472 และที่มา |
| สถานที่ `?place=RV-02fbbcc675cf1548` (`e69d89f`) | มุมสถาปนิก pitch 75 · FOV 24 · zoom 17.6, อาคาร Central Pinklao สีน้ำเงิน + โลโก้เครือ, breadcrumb ประเทศไทย › กรุงเทพมหานคร › Central Pinklao, “ตัวเลขรวม 1 รายการที่เป็นชื่อสถานที่เอง (24,563 รีวิว)” |
| ธีม (`e69d89f`) | สลับ Light/Dark โดยไม่มี error; สีข้อมูลเหมือนเดิมทั้งสองธีม; ชิป attribution ธีมมืดพื้นเข้ม ตัวอักษรอ่อน ไอคอน (i) กลับสี |
| กราฟ (`d5d4c43`, ป้ายเขตแก้ใน `36645da`) | ความหนาแน่น (20/273 พื้นที่ ≥ 30 ร้าน), ประเภทร้าน (matrix 12 × 10, ศูนย์มีเส้นขอบศูนย์, legend 5 ระดับ), ระดับราคา (เฉพาะร้านที่ระบุราคา + “ไม่ระบุ” แยก) |
| ตาราง (`36645da`) | เรียงตามรีวิว 25 แถวต่อหน้า; เปิดพร้อมกราฟแล้วหัวตารางอยู่ในจอ (ขอบบน 60 ≥ ขอบแผนที่ 48) |
| ทั้งประเทศ zoom 6.6 (`d5d4c43`) | กรอบจังหวัดสี count, legend “จังหวัด · ร้านในชุดข้อมูล 1–8,817 … 35,269–44,086”, ป้ายกรุงเทพมหานคร 44,086 · สมุทรปราการ 11,505 · ปทุมธานี 1,999 |
| ปิด 3D (`d5d4c43`) | แผนผัง pitch 0, URL `view3d=0` |
| วิธีใช้ (`d5d4c43`) | dialog เปิด/ปิดได้ เนื้อหาตรงกับพฤติกรรมจริง |
| 390 px (`e69d89f`) | ตรวจผ่าน iframe 390×740 ที่ origin เดียวกันใน Chrome เดียวกัน (หน้าต่างอยู่โหมดเต็มจอ ปรับขนาดไม่ได้ จึงไม่ใช่อุปกรณ์มือถือจริง): หน้าแรก zoom 12.54 · pitch 56, ป้ายเฉพาะ 3 พื้นที่โฟกัส, attribution 624–682 อยู่เหนือถาด 692, legend 552–620 และการ์ด Aha 473–554 อยู่เหนือ attribution, ไม่มี scroll แนวนอน; สถานที่เปิด sheet + แผนผัง |
| คลิกพื้นที่ลายทแยงจริง (`01737ee`) | ตำบลราษฎร์นิยม (นนทบุรี): แผงบอก “ไม่มีข้อมูลร้านจากแหล่งข้อมูล” ไม่มีช่องตัวเลข 0 |
| ตัวกรองเหลือ 0 (`01737ee`) | KFC + แขวงสี่แยกมหานาค: ศูนย์ที่วัดได้ + “ตัวกรองเดียวกันพบ 328 ร้านในพื้นที่อื่น” → “ดูพื้นที่ที่พบ” กลับภาพรวม KFC (25 จาก 328 ร้านใน 3 พื้นที่) |
| console (`e69d89f`) | ใช้งานปกติ (หน้าแรก แขวง ร้าน กลับ 3D ธีม ค้นหา) ไม่มี error/warning — exception ที่เห็นเกิดหลังสคริปต์ตรวจลบ DOM ของหน้าเพื่อใส่ iframe เท่านั้น รุ่น 0.1.1 เพิ่ม null guard ให้ `bottomSpace`/`syncBottomPanel` |

### 5.3 สิ่งที่พบบนเว็บจริงและแก้แล้ว

| พบ | แก้ใน |
|---|---|
| attribution ของแผนที่ถูกถาดกราฟบัง (กฎ CSS ของ control แพ้ CSS ของ MapLibre ที่โหลดทีหลัง) และบนมือถือ legend ทับ attribution | `36645da` (INV21, AC23) |
| ตารางล้นเกินขอบบนของแผนที่เมื่อเปิดกราฟอยู่ | `36645da` |
| ป้ายเงียบ “ตลาดยอด 129” (ต่ำกว่า 30 ร้าน) แซงข้อค้นพบแรกบนแผนที่ | `36645da` (เรียงพื้นที่ที่ถึงเกณฑ์ก่อน) |
| ป้าย “112” กับแผง “111.8” ไม่ตรงกัน; ความหนาแน่นที่วัดได้ต่ำมากจะแสดง “0.0” | `36645da` (รูปแบบเดียว INV22) |
| ชื่อแขวงกับเขตติดกันในกราฟ (“สี่แยกมหานาคดุสิต”), หัวคอลัมน์ matrix ถูกตัด | `36645da` |
| ยอดรีวิวของสถานที่รวมแถวของห้างเอง (24,563 จาก 30,900) โดยไม่บอก | `36645da` (INV23) |
| ธีมมืด: ชิป attribution ขาวกับลิงก์สีอ่อน | `e69d89f` |
| คลิกพื้นที่ลายทแยงแล้วแผงแสดง “0 ร้าน · 0 ร้าน/ตร.กม.” (missing แสดงเป็นศูนย์) | `01737ee` (AC24) |

### 5.4 ข้อสังเกตและข้อจำกัดที่ยังอยู่

- มือถือขณะเปิดแผงข้อมูล attribution อยู่ใต้แผงจนกด “กลับไปแผนที่” (backlog N11)
- ยังไม่ได้ตรวจ: อุปกรณ์มือถือจริง (ตรวจ 390 px ด้วย iframe ใน Chrome desktop), Safari และ Firefox, screen reader, การเดินด้วยคีย์บอร์ดครบทุกจอบนเว็บจริง (เห็น focus ring บนปุ่มปิดตารางและปุ่มแผงแล้ว), เครือข่ายช้า/แผนที่ล้มบนเว็บจริง (ตรวจใน harness)
- GitHub Pages ส่ง cache ราว 10 นาที: ก่อน 0.1.1 มีเพียง entry ที่ติด tag โมดูลที่ import ต่อจึงอาจเป็นไฟล์รุ่นก่อนได้ (ระหว่างตรวจต้อง `fetch(url, {cache: 'reload'})`) — 0.1.1 ใส่ tag ให้ทุกโมดูลผ่าน import map และ `tests/release.test.js` กันลืม; ไฟล์ข้อมูลโหลดด้วย `cache: 'no-cache'` อยู่แล้ว
- Observed fact (ตรวจ 22 ต.ค. 2569): เว็บ CityMETER · Luxury Brands (`/luxurybrands/`) มีปัญหา attribution ถูกถาดกราฟบังแบบเดียวกัน (control bottom = 0px, จุดบน attribution เป็น `insight-heading`) — ไม่ได้แก้ในงานนี้
- 273 ในอันดับ (“อันดับ 1 จาก 273” = แขวง/ตำบลที่มี ≥ 30 ร้าน) เท่ากับจำนวนพื้นที่ไม่มีข้อมูล 273 โดยบังเอิญ ตรวจแล้วเป็นคนละชุด (308 พื้นที่มีข้อมูล: 273 ถึงเกณฑ์ + 35 ต่ำกว่าเกณฑ์)
