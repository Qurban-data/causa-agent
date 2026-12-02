// CAUSA_Pitch_Deck_V3.pptx — avadanlıq hekayəsi (Xətt-2 PET üfürmə maşını). Bütün rəqəmlər engine.js-dən.
// İşə salma: SITE_URL=https://... node pitch/v3/build_v3.js
const fs = require("fs"), path = require("path");
const pptxgen = require("/opt/npm-tools/node_modules/pptxgenjs");
const QR = require("./qr.json");
const HERE = __dirname, ROOT = path.join(HERE, "..", ".."), A = p => path.join(HERE, "..", "assets", p), M = p => path.join(HERE, "media", p);
global.window = global; require(path.join(ROOT, "data", "data.js")); const Engine = global.Engine || require(path.join(ROOT, "engine.js"));
const pkg = window.DATA.paketler.find(p => p.id === "esas"); const R = Engine.run(pkg), C = R.config, F = Engine.fmt;
const FO = C.fokus_avadanliq, cells = R.X.T.filter(c => c.xett === FO.xett), rate = c => c.br / (c.fakt + c.br);
const plan = cells.reduce((s, c) => s + c.plan, 0), fakt = cells.reduce((s, c) => s + c.fakt, 0), peak = cells.reduce((a, b) => (rate(b) > rate(a) ? b : a));
const main = R.ok.find(h => h.menbe !== "temir"), side = R.ok.find(h => h !== main), rej = R.hyps.filter(h => !h.ok);
const berpa = R.ok.reduce((s, h) => s + h.pay, 0), UNIT = C.gostericiler[C.esas_gosterici].vahid;
const iv = main.bad[0], kond = main.bad[1], symMax = main.symp.reduce((a, b) => (b.deyer > a.deyer ? b : a));
const rows = pkg.olcmeler.trim().split("\n").length - 1 + pkg.hadiseler.trim().split("\n").length - 1;
const D = (v, d) => String(+v.toFixed(d)).replace(".", ",");
const N = { drop: F.pct(1 - fakt / plan), lost: F.int(plan - fakt), peak: F.pct(rate(peak)), peakN: peak.novbe.toLocaleLowerCase("az"), norm: F.pct(peak.brMed),
  gun: C.biznes_ferziyyeleri.agentsiz_gun, p1: F.pct(main.pay), p2: F.pct(side.pay), pu: F.pct(R.izahsiz), berpaP: F.pct(berpa), berpaU: F.int(berpa * R.X.itki), rows: F.int(rows) };
const SITE = process.env.SITE_URL || "https://causa.vercel.app", SITE_L = SITE.replace(/^https?:\/\//, "");
const LI = "https://www.linkedin.com/in/qurban-recebov/";

const K = { ink: "141414", mute: "6C6C6C", line: "E6E6E1", soft: "F4F4F1", white: "FFFFFF", acc: "EA580C", accSoft: "FFF1E8", red: "DC2626", redSoft: "FEF2F2", green: "15803D", greenSoft: "EEFBF2" };
const FONT = "Arial";
const pres = new pptxgen(); pres.layout = "LAYOUT_WIDE"; pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "CAUSA — Sənaye Kök Səbəb Agenti"; pres.author = "Gurban Rajabov"; pres.company = "CAUSA";
const W = 13.333, H = 7.5;
pres.defineSlideMaster({ title: "LIGHT", background: { color: K.white }, objects: [
  { image: { path: A("../pptx/logo.png"), x: 0.55, y: 6.92, w: 0.3, h: 0.3 } },
  { text: { text: "CAUSA · Sənaye Kök Səbəb Agenti", options: { x: 0.92, y: 6.9, w: 5, h: 0.34, fontSize: 11, color: K.mute, fontFace: FONT, margin: 0 } } },
], slideNumber: { x: 12.3, y: 6.9, w: 0.5, h: 0.34, fontSize: 11, color: K.mute, fontFace: FONT, align: "right" } });
pres.defineSlideMaster({ title: "DARK", background: { color: K.ink } });

const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: FONT, color: K.ink, margin: 0, isTextBox: true, valign: "top" }, o));
const title = (s, kick, text) => { T(s, kick, { x: 0.6, y: 0.45, w: 12, h: 0.32, fontSize: 13, bold: true, color: K.acc, charSpacing: 2 }); T(s, text, { x: 0.6, y: 0.78, w: 12.1, h: 0.75, fontSize: 32, bold: true }); };
const card = (s, x, y, w, h, fill = K.soft) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.12 });
const qr = (s, mat, x, y, size, dark = K.ink, light = K.white) => {
  const n = mat.length, m = size / (n + 2); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, fill: { color: light }, line: { color: light }, rectRadius: 0.08 });
  mat.forEach((r, yy) => { let xx = 0; while (xx < n) { if (r[xx] === "1") { const x0 = xx; while (xx < n && r[xx] === "1") xx++; s.addShape(pres.shapes.RECTANGLE, { x: x + m * (x0 + 1), y: y + m * (yy + 1), w: m * (xx - x0) + 0.002, h: m + 0.002, fill: { color: dark }, line: { type: "none" } }); } else xx++; } });
};

