// Final QA: 3 zavodu Engine.run() ilə hədəflərə qarşı yoxlayır, Xam CSV Auditörünün sətir nömrələrini mühərriklə tutuşdurur,
// tək-fayl HTML-də offline grep aparır və söz yoxlamasını işlədir. Uğursuzluqda çıxış kodu 1.
// İşə salma: node tools/qa_all.js   (əvvəl: python tools/build_data.py && python tools/build_single.py)
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), Engine = require("../engine.js"), f = Engine.fmt;
const ENGINE_MD5 = "7bff2e8cfec3c9d223a2613e84564062";            // orijinal engine.js — dəyişməməlidir
let fails = 0; const ok = (c, msg) => { if (!c) fails++; return `${c ? "✅" : "❌"} ${msg}`; };
const load = d => ({ config: JSON.parse(fs.readFileSync(path.join(ROOT, d, "config.json"), "utf8")),
  olcmeler: fs.readFileSync(path.join(ROOT, d, "olcmeler.csv"), "utf8"), hadiseler: fs.readFileSync(path.join(ROOT, d, "hadiseler.csv"), "utf8") });
const inR = (v, a, b) => v >= a && v <= b, P = v => +(v * 100).toFixed(1);

// ---- 0. engine.js toxunulmazlığı
const md5 = crypto.createHash("md5").update(fs.readFileSync(path.join(ROOT, "engine.js"))).digest("hex");
console.log(ok(md5 === ENGINE_MD5, `engine.js md5 ${md5}`));

// ---- auditörün funksiyası birbaşa index.html-dən götürülür (UI-da işləyən eyni kod)
const html = fs.readFileSync(path.join(ROOT, "pro", "index.html"), "utf8");  // tam demo /pro-dadır; kök index.html sadə analitik səhifədir
const src = html.slice(html.indexOf("function csvRecords(text) {"), html.indexOf("const REC_CACHE"));
const REF_RE = new RegExp(html.match(/const REF_RE = \/(.+)\/g;/)[1], "g");
const csvRecords = new Function(src + "; return csvRecords;")();
const refLines = new Function(html.match(/function refLines\(s\) \{.*\}/)[0] + "; return refLines;")();
function auditCheck(pkg, R) {        // R.log, tapşırıqlar, səbəb və rədd istinadlarındakı bütün sətirlər
  const rec = { "olcmeler.csv": csvRecords(pkg.olcmeler), "hadiseler.csv": csvRecords(pkg.hadiseler) };
  const rows = { "olcmeler.csv": R.P.olc, "hadiseler.csv": R.P.had };
  const srcs = [...R.log.map(l => l.src), ...R.tasks.map(t => t.s), ...R.hyps.flatMap(h => [...h.found.map(x => x.s), h.fail && h.fail.s])].filter(Boolean);
  let n = 0, bad = 0;
  for (const s of srcs) for (const m of s.matchAll(REF_RE)) for (const k of refLines(m[3] + m[4])) {
    const file = m[1] + ".csv", r = rec[file][k - 1], er = rows[file].find(x => x._setir === k), head = rec[file][0].cells; n++;
    const same = r && er && r.n === k && head.every((h, j) => { const a = r.cells[j] ?? "", b = er[h]; return typeof b === "number" || b === null ? (a === "" ? b === null : +a === b) : String(b) === a; });
    if (!same) bad++;
  }
  return { n, bad };
}

