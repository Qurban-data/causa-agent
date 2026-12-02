// CAUSA_Pitch_Deck.pptx (V2) — 8 native, editable slides. Figures are computed here by running engine.js on data.js.
const fs = require("fs"), path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(path.join(__dirname, "apply_theme.js"));

const HERE = __dirname, PITCH = path.join(HERE, ".."), ROOT = path.join(PITCH, "..");
global.window = global; require(path.join(ROOT, "data", "data.js")); const Eng = require(path.join(ROOT, "engine.js")); const Engine = global.Engine || Eng;
const P = {}; for (const p of window.DATA.paketler) { const R = Engine.run(p), C = R.config, rc = R.recompute(C.xercler, C.biznes_ferziyyeleri); P[p.id] = { R, C, rc }; }
const F = Engine.fmt, A = P.esas, s = A.rc.startap, UNIT = id => P[id].C.gostericiler[P[id].C.esas_gosterici].vahid;
const share = R => R.ok.reduce((a, h) => a + h.pay, 0);
const GUN = A.C.biznes_ferziyyeleri.agentsiz_gun, gz = A.R.log.find(l => l.kind === "gizli"), gzc = gz && A.R.X.T.find(x => x.key === gz.cell);
const N = { dusme: F.pct(-A.R.X.dusme), berpa: F.pct(share(A.R)), itkiU: F.int(A.R.X.itki), saat: F.int(A.R.X.itki / 24), gecikme: F.int(A.R.X.itki * GUN),
  dt: gzc ? F.int(gzc.dt) : "—", berpaU: F.int(share(A.R) * A.R.X.itki), cost: F.int(s.illik_xerc + A.C.biznes_ferziyyeleri.qurulum), illik: F.int(s.illik_qenaet),
  roi: F.dec(s.roi_x, 1), payback: F.int(s.geri_odenme_gun), hadise: F.int(s.hadise_qenaet) };
const fillKeys = { dusme: F.pct(A.R.X.dusme), itkiU: N.itkiU, unit: UNIT("esas"), saat: N.saat, gecikme: N.gecikme, gun: GUN, berpa: N.berpa, pay1: F.pct(A.R.ok[0].pay), pay2: F.pct(A.R.ok[1].pay),
  sebeb1: A.R.ok[0].ad, sebeb2: A.R.ok[1].ad.toLocaleLowerCase("az"), izahsiz: F.pct(A.R.izahsiz), dt: N.dt, carbexU: F.int(P.carbex.R.X.itki), xerc: N.cost, illik: N.illik, roi: N.roi, payback: N.payback, berpaU: N.berpaU };
const S = JSON.parse(fs.readFileSync(path.join(PITCH, "script_v2.json"), "utf8")).slides;
const OUT = process.argv[2] || path.join(ROOT, "CAUSA_Pitch_Deck.pptx");
const AS = p => path.join(PITCH, "assets", p), V2 = p => path.join(PITCH, "assets", "v2", p);

const THEME = { name: "CAUSA Loopo", headFontFace: "Geist", bodyFontFace: "Geist",
  colors: { dk1: "141414", lt1: "FFFFFF", dk2: "6C6C6C", lt2: "F7F7F5", accent1: "EA580C", accent2: "141414", accent3: "F97316", accent4: "15803D", accent5: "DC2626", accent6: "8E8E8E", hlink: "C2410C", folHlink: "C2410C" } };
const K = { bg: "F7F7F5", card: "FFFFFF", line: "EAEAE5", soft: "F6F6F3", ink: "141414", mute: "6C6C6C", ink2: "3F3F3F", acc: "EA580C", accT: "C2410C", accSoft: "FFF4ED", accLine: "FED7AA",
  red: "DC2626", redSoft: "FEF2F2", green: "15803D", greenSoft: "F0FDF4", greenLine: "BBF7D0", track: "F1F1EC" };