// 1 — Başlıq
let s = pres.addSlide({ masterName: "DARK" });
s.addImage({ path: A("../pptx/logo.png"), x: 0.6, y: 0.55, w: 0.62, h: 0.62 });
T(s, "CAUSA", { x: 1.35, y: 0.58, w: 4, h: 0.6, fontSize: 26, bold: true, color: K.white, valign: "middle" });
T(s, "SƏNAYE 4.0 HAKATONU 2026 · ÇAĞIRIŞ 05", { x: 0.6, y: 1.9, w: 6, h: 0.3, fontSize: 13, bold: true, color: K.acc, charSpacing: 2 });
T(s, "Bir maşın.\nBir səhər.\n3 dəqiqə.", { x: 0.6, y: 2.3, w: 5.6, h: 2.6, fontSize: 50, bold: true, color: K.white, lineSpacingMultiple: 0.95 });
T(s, "Zavod KPI-ı düşəndə kök səbəbi sübutla tapan AI agent", { x: 0.6, y: 5.05, w: 5.4, h: 0.7, fontSize: 18, color: "BDBDBD" });
card(s, 6.45, 0.6, 6.3, 6.0, K.white); s.addImage({ path: M("hero.png"), x: 6.6, y: 0.9, w: 6.0, h: 5.4, sizing: { type: "contain", w: 6.0, h: 5.4 } });
T(s, "Gurban Rajabov · Data Analyst · Founder", { x: 0.6, y: 6.75, w: 5.5, h: 0.35, fontSize: 13, color: "9A9A9A" });
s.addNotes("Salam. Mən Gurban Rajabov. Bu, CAUSA-dır: zavodda KPI düşəndə kök səbəbi üç günə yox, üç dəqiqəyə tapan agent. Bu gün hər şeyi bir avadanlıq üzərində göstərəcəyəm — Xətt-2-nin PET üfürmə maşını.");

// 2 — Problem
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "PROBLEM", `Səhər 08:00 — Xətt-2 plandan ${N.drop} geri`);
const st = [[N.peak, `brak · ${N.peakN} növbəsi`, `norma ${N.norm}`, K.red, K.redSoft], [N.lost, `${UNIT} itki · bir gündə`, "Xətt-2 · 0,5 L PET", K.ink, K.soft], [`${N.gun} gün`, "Excel-də səbəb axtarışı", "bu müddətdə itki davam edir", K.acc, K.accSoft]];
st.forEach((v, i) => { const x = 0.6 + i * 4.1; card(s, x, 1.95, 3.85, 2.75, v[4]); T(s, v[0], { x: x + 0.35, y: 2.25, w: 3.3, h: 1.0, fontSize: 52, bold: true, color: v[3] }); T(s, v[1], { x: x + 0.35, y: 3.35, w: 3.3, h: 0.4, fontSize: 18, bold: true }); T(s, v[2], { x: x + 0.35, y: 3.85, w: 3.3, h: 0.4, fontSize: 15, color: K.mute }); });
T(s, "Direktorun 3 sualı:", { x: 0.6, y: 5.2, w: 3, h: 0.4, fontSize: 16, color: K.mute });
["Nə baş verdi?", "Niyə?", "Nə etməli?"].forEach((q, i) => { s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6 + i * 2.35, y: 5.7, w: 2.15, h: 0.62, fill: { color: K.ink }, line: { color: K.ink }, rectRadius: 0.31 }); T(s, q, { x: 0.6 + i * 2.35, y: 5.7, w: 2.15, h: 0.62, fontSize: 17, bold: true, color: K.white, align: "center", valign: "middle" }); });
s.addNotes(`Səhər saat səkkiz. Xətt-2 plandan ${N.drop} geri qalıb — bir gündə ${N.lost} ${UNIT}. Gecə növbəsində brak ${N.peak}, norma isə ${N.norm}. Adətən səbəb ${N.gun} gün Excel-də axtarılır və bu müddətdə itki davam edir. Direktorun üç sualı var: nə baş verdi, niyə, nə etməli.`);