// ---- 1. 3 zavod
const TGT = {
  esas: R => {
    const rc = R.recompute(R.config.xercler, R.config.biznes_ferziyyeleri), b = R.IT.brak, last = R.kpi[b][R.kpi[b].length - 1];
    const h = ad => (R.ok.find(x => x.ad.startsWith(ad)) || {}).pay;
    return [[inR(P(R.X.dusme), 17.6, 17.8), `istehsal −${P(R.X.dusme)}% (−17,7%)`], [P(R.kpiMed[b]) === 1.1 && P(last.rate) === 12.4, `brak ${P(R.kpiMed[b])}% → ${P(last.rate)}%`],
      [inR(P(h("P05-088")), 59.7, 59.9), `P05-088 ${P(h("P05-088"))}%`], [inR(P(h("Etiket maşını")), 24.4, 24.6), `Etiket maşını ${P(h("Etiket maşını"))}%`],
      [inR(P(R.izahsiz), 15.5, 15.7), `izahsız ${P(R.izahsiz)}%`], [R.hyps.filter(x => !x.ok).length === 3, `rədd ${R.hyps.filter(x => !x.ok).length}`],
      [R.presedent && R.presedent.tarix === "2026-10-20", `presedent ${R.presedent && R.presedent.tarix}`], [Math.round(rc.money.cem) === 10833, `itki ${f.int(rc.money.cem)} AZN`]];
  },
  carbex: R => {
    const C = R.config, rc = R.recompute(C.xercler, C.biznes_ferziyyeleri), b = R.IT.brak, d = R.IT.dayanma, L = k => R.kpi[k][R.kpi[k].length - 1];
    const q2g = R.P.cells.find(c => c.key === "Qranulyasiya-2|Gecə"), q2s = R.P.cells.find(c => c.key === "Qranulyasiya-2|Səhər");
    const k201 = R.P.get(R.today, "Qranulyasiya-2", "Səhər", d), dtMed = R.X.T.find(x => x.key === q2s.key).dtMed;
    const nh3 = R.ok.find(x => x.obyekt === "NH3-412"), k2 = R.ok.find(x => x.obyekt === "CO2 kompressoru K-201");
    const rej = R.hyps.filter(x => !x.ok).map(x => x.ad), pr = R.presedent && R.presedent.hadise;
    const nb = nh3 ? Object.fromEntries(nh3.bad.map(x => [x.teyin.split(",")[0], x.deyer])) : {};
    return [[inR(P(R.X.dusme), 15, 17), `istehsal −${P(R.X.dusme)}% (15–17%)`], [inR(P(R.kpiMed[b]), 1.1, 1.3) && inR(P(L(b).rate), 11, 13), `qeyri-standart ${P(R.kpiMed[b])}% → ${P(L(b).rate)}% (→ 11–13%)`],
      [inR(P(R.cellRate(b, R.today, q2g)), 28, 32), `Qranulyasiya-2·Gecə ${P(R.cellRate(b, R.today, q2g))}% (28–32%)`],
      [Math.abs(L(d).z) < 3 && inR(k201, 125, 140) && inR(dtMed, 50, 60), `gizli dayanma: gün z ${f.dec(L(d).z)}, K-201 xana ${k201} dəq (norma ${dtMed})`],
      [nh3 && inR(P(nh3.pay), 55, 62) && nb["Biuret miqdarı"] === 1.24 && nb["Qranul nəmliyi"] === 0.78 && nh3.symp[0] && nh3.symp[0].teyin.startsWith("Qranul yapışması"), `NH3-412 ${nh3 && P(nh3.pay)}% (55–62%), biuret 1.24, nəmlik 0.78`],
      [k2 && inR(P(k2.pay), 22, 28) && k2.hadise.mesul === "Mexanik R. Əliyev" && k2.hadise.status === "Açıq", `K-201 ${k2 && P(k2.pay)}% (22–28%)`],
      [inR(P(R.izahsiz), 14, 18), `izahsız ${P(R.izahsiz)}% (14–18%)`],
      [rej.length === 3 && rej.includes("Xarici hava rütubəti (gecə)") && rej.includes("Gecə növbəsi amili") && rej.includes("Kisələmə xətti partiyası KS-104"), `rədd ${rej.length}: ${rej.join("; ")}`],
      [R.presedent && R.presedent.tarix === "2026-10-18" && pr.xett === "Qranulyasiya-2" && /NH3-388/.test(pr.teyin) && pr.gorulen_is.startsWith("Vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı") && pr.mesul === "Texnoloq E. Kərimov", `presedent ${R.presedent && R.presedent.tarix}`],
      [rc.money.cem > 0, `itki ${f.int(rc.money.cem)} AZN`]];
  },
  klinkertech: R => {
    const rc = R.recompute(R.config.xercler, R.config.biznes_ferziyyeleri);
    return [[R.ok.length === 2 && R.ok.some(x => x.obyekt === "EH-088") && R.ok.some(x => x.obyekt === "Klinker soyuducu konveyeri"), `təsdiq: ${R.ok.map(x => `${x.ad} ${P(x.pay)}%`).join(", ")}`],
      [R.hyps.filter(x => !x.ok).length === 3, `rədd ${R.hyps.filter(x => !x.ok).length}`], [R.presedent && R.presedent.tarix === "2026-10-20", `presedent ${R.presedent && R.presedent.tarix}`],
      [rc.money.cem > 0, `itki ${f.int(rc.money.cem)} AZN, izahsız ${P(R.izahsiz)}%`]];
  },
};
const words = JSON.parse(cp.execFileSync("python3", [path.join(__dirname, "check_words.py"), "--json"]).toString() || "{}").say || {};
const table = [];
for (const [id, dir] of [["esas", "data"], ["carbex", "data/paketler/carbex"], ["klinkertech", "data/paketler/klinkertech"]]) {
  const pkg = load(dir), t0 = Date.now(), R = Engine.run(pkg), ms = Date.now() - t0, rc = R.recompute(R.config.xercler, R.config.biznes_ferziyyeleri);
  console.log(`\n▶ ${R.config.zavod} (${id}) · ${ms} ms`);
  const res = TGT[id](R); res.forEach(([c, m]) => console.log("  " + ok(c, m)));
  const a = auditCheck(pkg, R); console.log("  " + ok(a.n > 0 && a.bad === 0, `auditör: ${a.n} istinad, sətir sürüşməsi ${a.bad}`));
  table.push({ id, itki: f.int(rc.money.cem), dusme: f.pct(-R.X.dusme), ok: R.ok.map(h => `${h.ad} ${f.pct(h.pay)}`).join("; "), izahsiz: f.pct(R.izahsiz),
    rej: R.hyps.filter(h => !h.ok).length, pres: R.presedent ? R.presedent.tarix : "–", yad: id === "klinkertech" ? words.klinkertech : 0, pass: res.every(r => r[0]) && a.bad === 0 });
}

