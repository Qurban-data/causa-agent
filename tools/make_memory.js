// memory/zavod_yaddasi.md faylını 3 paketin Engine.run() nəticəsindən yaradır (rəqəmlər əl ilə yazılmır).
// İşə salma: node tools/make_memory.js
const fs = require("fs"), path = require("path");
const Engine = require("../engine.js"), f = Engine.fmt;
const ROOT = path.join(__dirname, ".."), PK = [["esas", "data"], ["carbex", "data/paketler/carbex"], ["klinkertech", "data/paketler/klinkertech"]];
const load = d => ({ config: JSON.parse(fs.readFileSync(path.join(ROOT, d, "config.json"), "utf8")),
  olcmeler: fs.readFileSync(path.join(ROOT, d, "olcmeler.csv"), "utf8"), hadiseler: fs.readFileSync(path.join(ROOT, d, "hadiseler.csv"), "utf8") });
const ref = h => `hadiseler.csv · ${h.hadise_id}, sətir ${h._setir}`;

let md = `# Zavod yaddaşı

> Avtomatik yaradılıb: \`node tools/make_memory.js\` (mənbə: \`Engine.run()\` nəticəsi). Əl ilə redaktə etmə — data dəyişəndə yenidən yarat.
> Oxuma/yazma qaydaları: \`.cursor/rules/memory.mdc\`.

## Zavod üstünlükləri (bütün paketlər)
- Hesabat dili: Azərbaycan (EN keçidi UI-da). Pul vahidi: AZN. Tarix formatı: "2 dekabr 2026".
- Oxucu: zavod direktoru, 2 dəqiqə. Əvvəl itki (AZN), sonra kök səbəb, sonra tapşırıq.
- İzah olunmayan hissə həmişə açıq göstərilir; təxmin edilmir.
- Təchizatçıya iddia yalnız \`tip = obyekt\` olan və normadan kənar parametri təsdiqlənmiş partiya üçün hazırlanır.
`;
for (const [id, dir] of PK) {
  const R = Engine.run(load(dir)), C = R.config, rc = R.recompute(C.xercler, C.biznes_ferziyyeleri);
  md += `\n## ${C.zavod} (\`${id}\`)\n- Sahə: ${C.sahe}. Xətlər: ${C.xetler.join(", ")}. Növbələr: ${C.novbeler.join(", ")}.\n`;
  md += `- Son analiz (${R.today}): istehsal ${f.pct(-R.X.dusme)}, itki ${f.int(rc.money.cem)} AZN; izah olunmur ${f.pct(R.izahsiz)}.\n`;
  md += `\n### Təsdiqlənmiş keçmiş qəza həlli\n`;
  if (R.presedent) {
    const ev = R.presedent.hadise;
    md += `- **${R.presedent.tarix}** · ${ev.xett || "–"} · ${ev.novbe || "–"} · ${ev.obyekt}\n  - Hadisə: ${ev.teyin}\n  - Görülən iş: ${ev.gorulen_is}\n  - Məsul: ${ev.mesul} · Status: ${ev.status}\n  - Mənbə: ${ref(ev)}\n`;
  } else md += `- Presedent tapılmadı.\n`;
  md += `\n### Bu günün təsdiqlənmiş səbəbləri\n`;
  for (const h of R.ok) md += `- ${h.ad} — pay ${f.pct(h.pay)} · mənbə: ${h.found[0].s}\n`;
  md += `\n### Rədd edilmiş yanlış siqnallar (təkrar səbəb kimi göstərmə)\n`;
  for (const h of R.hyps.filter(h => !h.ok)) md += `- **${h.ad}** — ${h.reject}${h.fail && h.fail.s ? ` · ${h.fail.s}` : ""}\n`;
}
fs.mkdirSync(path.join(ROOT, "memory"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "memory", "zavod_yaddasi.md"), md);
console.log("memory/zavod_yaddasi.md yazıldı:", md.length, "simvol");
