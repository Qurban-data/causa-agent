// Tam ekran layout QA: 1366×768 və 1920×1080 · AZ/EN · 3 zavod · 5 tab (3D Digital Twin daxil).
// Yoxlanır: səhifə scroll yoxdur, xarici boşluq (margin) yoxdur, heç bir element viewport-dan çıxmır,
// overflow:hidden/clip/auto olan heç bir elementdə məzmun kəsilmir (scrollWidth/scrollHeight > client).
// İstisna: #streamBox — agent axını lenti köhnə qeydləri qəsdən yuxarıdan "atır" (feed).
// İşə salma: node tests/layout_qa.js [CAUSA_tek_fayl.html]
const path = require("path"), fs = require("fs");
let chromium; for (const p of ["playwright", "/opt/npm-tools/node_modules/playwright"]) { try { ({ chromium } = require(p)); break; } catch (e) {} }
const FILE = path.resolve(process.argv[2] || path.join(__dirname, "..", "CAUSA_tek_fayl.html"));
const SIZES = [[1366, 768], [1920, 1080]], LANGS = ["az", "en"], PKS = ["esas", "carbex", "klinkertech"];
(async () => {
  if (!chromium) { console.log("❌ Brauzer yoxdur — layout yoxlanmadı"); process.exit(2); }
  const exe = ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const fails = []; let checks = 0;
  for (const [w, h] of SIZES) {
    const page = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    page.on("pageerror", e => errs.push(String(e)));
    await page.goto("file://" + FILE); await page.waitForFunction(() => typeof CAUSA_MOTION !== "undefined" && typeof R !== "undefined" && R);
    // analiz bir dəfə (2x) — Ekran 2 son vəziyyəti üçün
    await page.click("#startBtn"); await page.click("#speedSeg button[data-v='2']"); await page.waitForFunction(() => done1, null, { timeout: 40000 });
    for (const lang of LANGS) {
      await page.click(`#langSel button[data-l=${lang}]`); await page.waitForTimeout(150);
      for (const pk of PKS) {
        await page.selectOption("#pkSel", pk); await page.waitForTimeout(150);
        for (const s of [0, 4, 1, 2, 3]) {
          if (s === 1) { await page.evaluate(() => { show(1, { restart: true }); TL.speed = 2; }); await page.waitForFunction(() => done1, null, { timeout: 40000 }); await page.waitForTimeout(700); }
          else { await page.evaluate(n => show(n), s); await page.waitForFunction(() => CAUSA_MOTION.idle(), null, { timeout: 15000 }); await page.waitForTimeout(250); }
          const r = await page.evaluate(([W, H, scr]) => {
            const out = [], d = document.documentElement, st = document.querySelector("#stage").getBoundingClientRect();
            if (d.scrollWidth > W || d.scrollHeight > H || document.body.scrollHeight > H) out.push(`page scroll ${d.scrollWidth}×${d.scrollHeight}`);
            if (Math.abs(st.left) > .5 || Math.abs(st.top) > .5 || Math.abs(st.width - W) > .5 || Math.abs(st.height - H) > .5) out.push(`stage ${st.left},${st.top} ${st.width}×${st.height}`);
            const bm = getComputedStyle(document.body).margin; if (bm !== "0px") out.push("body margin " + bm);
            const roots = [document.querySelector("aside.side"), document.querySelector("header.topbar"), document.querySelector(`#s${scr}`)];
            for (const root of roots) for (const e of [root, ...root.querySelectorAll("*")]) {
              if (e.closest("#streamBox") || e.closest("svg") && e.tagName !== "svg") continue;
              const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") continue;
              const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
              const name = `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).trim().split(/\s+/)[0] || ""}`;
              if (b.right > W + .5 || b.bottom > H + .5 || b.left < -.5 || b.top < -.5) out.push(`kənar ${name} ${Math.round(b.right)}/${Math.round(b.bottom)}`);
              const clip = /hidden|clip|auto|scroll/.test(cs.overflowX + cs.overflowY);
              if (clip && !["INPUT", "SELECT", "TEXTAREA"].includes(e.tagName)) {
                if (e.scrollWidth > e.clientWidth + 1) out.push(`kəsilir-x ${name} ${e.scrollWidth}/${e.clientWidth}`);
                if (e.scrollHeight > e.clientHeight + 1) out.push(`kəsilir-y ${name} ${e.scrollHeight}/${e.clientHeight}`);
              }
            }
            return out;
          }, [w, h, s]);
          checks++;
          if (r.length) fails.push(`${w}×${h} ${lang} ${pk} s${s}: ${[...new Set(r)].slice(0, 6).join(" | ")}`);
        }
      }
    }
    if (errs.length) fails.push(`${w}×${h} konsol: ${errs.slice(0, 2).join("; ")}`);
    await page.close();
  }
  await b.close();
  console.log(`Layout QA: ${checks} kombinasiya (2 ölçü × 2 dil × 3 zavod × 5 tab)`);
  fails.forEach(f => console.log("❌ " + f));
  console.log(fails.length ? `LAYOUT QA UĞURSUZ: ${fails.length}` : "LAYOUT QA KEÇDİ: 0 scroll, 0 margin, 0 daşma/kəsilmə");
  process.exitCode = fails.length ? 1 : 0;
})();
