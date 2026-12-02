// Yoxlama: yeni mühərrikin nəticəsini köhnə analiz.py/biznes.py rəqəmləri ilə müqayisə edir.
// İşə salma:  node tools/verify.js [paket_qovluğu=data] [istinad.json]
const fs = require("fs"), path = require("path");
const Engine = require("../engine.js");
const dir = process.argv[2] || path.join(__dirname, "..", "data");
const pkg = {
  config: JSON.parse(fs.readFileSync(path.join(dir, "config.json"), "utf8")),
  olcmeler: fs.readFileSync(path.join(dir, "olcmeler.csv"), "utf8"),
  hadiseler: fs.readFileSync(path.join(dir, "hadiseler.csv"), "utf8"),
};
const t0 = Date.now();
const R = Engine.run(pkg);
const ms = Date.now() - t0;
const C = R.config, f = Engine.fmt;
const rc = R.recompute(C.xercler, C.biznes_ferziyyeleri);
const esasK = R.kpi[C.esas_gosterici], brakG = R.IT.brak;
const yeni = {
  dusme: R.X.dusme, pay_dayanma: R.X.pay.dayanma, pay_brak: R.X.pay.brak, izahsiz: R.izahsiz,
  gece_payi: Math.max(...Object.values(R.X.novbePay.brak)),
  z_esas: esasK[esasK.length - 1].z,
  itki_azn: rc.money.cem, hadise_qenaet: rc.startap.hadise_qenaet, illik_qenaet: rc.startap.illik_qenaet,
  roi: rc.startap.roi_x, geri_odenme: rc.startap.geri_odenme_gun, brak_il: rc.zavod.brak_azn_il, dayanma_saat_il: rc.zavod.dayanma_saat_il,
  hefte: R.proqnoz ? rc.money.cem * Math.min(7, R.proqnoz.gun) : null,
};
console.log(`Paket: ${C.zavod} · ${R.days.length} gün · ${ms} ms`);
console.log("Anomaliyalı xanalar:", R.anomCells.map(c => c.key).join(", "));
console.log("Fərziyyələr:");
for (const h of R.hyps) console.log(`  ${h.ok ? "TƏSDİQ" : "RƏDD  "} ${h.ad.padEnd(34)} pay=${h.pay != null ? f.pct(h.pay) : "-"}  ${h.ok ? "" : "– " + h.reject}`);
console.log("Əvvəlki oxşar hal:", R.presedent ? `${R.presedent.tarix} · ${R.presedent.hadise.hadise_id}` : "tapılmadı");
console.log("Tapşırıqlar:"); R.tasks.forEach(t => console.log(`  - ${t.t} | ${t.w} | ${t.d}`));
const refFile = process.argv[3];
if (refFile) {
  const o = JSON.parse(fs.readFileSync(refFile, "utf8"));
  const kohne = {
    dusme: o.explain.dusme_faiz, pay_dayanma: o.explain.pay_dayanma, pay_brak: o.explain.pay_brak, izahsiz: o.explain.pay_izahsiz,
    gece_payi: o.explain.brak_novbe_payi["Gecə"], z_esas: o.kpi[o.kpi.length - 1].z_ist,
    itki_azn: o.money.cem, hadise_qenaet: o.startap.hadise_qenaet, illik_qenaet: o.startap.illik_qenaet, roi: o.startap.roi_x,
    geri_odenme: o.startap.geri_odenme_gun, brak_il: o.zavod.brak_azn_il, dayanma_saat_il: o.zavod.dayanma_saat_il,
    hefte: o.money.cem * Math.min(7, o.proqnoz.gun_cather),
  };
  console.log("\nGöstərici                köhnə          yeni           fərq");
  let fail = 0;
  for (const k of Object.keys(kohne)) {
    const a = kohne[k], b = yeni[k], isPct = Math.abs(a) < 1.5 && k !== "roi";
    const d = isPct ? (b - a) * 100 : (b - a) / Math.abs(a) * 100;
    const okk = Math.abs(d) <= 1; if (!okk) fail++;
    const fv = v => isPct ? f.pct(v, 2) : f.dec(v, 2);
    console.log(`${k.padEnd(22)} ${fv(a).padStart(14)} ${fv(b).padStart(14)}   ${(isPct ? f.dec(d, 3) + " f.b." : f.dec(d, 3) + "%").padStart(10)} ${okk ? "OK" : "FƏRQ"}`);
  }
  const rej = R.hyps.filter(h => !h.ok).length;
  console.log(`\nRədd edilən fərziyyə: ${rej} (gözlənən 3) · oxşar hal: ${R.presedent ? R.presedent.tarix : "yox"} (gözlənən 2026-10-20)`);
  if (fail || rej !== 3 || !R.presedent || R.presedent.tarix !== "2026-10-20") { console.log("YOXLAMA UĞURSUZ"); process.exit(1); }
  console.log("YOXLAMA KEÇDİ");
}