// 3 — Fokus avadanlıq
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "FOKUS AVADANLIQ", "PET üfürmə maşını (SBM) · Xətt-2");
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.65, w: 12.1, h: 5.05, fill: { color: K.soft }, line: { color: K.line }, rectRadius: 0.1 }); s.addImage({ path: M("eq_wide.png"), x: 0.7, y: 1.72, w: 9.8, h: 4.9 });
[["1", "Preform", `IV ${D(iv.deyer, 3)}`], ["2", "İQ soba", "+4% gecə"], ["3", "Partlama", `${D(symMax.deyer, 1)}%`], ["4", "Brak", N.peak]].forEach((p, i) => { const y = 1.95 + i * 1.15;
  s.addShape(pres.shapes.OVAL, { x: 10.75, y, w: 0.42, h: 0.42, fill: { color: i === 1 ? K.acc : K.red }, line: { type: "none" } }); T(s, p[0], { x: 10.75, y, w: 0.42, h: 0.42, fontSize: 13, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, p[1], { x: 11.3, y: y - 0.04, w: 1.35, h: 0.3, fontSize: 13, color: K.mute }); T(s, p[2], { x: 11.3, y: y + 0.26, w: 1.35, h: 0.4, fontSize: 17, bold: true, color: i === 1 ? K.acc : K.red }); });
s.addNotes("Bu, fokus avadanlığımızdır: PET üfürmə maşını. Dörd nöqtə: preform girişi, İQ soba, üfürmə çarxı və brak çıxışı. Ekranda hər rəqəm zavodun öz CSV qeydindən gəlir — sensor tələb olunmur.");

// 4 — Necə işləyir
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "NECƏ İŞLƏYİR", "2 CSV fayl → 4 agent → 3 cavab");
card(s, 0.6, 1.95, 3.0, 3.9); T(s, "GİRİŞ", { x: 0.9, y: 2.2, w: 2.5, h: 0.3, fontSize: 12, bold: true, color: K.mute, charSpacing: 2 });
[["olcmeler.csv", "istehsal · brak · dayanma"], ["hadiseler.csv", "təmir · xammal · keyfiyyət"]].forEach((f, i) => { card(s, 0.85, 2.65 + i * 1.3, 2.5, 1.1, K.white); T(s, f[0], { x: 1.05, y: 2.82 + i * 1.3, w: 2.2, h: 0.35, fontSize: 16, bold: true }); T(s, f[1], { x: 1.05, y: 3.2 + i * 1.3, w: 2.2, h: 0.35, fontSize: 12, color: K.mute }); });
const ag = [["01", "Aşkarlayıcı", "anomaliyanı tapır"], ["02", "Müstəntiq", "fərziyyə + sübut"], ["03", "Skeptik", "zəifi rədd edir"], ["04", "Əməliyyat", "tapşırıq + məsul"]];
ag.forEach((a, i) => { const y = 1.95 + i * 1.0; s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.15, y, w: 4.4, h: 0.82, fill: { color: i === 2 ? K.accSoft : K.white }, line: { color: i === 2 ? K.acc : K.line, width: 1 }, rectRadius: 0.12 });
  s.addShape(pres.shapes.OVAL, { x: 4.33, y: y + 0.16, w: 0.5, h: 0.5, fill: { color: i === 2 ? K.acc : K.ink }, line: { type: "none" } }); T(s, a[0], { x: 4.33, y: y + 0.16, w: 0.5, h: 0.5, fontSize: 13, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, a[1], { x: 5.0, y: y + 0.12, w: 3.4, h: 0.32, fontSize: 17, bold: true }); T(s, a[2], { x: 5.0, y: y + 0.45, w: 3.4, h: 0.28, fontSize: 13, color: K.mute }); });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.7, y: 3.7, w: 0.35, h: 0.35, fill: { color: K.mute }, line: { type: "none" } }); s.addShape(pres.shapes.RIGHT_ARROW, { x: 8.65, y: 3.7, w: 0.35, h: 0.35, fill: { color: K.mute }, line: { type: "none" } });