const FONT = "Geist", DEMO = "CAUSA_tek_fayl.html", LI = "https://www.linkedin.com/in/qurban-recebov/", LI_LABEL = "linkedin.com/in/qurban-recebov · Gurban Rajabov";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "CAUSA — Sənaye Kök Səbəb Agenti"; pres.subject = "Sənaye 4.0 Hakatonu 2026 · Pitch"; pres.author = "Gurban Rajabov · Data Analyst · Founder of CAUSA"; pres.company = "CAUSA";
pres.defineSlideMaster({ title: "CAUSA_CONTENT", background: { color: K.bg }, objects: [
  { image: { path: AS("logo_4sim.png"), x: 0.78, y: 6.8, w: 0.6, h: 0.334 } },
  { line: { x: 1.52, y: 6.83, w: 0, h: 0.28, line: { color: K.line, width: 1 } } },
  { image: { path: AS("logo_supvc.png"), x: 1.66, y: 6.8, w: 0.986, h: 0.334 } },
  { text: { text: "Gurban Rajabov · Data Analitik · CAUSA müəllifi", options: { x: 4.17, y: 6.77, w: 5, h: 0.4, fontFace: FONT, fontSize: 11, color: K.mute, align: "center", valign: "middle", margin: 0 } } } ] });

const txt = (sl, t, o) => sl.addText(t, Object.assign({ isTextBox: true, fontFace: FONT, color: K.ink, margin: 0, valign: "top" }, o));
const card = (sl, x, y, w, h, o = {}) => sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r ?? 0.16, fill: { color: o.fill || K.card }, line: { color: o.line || K.line, width: o.lw || 0.75 },
  shadow: o.noShadow ? undefined : { type: "outer", color: "000000", opacity: 0.06, blur: 3, offset: 1, angle: 90 }, objectName: o.name });
const pill = (sl, x, y, w, h, fill, line) => sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: h / 2, fill: { color: fill }, line: line ? { color: line, width: 0.75 } : { type: "none" } });
const header = (sl, k, t, w = 11) => { txt(sl, k.toUpperCase(), { x: 0.6, y: 0.45, w: 6, h: 0.3, fontSize: 11, bold: true, color: K.accT, charSpacing: 3 });
  txt(sl, t, { x: 0.6, y: 0.78, w, h: 0.95, fontSize: 28, bold: true, valign: "middle", fit: "shrink" }); };
const counter = (sl, i) => txt(sl, `${String(i).padStart(2, "0")} / 08`, { x: 11.13, y: 6.77, w: 1.6, h: 0.4, fontSize: 12, bold: true, align: "right", valign: "middle" });
const notes = (sl, i) => sl.addNotes(`[${S[i - 1].t}]\n` + S[i - 1].s.replace(/\{(\w+)\}/g, (m, k) => fillKeys[k] ?? m));
const shot = (sl, file, x, y, w, alt, h) => { h = h || w * 9 / 16; card(sl, x - 0.04, y - 0.04, w + 0.08, h + 0.08, { r: 0.1 });
  sl.addImage({ path: V2(file), x, y, w, h, altText: alt, sizing: h !== w * 9 / 16 ? { type: "crop", w, h } : undefined }); return h; };
const fact = (sl, x, y, w, h, big, small, kind) => { const f = kind === "g" ? K.greenSoft : K.card, l = kind === "g" ? K.greenLine : K.line, c = kind === "r" ? K.red : kind === "g" ? K.green : kind === "o" ? K.accT : K.ink;
  card(sl, x, y, w, h, { fill: f, line: l }); txt(sl, big, { x: x + 0.22, y: y + 0.14, w: w - 0.4, h: h * 0.5, fontSize: 28, bold: true, color: c, valign: "middle" });
  txt(sl, small, { x: x + 0.22, y: y + h * 0.58, w: w - 0.4, h: h * 0.32, fontSize: 12, color: K.mute, valign: "middle" }); };
const cta = sl => { pill(sl, 10.33, 0.5, 2.4, 0.5, K.ink); txt(sl, "Canlı Demoya Keç →", { x: 10.33, y: 0.5, w: 2.4, h: 0.5, fontSize: 13, bold: true, color: "FFFFFF", align: "center", valign: "middle", hyperlink: { url: DEMO } }); };