// ---- 2. Yüklənmiş CSV ssenarisi: BOM silinir, CRLF, boş sətirlər, dırnaqlı vergül — auditör sətiri yenə də mühərriklə üst-üstə düşməlidir
{
  const base = load("data/paketler/carbex");
  const crlf = s => s.replace(/\n/g, "\r\n");
  const olc = crlf(base.olcmeler).replace("\r\n", "\r\n\r\n");                       // başlıqdan sonra boş sətir
  const had = crlf(base.hadiseler.replace(/^(TJ-0071,[^\n]*?)Mexanik R\. Əliyev/m, '$1"Mexanik R. Əliyev, növbə rəisi"'));
  const pkg = { config: base.config, olcmeler: olc, hadiseler: had }, R = Engine.run(pkg), a = auditCheck(pkg, R);
  console.log("\n▶ Yüklənmiş CSV (CRLF + boş sətir + dırnaqlı vergül)\n  " + ok(a.n > 0 && a.bad === 0, `auditör: ${a.n} istinad, sətir sürüşməsi ${a.bad}`));
}

// ---- 3. Offline grep
const single = fs.readFileSync(path.join(ROOT, "CAUSA_tek_fayl.html"), "utf8");
const BAD = [/<script[^>]+src=/i, /<link[^>]+href=/i, /<img[^>]+src=["']https?:/i, /url\(\s*["']?https?:/i, /@import/i, /\bfetch\s*\(/, /XMLHttpRequest/, /new\s+WebSocket/, /sendBeacon/, /<iframe/i, /fonts\.googleapis/i];
const hits = BAD.filter(re => re.test(single));
console.log("\n▶ Tək-fayl offline\n  " + ok(!hits.length, `xarici resurs/şəbəkə sorğusu: ${hits.length ? hits.join(", ") : "yoxdur"} · ${Math.round(single.length / 1024)} KB`));
console.log("  " + ok(single.includes(fs.readFileSync(path.join(ROOT, "engine.js"), "utf8")), "engine.js tək fayla dəyişmədən daxil edilib"));

// ---- 4. Söz yoxlaması
console.log("\n▶ Söz yoxlaması\n  " + ok(words.klinkertech === 0 && words.layihe === 0, `KlinkerTech yad söz ${words.klinkertech}, layihədə köhnə ad ${words.layihe}`));

console.log("\n| Paket | Günlük itki (AZN) | Düşüş | Təsdiqlənən səbəblər | İzah olunmur | Rədd | Presedent | Yad söz | Hədəf |");
console.log("|---|---|---|---|---|---|---|---|---|");
for (const r of table) console.log(`| ${r.id} | ${r.itki} | ${r.dusme} | ${r.ok} | ${r.izahsiz} | ${r.rej} | ${r.pres} | ${r.yad} | ${r.pass ? "✅" : "❌"} |`);
console.log(fails ? `\nQA UĞURSUZ: ${fails} yoxlama` : "\nQA KEÇDİ");
process.exit(fails ? 1 : 0);