card(s, 9.1, 1.95, 3.6, 3.9, K.ink); T(s, "ÇIXIŞ", { x: 9.4, y: 2.2, w: 3, h: 0.3, fontSize: 12, bold: true, color: "9A9A9A", charSpacing: 2 });
["1  Nə baş verdi?", "2  Niyə? (pay %)", "3  Nə etməli? (məsul)"].forEach((q, i) => T(s, q, { x: 9.4, y: 2.7 + i * 0.75, w: 3.1, h: 0.5, fontSize: 18, bold: true, color: K.white }));
[[N.rows, "sətir skan"], ["0", "LLM · halüsinasiya yox"], ["1 klik", "rəqəm → xam CSV sətri"]].forEach((v, i) => { const x = 0.6 + i * 4.1; T(s, v[0], { x, y: 6.05, w: 1.7, h: 0.55, fontSize: 28, bold: true, color: K.acc }); T(s, v[1], { x: x + 1.75, y: 6.15, w: 2.3, h: 0.4, fontSize: 14, color: K.mute, valign: "middle" }); });
s.addNotes("Giriş — zavodda onsuz da olan iki fayl. Dörd agent ardıcıl işləyir; ən vacibi Skeptikdir: zəif fərziyyələri keçmiş datayla rədd edir. LLM yoxdur, ona görə də halüsinasiya yoxdur: hər rəqəm bir klikdə xam CSV sətrinə bağlıdır.");

// 5 — Sübut
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "NİYƏ?", `İtkinin ${N.p1}-i bir preform partiyasındandır`);
s.addChart(pres.charts.BAR, [{ name: "Pay", labels: [main.ad, side.ad, "İzah olunmur"], values: [main.pay * 100, side.pay * 100, R.izahsiz * 100] }], {
  x: 0.5, y: 1.85, w: 6.4, h: 3.6, barDir: "bar", chartColors: [K.red, K.acc, "B5B5B0"], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0\"%\"", dataLabelFontSize: 16, dataLabelFontBold: true, dataLabelColor: K.ink,
  catAxisLabelFontSize: 15, catAxisLabelColor: K.ink, catAxisOrientation: "maxMin", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, valAxisMaxVal: 75, barGapWidthPct: 45, catAxisLineShow: false });