// 1
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  sl.addImage({ path: path.join(HERE, "logo.png"), x: 0.6, y: 1.05, w: 0.9, h: 0.9, altText: "CAUSA logo" });
  txt(sl, "CAUSA", { x: 1.68, y: 0.98, w: 4.5, h: 1.05, fontSize: 60, bold: true, valign: "middle" });
  txt(sl, [{ text: "Zavodda itkinin əsl səbəbini " }, { text: "3 günə yox, 3 dəqiqəyə", options: { color: K.accT } }, { text: " tapan sistem" }],
    { x: 0.6, y: 2.35, w: 5.9, h: 1.9, fontSize: 32, bold: true, valign: "top", lineSpacingMultiple: 1.0 });
  [[N.dusme, "istehsal düşdü", K.red, 1.75], [N.berpa, "dərhal bərpa", K.green, 1.75], ["3", "sənaye · 1 sistem", K.ink, 1.9]].reduce((x, [b, t, c, w]) => {
    card(sl, x, 4.6, w, 1.05); txt(sl, b, { x: x + 0.18, y: 4.68, w: w - 0.3, h: 0.55, fontSize: 24, bold: true, color: c, valign: "middle" });
    txt(sl, t, { x: x + 0.18, y: 5.24, w: w - 0.3, h: 0.3, fontSize: 11, color: K.mute }); return x + w + 0.15; }, 0.6);
  shot(sl, "dash_light.jpg", 6.85, 1.3, 5.9, "CAUSA Rəhbər Dashboard-u");
  counter(sl, 1); notes(sl, 1); }

// 2
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  txt(sl, "PROBLEM", { x: 0.6, y: 0.45, w: 6, h: 0.3, fontSize: 11, bold: true, color: K.accT, charSpacing: 3 });
  txt(sl, "Hər gecikən saat zavoda minlərlə məhsul itkisi yaradır", { x: 0.6, y: 0.78, w: 6.3, h: 1.3, fontSize: 28, bold: true, valign: "middle" });
  txt(sl, [{ text: `≈ ${N.saat}`, options: { fontSize: 60, bold: true, color: K.red } }, { text: `  ${UNIT("esas")} / saat`, options: { fontSize: 18, bold: true } }], { x: 0.6, y: 2.35, w: 6.4, h: 1.2, valign: "middle" });
  txt(sl, `AquaLine nümunəsi · gündə ${N.itkiU} ${UNIT("esas")}`, { x: 0.6, y: 3.6, w: 6.2, h: 0.35, fontSize: 14, color: K.mute });
  [["08:00", "Göstərici düşür", true], ["10:30", "İclas: fərziyyələr"], ["Gün 2–3", "Səbəb Excel-də"]].forEach(([a, b, hot], i) => { const x = 0.6 + i * 2.1;
    card(sl, x, 4.3, 1.95, 1.0, { line: hot ? K.red : K.line, lw: hot ? 1.5 : 0.75 }); txt(sl, a, { x: x + 0.18, y: 4.42, w: 1.7, h: 0.3, fontSize: 14, bold: true, color: hot ? K.red : K.accT });
    txt(sl, b, { x: x + 0.18, y: 4.76, w: 1.7, h: 0.4, fontSize: 12, color: K.ink2 }); });
  card(sl, 7.3, 0.85, 5.43, 5.45, { name: "Qrafik" });
  txt(sl, "İstehsal · son 14 gün", { x: 7.6, y: 1.05, w: 3.5, h: 0.3, fontSize: 12, color: K.mute });
  txt(sl, N.dusme, { x: 7.6, y: 1.35, w: 4.5, h: 0.85, fontSize: 44, bold: true, color: K.red, valign: "middle" });
  const rows = A.R.kpi[A.C.esas_gosterici].slice(-14), mon = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"];
  const labels = rows.map(r => { const [, m, d] = r.tarix.split("-"); return `${+d} ${mon[+m - 1]}`; });
  sl.addChart(pres.charts.LINE, [{ name: "Faktiki", labels, values: rows.map(r => Math.round(r.v)) }, { name: "Gözlənilən", labels, values: rows.map(r => Math.round(r.gozlenen || r.v)) }],
    { x: 7.45, y: 2.25, w: 5.15, h: 2.85, chartColors: ["F97316", "B5B5AE"], lineSize: 2.5, lineDataSymbol: "none", showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: K.mute,
      catAxisLabelColor: K.mute, valAxisLabelColor: K.mute, catAxisLabelFontSize: 9, valAxisLabelFontSize: 9, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", valAxisLabelFormatCode: "#,##0",
      valAxisMinVal: 300000, catAxisLabelFrequency: 3, valGridLine: { color: "EFEFEA", size: 0.75 }, catGridLine: { style: "none" }, catAxisLineShow: false, valAxisLineShow: false });
  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.6, y: 5.3, w: 4.85, h: 0.75, rectRadius: 0.12, fill: { color: K.redSoft }, line: { type: "none" } });
  txt(sl, `${GUN} gün gecikmə =`, { x: 7.8, y: 5.3, w: 2.4, h: 0.75, fontSize: 13, color: K.ink2, valign: "middle" });
  txt(sl, `${N.gecikme} ${UNIT("esas")}`, { x: 10.0, y: 5.3, w: 2.3, h: 0.75, fontSize: 20, bold: true, color: K.red, align: "right", valign: "middle" });
  counter(sl, 2); notes(sl, 2); }

