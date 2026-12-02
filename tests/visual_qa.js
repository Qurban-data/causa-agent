// Vizual QA (headless Chromium, 1920×1080). AquaLine və Carbex üçün hər 4 ekranda animasiyalar bitəndən sonra ölçür:
//  daşma (strip), pill/başlıq overlap və Bezier kanalı, header + Ekran 3 overflow, köhnə palitra hex-ləri,
//  reduced-motion, count-up sonrası rəqəm dəqiqliyi (Engine.run), WCAG kontrast, baseline.json (md5 + ID).
// İşə salma: node tests/visual_qa.js [CAUSA_tek_fayl.html]   (Playwright lazımdır: npm i -g playwright)
const fs = require("fs"), path = require("path"), cp = require("child_process");
let chromium;
for (const p of ["playwright", "/opt/npm-tools/node_modules/playwright", "playwright-core"]) { try { ({ chromium } = require(p)); break; } catch (e) {} }
const ROOT = path.join(__dirname, ".."), FILE = path.resolve(process.argv[2] || path.join(ROOT, "CAUSA_tek_fayl.html"));
const OLD_HEX = ["#0F3D68", "#0A2B4A", "#4F6D8A", "#C84B31", "#1F6E5A", "#142230", "#0E2A47", "#1D4ED8", "#F1F5F9", "#2563EB", "#3B82F6", "#60A5FA", "#7C3AED",
  "#0F172A", "#059669", "#94A3B8", "#64748B", "#475569", "#CBD5E1", "#E2E8F0", "#F8FAFC", "#BFDBFE", "#DBEAFE", "#EFF6FF", "#ECFDF5", "#F59E0B", "#FBBF24",
  "#A7F3D0", "#FCD34D", "#F5F4F0", "#E4E1D8", "#52565C", "#1C1E21", "#E5E2D9", "#525860", "#181C20"];   // köhnə palitralar (ilk versiya / navy / isti-alabaster)
const rows = [], add = (name, a, c, note = "") => rows.push({ name, a, c, ok: a !== false && c !== false, note });