const ev = [[`IV ${D(iv.deyer, 3)}`, `norma ≥ ${D(iv.norma_min, 2)}`], [`Kondisiya ${kond.deyer} saat`, `norma ≥ ${kond.norma_min} saat`], [`Partlama testi ${D(symMax.deyer, 1)}%`, `norma ≤ ${D(symMax.norma_max, 0)}%`]];
T(s, `SÜBUT · ${main.obyekt}`, { x: 7.4, y: 1.9, w: 5, h: 0.3, fontSize: 12, bold: true, color: K.mute, charSpacing: 2 });
ev.forEach((e, i) => { card(s, 7.4, 2.3 + i * 0.95, 5.3, 0.8, K.redSoft); T(s, e[0], { x: 7.65, y: 2.3 + i * 0.95, w: 3.2, h: 0.8, fontSize: 19, bold: true, color: K.red, valign: "middle" }); T(s, e[1], { x: 10.6, y: 2.3 + i * 0.95, w: 1.95, h: 0.8, fontSize: 14, color: K.mute, valign: "middle", align: "right" }); });
T(s, "SKEPTİK RƏDD ETDİ", { x: 0.6, y: 5.7, w: 4, h: 0.3, fontSize: 12, bold: true, color: K.mute, charSpacing: 2 });
rej.forEach((h, i) => { card(s, 0.6 + i * 3.0, 6.05, 2.8, 0.55); T(s, h.ad, { x: 0.6 + i * 3.0, y: 6.05, w: 2.8, h: 0.55, fontSize: 14, color: K.mute, strike: "sngStrike", align: "center", valign: "middle" }); });
card(s, 9.9, 5.55, 2.8, 1.05, K.accSoft); T(s, "Presedent 20 okt", { x: 10.1, y: 5.65, w: 2.5, h: 0.35, fontSize: 14, bold: true, color: K.acc }); T(s, "eyni maşın · həll: soba +4%", { x: 10.1, y: 6.0, w: 2.5, h: 0.5, fontSize: 13, color: K.ink });
s.addNotes(`Səbəb sübutludur. İtkinin ${N.p1}-i P05-088 preform partiyasıdır: özlülük ${D(iv.deyer, 3)}, norma ${D(iv.norma_min, 2)}-dən aşağı; kondisiya ${kond.deyer} saat, 24 əvəzinə. Partlama testi ${D(symMax.deyer, 1)}%. ${N.p2} etiket maşını dayanmasıdır. ${N.pu} izah olunmur — bunu açıq deyirik. Gecə növbəsi və temperatur bəhanələrini Skeptik keçmiş datayla rədd edib. 20 oktyabrda eyni maşında eyni hal olub.`);