// 3
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  header(sl, "Necə qoşulur", "Sensorsuz işləyir — hətta 20 illik köhnə avadanlıqlarda belə");
  const st = [["01", "Mövcud Excel / CSV", "Sensor tələb etmir"], ["02", "Köhnə dəzgaha QR kart", "Usta 15 saniyədə 3 rəqəm yazır"], ["03", "4 agent yoxlayır", "Tapır · araşdırır · şübhə edir · hesablayır"], ["04", "Səhər 08:00 hesabatı", "Səbəb + tapşırıq + məsul"]];
  st.forEach(([n, b, t], i) => { const x = 0.6 + (i % 2) * 3.35, y = 2.0 + Math.floor(i / 2) * 2.2, leg = i === 1;
    card(sl, x, y, 3.2, 2.0, { line: leg ? K.acc : K.line, lw: leg ? 2 : 0.75, name: `Addım ${n}` });
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.22, y: y + 0.22, w: 0.6, h: 0.6, rectRadius: 0.14, fill: { color: K.accSoft }, line: { type: "none" } });
    txt(sl, n, { x: x + 0.22, y: y + 0.22, w: 0.6, h: 0.6, fontSize: 14, bold: true, color: K.accT, align: "center", valign: "middle" });
    txt(sl, b, { x: x + 0.22, y: y + 0.95, w: 2.8, h: 0.4, fontSize: 16, bold: true });
    txt(sl, t, { x: x + 0.22, y: y + 1.35, w: 2.8, h: 0.5, fontSize: 12, color: K.mute });
    if (leg) { pill(sl, x + 1.9, y + 0.3, 1.12, 0.3, K.card, K.mute); txt(sl, "Manual / Proxy", { x: x + 1.9, y: y + 0.3, w: 1.12, h: 0.3, fontSize: 9, bold: true, color: K.ink2, align: "center", valign: "middle" }); } });
  card(sl, 7.55, 2.3, 5.18, 2.87, { r: 0.1 }); sl.addImage({ path: V2("legacy_light.jpg"), x: 7.59, y: 2.34, w: 5.1, h: 2.79, altText: "Köhnə avadanlıq adapteri" });
  counter(sl, 3); notes(sl, 3); }

// 4
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  header(sl, "Rəhbər üçün", "Rəhbər Dashboard-u: 3 saniyədə itki və bərpa planı", 9.5); cta(sl);
  shot(sl, "dash_light.jpg", 0.6, 1.95, 8.0, "Rəhbər Dashboard-u");
  fact(sl, 8.95, 1.95, 3.78, 1.38, N.dusme, `istehsal · ${N.itkiU} ${UNIT("esas")}`, "r");
  fact(sl, 8.95, 3.5, 3.78, 1.38, `${N.dt} dəq`, "gizli dayanma", "o");
  fact(sl, 8.95, 5.06, 3.78, 1.38, N.berpa, "dərhal bərpa olunur", "g");
  counter(sl, 4); notes(sl, 4); }