async function main() {
  // --- statik yoxlamalar
  const code = ["index.html", "CAUSA_tek_fayl.html"].map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  const oldHits = OLD_HEX.map(h => [h, (code.match(new RegExp(h, "gi")) || []).length]).filter(x => x[1]);
  add("Köhnə palitra hex-ləri (kodda)", !oldHits.length, !oldHits.length, oldHits.length ? JSON.stringify(oldHits) : "0 dəfə");
  let base; try { base = JSON.parse(cp.execFileSync("node", [path.join(__dirname, "baseline.js"), "check"]).toString()); } catch (e) { base = JSON.parse(e.stdout.toString()); }
  add("baseline.json: engine.js / data / tools md5 + ID siyahısı", base.ok, base.ok, `${base.n_files} fayl, ${base.n_ids} ID; dəyişən: ${base.files_changed.length + base.ids_missing.length + base.ids_added.length}`);
  if (!chromium) { for (const n of ["Strip daşma", "Pill/başlıq overlap", "Bezier kanalı", "Header overflow", "Ekran 3 overflow", "Reduced-motion", "Rəqəm dəqiqliyi", "Kontrast AA"]) add(n, false, false, "brauzer yoxdur — yoxlanmadı"); return report(); }

  const exe = ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
  const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const res = {};
  for (const pk of ["esas", "carbex"]) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errs = [];
    page.on("pageerror", e => errs.push(String(e)));
    await page.goto("file://" + FILE); await page.waitForFunction(() => typeof CAUSA_MOTION !== "undefined" && typeof R !== "undefined" && R);
    await page.selectOption("#pkSel", pk);
    const idle = async () => { await page.waitForFunction(() => CAUSA_MOTION.idle(), null, { timeout: 15000 }); await page.waitForTimeout(250); };
    const r = res[pk] = { errs };
    // Ekran 1
    await idle();
    r.s0 = await page.evaluate(() => ({ cem: document.querySelector("#s0 [data-b=cem]").innerText, exp: fInt(R.recompute(XC, FZ).money.cem), counting: document.querySelectorAll(".ax-count").length }));
    // Ekran 2 (analiz 2x, sonra ölçmə)
    await page.click("#startBtn"); await page.click("#speedSeg button[data-v='2']");
    await page.waitForFunction(() => done1, null, { timeout: 40000 }); await page.waitForTimeout(800);
    r.s1 = await page.evaluate(() => {
      const strip = document.querySelector("#strip").getBoundingClientRect();
      const over = Math.max(0, ...[...document.querySelectorAll("#strip svg, #strip svg *")].map(e => e.getBoundingClientRect().bottom - strip.bottom));
      const overR = Math.max(0, ...[...document.querySelectorAll("#strip svg *")].map(e => e.getBoundingClientRect().right - strip.right));
      let overlap = 0, chan = [];
      for (const c of Object.values(SR.chips)) {
        const a = c.tx.getBBox(), b = c.pr.getBBox();
        const ix = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)), iy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
        overlap += ix * iy;
      }
      for (const tx of document.querySelectorAll("#scene text")) { const bb = tx.getBBox(); if (bb.width && bb.y < 570 && bb.x + bb.width > 470 && bb.x < 690) chan.push(tx.textContent.slice(0, 30)); }
      return { over: Math.round(over * 10) / 10, overR: Math.round(overR * 10) / 10, overlap, chan, hud: document.querySelector("#hudText").innerText };
    });
    // Ekran 3
    await page.click("#toResult"); await idle();
    r.s2 = await page.evaluate(() => {
      const bad = [];
      for (const sel of ["header", "aside.side", "#s2"]) for (const e of document.querySelectorAll(sel + ", " + sel + " *")) {
        const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).display === "none") continue;
        if (b.right > 1920.5) bad.push(sel + " right " + e.tagName + "." + e.className);
        if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && !["INPUT", "SELECT"].includes(e.tagName)) bad.push(sel + " scroll " + e.tagName + "." + e.className + " " + e.scrollWidth + "/" + e.clientWidth);
      }
      const pays = [...document.querySelectorAll("#c2 .cause .ct b")].map(b => b.innerText), exp = R.ok.map(h => fPct(h.pay)).concat([fPct(R.izahsiz)]);
      return { bad, pays, exp, counting: document.querySelectorAll(".ax-count").length };
    });
    // Ekran 4
    await page.click("#toBiz"); await idle();
    r.s3 = await page.evaluate(() => { const s = RC.startap; return { got: ["hadise", "illik", "roi"].map(k => document.querySelector(`#s3 [data-b=${k}]`).innerText), exp: [fInt(s.hadise_qenaet), fInt(s.illik_qenaet), fDec(s.roi_x)] }; });
    await page.evaluate(() => { const e = document.querySelector("#s3 input[type=range][data-f=hadise_ilde]"); e.value = 10; e.dispatchEvent(new Event("input")); });
    await idle();
    r.s3b = await page.evaluate(() => ({ got: document.querySelector("#s3 [data-b=illik]").innerText, exp: fInt(RC.startap.illik_qenaet) }));
    // 4 ekranın hamısında sağ daşma / kəsilmə
    r.allScr = [];
    for (const n of [0, 1, 2, 3]) { await page.evaluate(n => show(n), n); await page.waitForTimeout(450); if (n !== 1) await idle();
      r.allScr.push(...await page.evaluate(n => { const o = []; for (const e of document.querySelectorAll(`#s${n}, #s${n} *`)) { const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).display === "none") continue;
        if (b.right > 1920.5) o.push(`s${n} right ${e.tagName}.${e.className}`); if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && !["INPUT", "SELECT"].includes(e.tagName) && !e.closest("#streamBox")) o.push(`s${n} scroll ${e.tagName}.${e.className} ${e.scrollWidth}/${e.clientWidth}`); } return o; }, n)); }
    r.svgOut = await page.evaluate(() => { show(1); const o = []; for (const tx of document.querySelectorAll("#scene text")) { const bb = tx.getBBox(); if (bb.x + bb.width > 1000.5 || bb.x < -.5) o.push(tx.textContent.slice(0, 30)); } return o; });
    // kontrast (AA mətn / AAA böyük KPI) — 4 ekranda görünən mətnlər
    r.contrast = [];
    for (const n of [0, 1, 2, 3]) {
      await page.evaluate(n => show(n), n); await page.waitForTimeout(450); if (n !== 1) await idle();
      r.contrast.push(...await page.evaluate(scr => {
        const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return [.2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]), m[3] ?? 1]; };
        const bgOf = e => { for (let x = e; x; x = x.parentElement) { const b = getComputedStyle(x).backgroundColor; const a = (b.match(/[\d.]+/g) || []).map(Number); if (a.length && (a[3] ?? 1) > .5) return b; } return "rgb(245,244,240)"; };
        const out = [], root = [document.querySelector("header"), document.querySelector("aside.side"), document.querySelector(`.screen:nth-of-type(${scr + 1})`)];
        for (const r of root) for (const e of r.querySelectorAll("*")) {
          if (!e.childNodes.length || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) continue;
          const cs = getComputedStyle(e), bb = e.getBoundingClientRect(); if (!bb.width || cs.visibility === "hidden" || +cs.opacity === 0 || e.closest("[aria-hidden=true],.task.done,s,.rej")) continue;
          if (e.closest("button:disabled")) continue;
          const [L1] = lum(cs.color), [L2] = lum(bgOf(e))   /* aktiv tabın fonu sürüşən indikatordur (qardaş element) */, ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
          const big = parseFloat(cs.fontSize) >= 40, need = big ? 4.5 : 4.5;
          if (ratio < need) out.push(`${scr}:${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}`);
        }
        return out;
      }, n));
    }
    await page.close();
  }
  // reduced-motion: son rəqəmlər dərhal
  for (const pk of ["esas", "carbex"]) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: "reduce" }), page = await ctx.newPage();
    await page.goto("file://" + FILE); await page.waitForFunction(() => typeof CAUSA_MOTION !== "undefined" && typeof R !== "undefined" && R);
    await page.selectOption("#pkSel", pk); await page.waitForTimeout(60);
    res[pk].rm = await page.evaluate(() => ({ reduced: CAUSA_MOTION.reduced, cem: document.querySelector("#s0 [data-b=cem]").innerText, exp: fInt(R.recompute(XC, FZ).money.cem), counting: document.querySelectorAll(".ax-count").length, anims: document.getAnimations().filter(a => a.playState === "running" && !(a.animationName)).length }));
    await ctx.close();
  }
  await browser.close();
  const A = res.esas, C = res.carbex;
  const s1ok = r => r.s1.over <= 0 && r.s1.overR <= 0;
  add("Strip daşma (px)", s1ok(A) && A.s1.over, s1ok(C) && C.s1.over, `AquaLine ${A.s1.over}/${A.s1.overR} · Carbex ${C.s1.over}/${C.s1.overR}`); rows[rows.length - 1].a = s1ok(A); rows[rows.length - 1].c = s1ok(C); rows[rows.length - 1].ok = s1ok(A) && s1ok(C);
  add("Ekran 2: pill ↔ başlıq overlap", A.s1.overlap === 0, C.s1.overlap === 0, `${A.s1.overlap} / ${C.s1.overlap} px²`);
  add("Ekran 2: Bezier kanalına (x 470–690) mətn", !A.s1.chan.length, !C.s1.chan.length, [...A.s1.chan, ...C.s1.chan].join("; ") || "0");
  const hb = r => r.s2.bad.filter(x => x.startsWith("header") || x.startsWith("aside")), sb = r => r.s2.bad.filter(x => x.startsWith("#s2"));
  add("Sidebar + üst zolaq: right > 1920 / scrollWidth > clientWidth", !hb(A).length, !hb(C).length, [...hb(A), ...hb(C)].slice(0, 4).join("; ") || "0 element");
  add("Ekran 3: right > 1920 / scrollWidth > clientWidth", !sb(A).length, !sb(C).length, [...sb(A), ...sb(C)].slice(0, 4).join("; ") || "0 element");
  const rmOk = r => r.rm.reduced && r.rm.cem === r.rm.exp && r.rm.counting === 0;
  add("prefers-reduced-motion: son rəqəm dərhal", rmOk(A), rmOk(C), `${A.rm.cem} / ${C.rm.cem} AZN, count-up ${A.rm.counting + C.rm.counting}`);
  const numOk = r => r.s0.cem === r.s0.exp && JSON.stringify(r.s2.pays) === JSON.stringify(r.s2.exp) && JSON.stringify(r.s3.got) === JSON.stringify(r.s3.exp) && r.s3b.got === r.s3b.exp && !r.s0.counting && !r.s2.counting;
  add("Count-up sonrası DOM = Engine.run()", numOk(A), numOk(C), `itki ${A.s0.cem} / ${C.s0.cem}; paylar ${C.s2.pays.join(", ")}; slider ${C.s3b.got}`);
  add("4 ekran: right > 1920 / scrollWidth > clientWidth", !A.allScr.length, !C.allScr.length, [...A.allScr, ...C.allScr].slice(0, 4).join("; ") || "0 element");
  add("Ekran 2: SVG mətni viewBox-dan çıxmır", !A.svgOut.length, !C.svgOut.length, [...A.svgOut, ...C.svgOut].join("; ") || "0");
  add("Kontrast WCAG AA (bütün görünən mətn)", !A.contrast.length, !C.contrast.length, [...A.contrast, ...C.contrast].slice(0, 4).join("; ") || "pozuntu 0");
  if (process.env.QA_DEBUG) console.log(JSON.stringify({ A: { s0: A.s0, s2: [A.s2.pays, A.s2.exp, A.s2.counting], s3: A.s3, s3b: A.s3b, contrast: A.contrast }, Ccon: C.contrast }, null, 1));
  add("Konsol xətası", !A.errs.length, !C.errs.length, [...A.errs, ...C.errs].slice(0, 2).join("; ") || "0");
  report();
}
function report() {
  const m = v => v === false ? "❌" : "✅";
  console.log("| Yoxlama | AquaLine | Carbex | Nəticə | Qeyd |\n|---|---|---|---|---|");
  for (const r of rows) console.log(`| ${r.name} | ${m(r.a)} | ${m(r.c)} | ${r.ok ? "✅" : "❌"} | ${r.note} |`);
  const fail = rows.filter(r => !r.ok).length;
  console.log(fail ? `\nVIZUAL QA UĞURSUZ: ${fail}` : "\nVIZUAL QA KEÇDİ");
  fs.writeFileSync(path.join(__dirname, "visual_qa_result.json"), JSON.stringify(rows, null, 1));
  process.exitCode = fail ? 1 : 0;
}
main().catch(e => { console.error(e); process.exit(2); });