// 6 — Canlı demo + nə etməli
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "CANLI DEMO", "Nə etməli — və nə qayıdır");
s.addMedia({ type: "video", path: M("demo.mp4"), cover: "data:image/png;base64," + fs.readFileSync(M("poster.png")).toString("base64"), x: 0.6, y: 1.75, w: 7.6, h: 4.275 });
R.tasks.slice(0, 3).forEach((k, i) => { const y = 1.75 + i * 1.05; card(s, 8.55, y, 4.15, 0.9); s.addShape(pres.shapes.OVAL, { x: 8.72, y: y + 0.22, w: 0.46, h: 0.46, fill: { color: K.ink }, line: { type: "none" } }); T(s, String(i + 1), { x: 8.72, y: y + 0.22, w: 0.46, h: 0.46, fontSize: 14, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, String(k.t).split(/[;:(]/)[0].trim(), { x: 9.35, y: y + 0.1, w: 3.25, h: 0.45, fontSize: 14, bold: true, valign: "middle" }); T(s, `${k.w} · ${k.d}`, { x: 9.35, y: y + 0.55, w: 3.25, h: 0.28, fontSize: 11, color: K.mute }); });
card(s, 8.55, 4.98, 4.15, 1.05, K.greenSoft); T(s, `+${N.berpaU}`, { x: 8.8, y: 5.05, w: 2.6, h: 0.6, fontSize: 30, bold: true, color: K.green }); T(s, `${UNIT}/gün bərpa · ${N.berpaP}`, { x: 8.8, y: 5.6, w: 3.8, h: 0.35, fontSize: 13, color: K.green });
T(s, `Demo: ${SITE_L}`, { x: 0.6, y: 6.15, w: 7.6, h: 0.35, fontSize: 13, color: K.mute, hyperlink: { url: SITE } });
s.addNotes(`Canlı demoda dashboard-dan avadanlığa, AI araşdırmaya və 3D simulyasiyaya keçirik. Üç tapşırıq məsul şəxs və müddətlə gəlir: partiyanı ayır, soba profilini gecə üçün +4% artır, qəbulda normaya nəzarət et. Nəticə: gündə ${N.berpaU} ${UNIT} geri qayıdır.`);

// 7 — Qiymətləndirmə meyarları
s = pres.addSlide({ masterName: "LIGHT" });
title(s, "QİYMƏTLƏNDİRMƏ", "Hər meyar üçün sübut");
const cr = [["Çağırışa uyğunluq", "Çağırış 05-in 3 sualı: nə baş verdi · niyə · nə etməli", "3/3"], ["İnnovasiya", "Skeptik agent bəhanələri rədd edir; izah olunmayan pay açıq göstərilir", N.pu], ["Texniki icra", `İşləyən, deploy olunmuş prototip · ${N.rows} sətir · serversiz, offline`, "LIVE"], ["Biznes dəyəri", "Sensor tələb etmir; pilot 30 gün, 1-ci həftə Excel ilə qoşulma", `+${N.berpaU}`], ["Miqyaslanma", "Qablaşdırma · kimya · sement — kod dəyişmədən, yalnız config", "3 sahə"]];
cr.forEach((c, i) => { const y = 1.8 + i * 0.95; card(s, 0.6, y, 12.1, 0.8); s.addShape(pres.shapes.OVAL, { x: 0.8, y: y + 0.2, w: 0.4, h: 0.4, fill: { color: K.green }, line: { type: "none" } }); T(s, "✓", { x: 0.8, y: y + 0.2, w: 0.4, h: 0.4, fontSize: 14, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, c[0], { x: 1.4, y, w: 3.0, h: 0.8, fontSize: 17, bold: true, valign: "middle" }); T(s, c[1], { x: 4.4, y, w: 6.2, h: 0.8, fontSize: 15, color: K.ink, valign: "middle" }); T(s, c[2], { x: 10.6, y, w: 1.9, h: 0.8, fontSize: 20, bold: true, color: K.acc, align: "right", valign: "middle" }); });
s.addNotes("Qiymətləndirmə meyarlarının hər biri üçün sübut: çağırışın üç sualı cavablanır; Skeptik agent və izah olunmayan payın açıq göstərilməsi yenilikdir; prototip işləyir və deploy olunub; sensor tələb etmir; eyni kod üç sahədə işləyir.");

// 8 — Bağlanış + QR
s = pres.addSlide({ masterName: "DARK" });
T(s, "Səhər soruşun —\nCAUSA 3 dəqiqədə\ncavab verir.", { x: 0.6, y: 0.9, w: 7, h: 2.9, fontSize: 42, bold: true, color: K.white });
T(s, "Pilot üçün 1 zavod axtarıram · 30 gün", { x: 0.6, y: 4.0, w: 7, h: 0.5, fontSize: 20, color: K.acc, bold: true });
T(s, "Gurban Rajabov · Data Analyst · Founder of CAUSA\nqrecebov768@gmail.com · +994 70 528 78 45", { x: 0.6, y: 4.8, w: 7, h: 0.9, fontSize: 15, color: "BDBDBD" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.25, w: 2.9, h: 0.7, fill: { color: K.white }, line: { color: K.white }, rectRadius: 0.35 }); s.addImage({ path: A("logo_4sim.png"), x: 0.85, y: 6.35, w: 0.9, h: 0.5 }); s.addImage({ path: A("logo_supvc.png"), x: 1.85, y: 6.35, w: 1.48, h: 0.5 });
qr(s, QR.site, 8.0, 1.0, 3.2); T(s, "Canlı demo", { x: 8.0, y: 4.35, w: 3.2, h: 0.35, fontSize: 16, bold: true, color: K.white, align: "center" }); T(s, SITE_L, { x: 7.6, y: 4.72, w: 4.0, h: 0.35, fontSize: 13, color: "BDBDBD", align: "center", hyperlink: { url: SITE } });
qr(s, QR.li, 11.55, 1.0, 1.35); T(s, "LinkedIn", { x: 11.4, y: 2.45, w: 1.65, h: 0.3, fontSize: 12, color: "BDBDBD", align: "center", hyperlink: { url: LI } });
s.addNotes("Səhər soruşun — CAUSA üç dəqiqədə cavab verir. Pilot üçün bir zavod axtarıram. QR kodla canlı demonu telefonunuzda açın. Təşəkkür edirəm.");

const OUT = process.argv[2] || path.join(ROOT, "CAUSA_Pitch_Deck_V3.pptx");
pres.writeFile({ fileName: OUT }).then(f => console.log("yazıldı:", f, JSON.stringify(N)));