// 5
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  header(sl, "Yeni · 3D", "3D Rəqəmsal Əkiz: Toxun, temperaturu gör, həlli simulyasiya et", 9.5); cta(sl);
  [["twin_now_light.jpg", "Cari vəziyyət", K.ink], ["twin_sim_light.jpg", "Simulyasiya", K.green]].forEach(([f, l, c], i) => { const x = 0.6 + i * 6.15;
    shot(sl, f, x, 1.95, 5.98, `3D Digital Twin — ${l}`); pill(sl, x + 0.15, 2.1, 1.55, 0.36, c); txt(sl, l, { x: x + 0.15, y: 2.1, w: 1.55, h: 0.36, fontSize: 11, bold: true, color: "FFFFFF", align: "center", valign: "middle" }); });
  const hy = A.R.hyps.find(h => h.tip === "serait");
  fact(sl, 0.6, 5.5, 3.95, 1.0, hy && !hy.ok ? "Xeyr" : "Bəli", "temperatur səbəb deyil — yoxlandı");
  fact(sl, 4.69, 5.5, 3.95, 1.0, "1 klik", "«Niyə düşdü?» — cavab dərhal", "o");
  fact(sl, 8.78, 5.5, 3.95, 1.0, `+${N.berpaU}`, `${UNIT("esas")} / gün bərpa`, "g");
  counter(sl, 5); notes(sl, 5); }

// 6
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  header(sl, "Sübut", "Sübutlu Kök Səbəb: Boş bəhanələri rədd edir, bilmədiyini uydurmur");
  card(sl, 0.6, 1.95, 5.9, 3.4, { name: "Paylar" });
  const rows = A.R.ok.map((h, i) => [h.ad, F.pct(h.pay), h.pay, i ? K.ink : K.acc]).concat([["İzah olunmur — uydurulmur", F.pct(A.R.izahsiz), A.R.izahsiz, null]]);
  rows.forEach(([ad, p, v, c], i) => { const y = 2.2 + i * 1.0, tw = 5.3;
    txt(sl, ad, { x: 0.9, y, w: 3.8, h: 0.4, fontSize: 15, bold: true, color: c ? K.ink : K.mute, valign: "middle" });
    txt(sl, p, { x: 4.6, y: y - 0.03, w: 1.6, h: 0.45, fontSize: 24, bold: true, color: c ? K.ink : K.mute, align: "right", valign: "middle" });
    pill(sl, 0.9, y + 0.52, tw, 0.17, K.track);
    if (c) pill(sl, 0.9, y + 0.52, Math.max(0.17, tw * v), 0.17, c); else sl.addImage({ path: path.join(HERE, "hatch.png"), x: 0.9, y: y + 0.52, w: tw, h: tw / 40, altText: "İzah olunmur" }); });
  card(sl, 6.85, 1.91, 5.88, 2.55, { r: 0.1 }); sl.addImage({ path: V2("result_light.jpg"), x: 6.89, y: 1.95, w: 5.8, h: 2.47, sizing: { type: "crop", w: 5.8, h: 2.47 }, altText: "Nəticə ekranı" });
  txt(sl, "RƏDD EDİLƏN BƏHANƏLƏR", { x: 6.85, y: 4.65, w: 5, h: 0.3, fontSize: 10.5, bold: true, color: K.mute, charSpacing: 2 });
  A.R.hyps.filter(h => !h.ok).reduce((x, h) => { const w = Math.min(2.3, 0.2 + h.ad.length * 0.085);
    pill(sl, x, 5.0, w, 0.38, K.card, K.line); txt(sl, h.ad, { x, y: 5.0, w, h: 0.38, fontSize: 10.5, bold: true, color: K.ink2, align: "center", valign: "middle", strike: "sngStrike" }); return x + w + 0.12; }, 6.85);
  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.85, y: 5.6, w: 5.88, h: 0.6, rectRadius: 0.12, fill: { color: K.accSoft }, line: { color: K.accLine, width: 0.75 } });
  pill(sl, 7.05, 5.74, 0.8, 0.32, K.acc); txt(sl, "1 klik", { x: 7.05, y: 5.74, w: 0.8, h: 0.32, fontSize: 10.5, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  txt(sl, "Hər rəqəm → xam CSV sətri", { x: 8.0, y: 5.6, w: 4.5, h: 0.6, fontSize: 14, bold: true, valign: "middle" });
  counter(sl, 6); notes(sl, 6); }

// 7
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  header(sl, "3 sənaye · pilot", "Eyni sistem: Qablaşdırma, Kimya və Sement zavodlarında");
  const ind = [["esas", "AquaLine", "Qablaşdırma", "dash_light.jpg"], ["carbex", "Carbex", "Kimya · karbamid", "dash_carbex.jpg"], ["klinkertech", "KlinkerTech", "Sement", "dash_klinkertech.jpg"]];
  ind.forEach(([id, nm, sh, img], i) => { const x = 0.6 + i * 4.1, w = 3.95;
    card(sl, x, 1.85, w, 2.3, { name: nm }); sl.addImage({ path: V2(img), x: x + 0.02, y: 1.87, w: w - 0.04, h: 1.3, sizing: { type: "crop", w: w - 0.04, h: 1.3 }, altText: nm });
    txt(sl, nm, { x: x + 0.2, y: 3.3, w: 2, h: 0.35, fontSize: 15, bold: true }); txt(sl, sh, { x: x + 0.2, y: 3.65, w: 2, h: 0.3, fontSize: 10.5, color: K.mute });
    txt(sl, F.pct(-P[id].R.X.dusme), { x: x + 1.8, y: 3.25, w: 1.95, h: 0.42, fontSize: 20, bold: true, color: K.red, align: "right", valign: "middle" });
    txt(sl, `${F.int(P[id].R.X.itki)} ${UNIT(id)} / gün`, { x: x + 1.5, y: 3.67, w: 2.25, h: 0.3, fontSize: 10.5, color: K.mute, align: "right" }); });
  card(sl, 0.6, 4.4, 6.0, 2.05, { name: "Pilot" }); txt(sl, "30 GÜNLÜK PİLOT", { x: 0.85, y: 4.55, w: 4, h: 0.3, fontSize: 10.5, bold: true, color: K.accT, charSpacing: 2 });
  [["Həftə 1", "Excel/CSV qoşulur"], ["Həftə 2–4", "Hər səhər hesabat"], ["Ay 2–3", "ERP / MES"], ["2027", "10+ zavod"]].forEach(([b, t], i) => { const x = 0.85 + i * 1.42;
    sl.addShape(pres.shapes.OVAL, { x, y: 5.0, w: 0.42, h: 0.42, fill: { color: K.acc }, line: { type: "none" } });
    txt(sl, String(i + 1), { x, y: 5.0, w: 0.42, h: 0.42, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    txt(sl, b, { x, y: 5.52, w: 1.38, h: 0.3, fontSize: 13, bold: true }); txt(sl, t, { x, y: 5.84, w: 1.38, h: 0.4, fontSize: 10.5, color: K.mute }); });
  card(sl, 6.75, 4.4, 5.98, 2.05, { name: "Maliyyə" }); txt(sl, "MALİYYƏ · AQUALINE PİLOTU", { x: 7.0, y: 4.55, w: 5, h: 0.3, fontSize: 10.5, bold: true, color: K.accT, charSpacing: 2 });
  const mx = Math.max(s.illik_xerc + A.C.biznes_ferziyyeleri.qurulum, s.illik_qenaet);
  [["İllik xərc", N.cost, (s.illik_xerc + A.C.biznes_ferziyyeleri.qurulum) / mx, K.ink], ["İllik qənaət", N.illik, s.illik_qenaet / mx, K.green]].forEach(([l, v, r, c], i) => { const y = 4.95 + i * 0.38;
    txt(sl, l, { x: 7.0, y, w: 1.2, h: 0.3, fontSize: 11, color: K.mute, valign: "middle" }); pill(sl, 8.2, y + 0.08, 2.6, 0.14, K.track); pill(sl, 8.2, y + 0.08, Math.max(0.14, 2.6 * r), 0.14, c);
    txt(sl, `${v} AZN`, { x: 10.9, y, w: 1.65, h: 0.3, fontSize: 13, bold: true, color: c, align: "right", valign: "middle" }); });
  [["ROI", `${N.roi}x`], ["Geri ödəmə", `${N.payback} gün`], ["Bir hadisədə", `${N.hadise} AZN`]].forEach(([l, v], i) => { const x = 7.0 + i * 1.85;
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.75, w: 1.75, h: 0.58, rectRadius: 0.1, fill: { color: K.soft }, line: { type: "none" } });
    txt(sl, l, { x: x + 0.12, y: 5.78, w: 1.5, h: 0.2, fontSize: 9, color: K.mute }); txt(sl, v, { x: x + 0.12, y: 5.98, w: 1.6, h: 0.32, fontSize: 15, bold: true, valign: "middle" }); });
  counter(sl, 7); notes(sl, 7); }

// 8
{ const sl = pres.addSlide({ masterName: "CAUSA_CONTENT" });
  txt(sl, "Gurban Rajabov · CAUSA", { x: 0.6, y: 0.9, w: 7, h: 0.4, fontSize: 16, bold: true, color: K.accT });
  txt(sl, "Səhər soruş — dəqiqələr içində dəqiq cavab al", { x: 0.6, y: 1.35, w: 7.4, h: 1.7, fontSize: 38, bold: true, valign: "middle" });
  [["E-poçt", "qrecebov768@gmail.com", "mailto:qrecebov768@gmail.com"], ["Telefon", "+994 70 528 78 45", "tel:+994705287845"], ["LinkedIn", LI_LABEL, LI]].forEach(([l, v, u], i) => { const y = 3.45 + i * 0.45;
    txt(sl, l, { x: 0.6, y, w: 1.2, h: 0.36, fontSize: 12, color: K.mute, valign: "middle" }); txt(sl, v, { x: 1.85, y, w: 5.8, h: 0.36, fontSize: 15, valign: "middle", hyperlink: { url: u } }); });
  sl.addImage({ path: AS("logo_4sim.png"), x: 0.6, y: 5.05, w: 1.44, h: 0.8, altText: "4SİM" });
  sl.addShape(pres.shapes.LINE, { x: 2.3, y: 5.15, w: 0, h: 0.6, line: { color: K.line, width: 1 } });
  sl.addImage({ path: AS("logo_supvc.png"), x: 2.55, y: 5.05, w: 2.36, h: 0.8, altText: "SUP.VC" });
  card(sl, 8.7, 0.6, 4.03, 5.75, { name: "Müəllif kartı" });
  const ph = AS("photo.jpg");
  if (fs.existsSync(ph)) sl.addImage({ path: ph, x: 9.97, y: 0.9, w: 1.5, h: 1.5, rounding: true, altText: "Gurban Rajabov" });
  else { sl.addShape(pres.shapes.OVAL, { x: 9.97, y: 0.9, w: 1.5, h: 1.5, fill: { color: "EDEDE8" }, line: { type: "none" }, objectName: "Foto yeri (şəkli bura qoyun)" });
    txt(sl, "GR", { x: 9.97, y: 0.9, w: 1.5, h: 1.5, fontSize: 36, bold: true, color: K.mute, align: "center", valign: "middle" }); }
  txt(sl, "Gurban Rajabov · Data Analitik", { x: 8.8, y: 2.6, w: 3.83, h: 0.36, fontSize: 16, bold: true, align: "center", valign: "middle" });
  sl.addImage({ path: AS("qr_linkedin.png"), x: 9.87, y: 3.2, w: 1.7, h: 1.7, altText: "LinkedIn QR", hyperlink: { url: LI } });
  txt(sl, LI_LABEL, { x: 8.8, y: 5.2, w: 3.83, h: 0.5, fontSize: 11, bold: true, align: "center", valign: "middle", hyperlink: { url: LI } });
  counter(sl, 8); notes(sl, 8); }

(async () => { await pres.writeFile({ fileName: OUT }); await applyTheme(OUT, THEME); console.log("written", OUT); })();
