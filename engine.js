/* Kök Səbəb Agenti – universal analiz mühərriki.
 * Zavoddan asılı deyil: bütün adlar, vahidlər, normalar və şablonlar config.json və datadan gəlir.
 * Giriş: { config, olcmeler (CSV mətni və ya sətir massivi), hadiseler (CSV mətni və ya sətir massivi) }
 * Çıxış: Engine.run(pkg) -> nəticə obyekti (göstəricilər, xanalar, fərziyyələr, paylar, tapşırıqlar, event jurnalı)
 * Brauzerdə window.Engine, Node-da module.exports.
 */
(function (root) {
  "use strict";

  /* ---------------- köməkçilər ---------------- */
  function parseCSV(text) {
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); cur = ""; if (row.length > 1 || row[0] !== "") rows.push(row); row = [];
      } else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    const head = rows.shift().map(h => h.trim());
    return rows.map((r, i) => { const o = { _setir: i + 2 }; head.forEach((h, j) => o[h] = (r[j] ?? "").trim()); return o; });
  }
  const num = s => (s === "" || s == null) ? null : +s;
  function median(a) {
    const v = a.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y);
    if (!v.length) return NaN; const m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }
  const mad = a => { const m = median(a); return 1.4826 * median(a.map(x => Math.abs(x - m))); };
  function percentile(a, p) {          // pandas/numpy "linear" metodu
    const v = a.filter(x => x != null).sort((x, y) => x - y); if (!v.length) return NaN;
    const k = (v.length - 1) * p / 100, f = Math.floor(k), c = Math.ceil(k);
    return f === c ? v[f] : v[f] + (v[c] - v[f]) * (k - f);
  }
  const sum = a => a.reduce((s, x) => s + (x || 0), 0);
  const weekday = d => new Date(d + "T00:00:00Z").getUTCDay();

  const NB = " ";
  const fmt = {
    int: v => { const n = Math.round(Math.abs(v)); return (v < 0 && n ? "−" : "") + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB); },
    dec: (v, d = 1) => { const a = Math.abs(v).toFixed(d); return (v < 0 && +a ? "−" : "") + a.replace(".", ","); },
    pct: (v, d = 1) => fmt.dec(v * 100, d) + "%",
    auto: v => Math.abs(v) >= 100 ? fmt.int(v) : (Number.isInteger(v) ? String(v) : fmt.dec(v, Math.abs(v) < 1 ? 3 : 1).replace(/(,\d*?)0+$/, "$1").replace(/,$/, "")),
    AY: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"],
    AYQ: ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"],
    HG: ["bazar", "bazar ertəsi", "çərşənbə axşamı", "çərşənbə", "cümə axşamı", "cümə", "şənbə"],
    date: s => { const [, m, d] = s.split("-").map(Number); return d + " " + fmt.AY[m - 1]; },
    dateS: s => { const [, m, d] = s.split("-").map(Number); return d + " " + fmt.AYQ[m - 1]; },
  };
  const tpl = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const lc1 = s => (s && /^\p{Lu}\p{Ll}/u.test(s)) ? s[0].toLocaleLowerCase("az") + s.slice(1) : s;   // kodları (P05-088, TJ-1) toxunmur
  const uc1 = s => s ? s[0].toLocaleUpperCase("az") + s.slice(1) : s;
  const unitOf = h => { const p = String(h.teyin).split(", "); return { ad: p[0], vahid: p[1] ? " " + p[1] : "" }; };
  const lines = rows => { const n = rows.map(r => r._setir).sort((a, b) => a - b); return n.length > 1 && n[n.length - 1] - n[0] === n.length - 1 ? `${n[0]}–${n[n.length - 1]}` : n.join(", "); };

  /* ---------------- hazırlıq ---------------- */
  function prepare(pkg) {
    const C = pkg.config;
    const olc = (typeof pkg.olcmeler === "string" ? parseCSV(pkg.olcmeler) : pkg.olcmeler).map(r => ({ ...r, deyer: num(r.deyer) }));
    const had = (typeof pkg.hadiseler === "string" ? parseCSV(pkg.hadiseler) : pkg.hadiseler)
      .map(r => ({ ...r, deyer: num(r.deyer), norma_min: num(r.norma_min), norma_max: num(r.norma_max) }));
    const V = new Map(), L = new Map();
    for (const r of olc) { const k = `${r.tarix}|${r.xett}|${r.novbe}|${r.gosterici}`; V.set(k, r.deyer); L.set(k, r._setir); }
    const days = [...new Set(olc.map(r => r.tarix))].sort();
    const cells = []; for (const x of C.xetler) for (const n of C.novbeler) cells.push({ xett: x, novbe: n, key: x + "|" + n });
    const get = (d, x, n, g) => V.get(`${d}|${x}|${n}|${g}`);
    const line = (d, x, n, g) => L.get(`${d}|${x}|${n}|${g}`);
    return { C, olc, had, days, cells, get, line };
  }

  // faiz_bazasi: "istehsal+brak" kimi ifadəni xanada hesabla
  const baseExpr = (P, expr, d, c) => sum(String(expr).split("+").map(g => P.get(d, c.xett, c.novbe, g.trim())));

  /* ---------------- Aşkarlayıcı ---------------- */
  function detectEsas(P) {
    const C = P.C, g = C.esas_gosterici, W = C.baza_pencere_gun || 28, today = P.days[P.days.length - 1];
    const d = P.days.map(t => ({ tarix: t, wd: weekday(t), v: sum(P.cells.map(c => P.get(t, c.xett, c.novbe, g))) }));
    const hist = d.filter(r => r.tarix < today);
    const allMed = median(hist.map(r => r.v)), wdf = {};
    for (let w = 0; w < 7; w++) { const a = hist.filter(r => r.wd === w).map(r => r.v); wdf[w] = a.length ? median(a) / allMed : 1; }
    d.forEach(r => { r.wdf = wdf[r.wd]; r.desez = r.v / r.wdf; });
    d.forEach((r, i) => {
      const win = d.slice(Math.max(0, i - W), i).map(x => x.desez);
      r.baza = win.length >= 7 ? median(win) : null;
      r.gozlenen = r.baza == null ? null : r.baza * r.wdf;
      r.sapma = r.gozlenen == null ? null : r.v / r.gozlenen - 1;
    });
    const h = d.filter(r => r.tarix < today && r.sapma != null).map(r => r.sapma);
    const m = median(h), s = mad(h);
    d.forEach(r => { r.z = r.sapma == null ? null : (r.sapma - m) / s; });
    return d;
  }
  function detectRate(P, g, def) {
    const today = P.days[P.days.length - 1];
    const d = P.days.map(t => {
      const v = sum(P.cells.map(c => P.get(t, c.xett, c.novbe, g)));
      const b = def.faiz_bazasi ? sum(P.cells.map(c => baseExpr(P, def.faiz_bazasi, t, c))) : null;
      return { tarix: t, v, rate: b ? v / b : v };
    });
    const h = d.filter(r => r.tarix < today).map(r => r.rate), m = median(h), s = mad(h);
    d.forEach(r => r.z = (r.rate - m) / s);
    return { series: d, med: m };
  }
  // xana (xətt × növbə) səviyyəsində dərəcə: əsas göstərici üçün plan icrası, itki göstəriciləri üçün faiz bazası
  function cellRate(P, g, d, c) {
    const C = P.C, def = C.gostericiler[g] || {};
    const v = P.get(d, c.xett, c.novbe, g); if (v == null) return null;
    if (g === C.esas_gosterici) { const p = P.get(d, c.xett, c.novbe, C.plan_gosterici); return p ? v / p : null; }
    if (def.faiz_bazasi) { const b = baseExpr(P, def.faiz_bazasi, d, c); return b ? v / b : null; }
    return v;
  }
  function cellZ(P) {
    const C = P.C, today = P.days[P.days.length - 1], thr = C.anomaliya_z || 3;
    const out = {};       // out[cell][g] = {days: {tarix: z}, med, mad}
    for (const c of P.cells) {
      out[c.key] = {};
      for (const g of Object.keys(C.gostericiler)) {
        const all = P.days.map(d => [d, cellRate(P, g, d, c)]);
        const h = all.filter(([d, v]) => d < today && v != null).map(([, v]) => v);
        const m = median(h), s = mad(h) || 1e-9, z = {};
        for (const [d, v] of all) if (v != null) z[d] = (v - m) / s;
        out[c.key][g] = { z, med: m };
      }
    }
    const bad = (g, z) => (C.gostericiler[g].yaxsi === "yuxari" ? -z : z) > thr;
    return { Z: out, bad };
  }

  /* ---------------- Kontrfaktual (Skeptikin hesab əsası) ---------------- */
  function itkiGostericileri(C) {
    const o = {}; for (const [g, d] of Object.entries(C.gostericiler)) if (d.itki_tipi) o[d.itki_tipi] = g; return o;
  }
  function counterfactual(P, day) {
    const C = P.C, E = C.esas_gosterici, PL = C.plan_gosterici, PV = C.plan_vaxt_gosterici, IT = itkiGostericileri(C);
    const gD = IT.dayanma, gB = IT.brak, defB = gB ? C.gostericiler[gB] : null;
    const histDays = P.days.filter(d => d < day);
    return P.cells.map(c => {
      const H = histDays.filter(d => P.get(d, c.xett, c.novbe, E) != null);
      const yieldMed = median(H.map(d => P.get(d, c.xett, c.novbe, E) / P.get(d, c.xett, c.novbe, PL)));
      const dtMed = gD ? median(H.map(d => P.get(d, c.xett, c.novbe, gD))) : 0;
      const brMed = gB ? median(H.map(d => P.get(d, c.xett, c.novbe, gB) / baseExpr(P, defB.faiz_bazasi, d, c))) : 0;
      const gpm = median(H.map(d => P.get(d, c.xett, c.novbe, E) / (P.get(d, c.xett, c.novbe, PV) - (gD ? P.get(d, c.xett, c.novbe, gD) : 0))));
      const plan = P.get(day, c.xett, c.novbe, PL), fakt = P.get(day, c.xett, c.novbe, E);
      const dt = gD ? P.get(day, c.xett, c.novbe, gD) : 0, br = gB ? P.get(day, c.xett, c.novbe, gB) : 0;
      const gozlenen = plan * yieldMed, itki = Math.max(0, gozlenen - fakt);
      const artiq_dt = Math.max(0, dt - dtMed);
      const artiq_brak = gB ? Math.max(0, br - baseExpr(P, defB.faiz_bazasi, day, c) * brMed) : 0;
      return { ...c, plan, fakt, gozlenen, itki, dt, dtMed, artiq_dt, berpa: { dayanma: artiq_dt * gpm, brak: artiq_brak }, artiq_brak, brMed, br };
    });
  }
  function explain(P, day) {
    const T = counterfactual(P, day), L = sum(T.map(t => t.itki)), G = sum(T.map(t => t.gozlenen));
    const pay = {}, novbePay = {}, xettPay = {};
    for (const tip of ["dayanma", "brak"]) {
      const s = sum(T.map(t => t.berpa[tip])); pay[tip] = L ? s / L : 0; novbePay[tip] = {};
      for (const n of P.C.novbeler) novbePay[tip][n] = s ? sum(T.filter(t => t.novbe === n).map(t => t.berpa[tip])) / s : 0;
    }
    for (const x of P.C.xetler) xettPay[x] = L ? sum(T.filter(t => t.xett === x).map(t => t.itki)) / L : 0;
    return { T, itki: L, gozlenen: G, fakt: sum(T.map(t => t.fakt)), dusme: G ? L / G : 0, pay, izahsiz: Math.max(0, 1 - pay.dayanma - pay.brak), novbePay, xettPay };
  }
  function money(X, xercler) {
    let lost = 0, brak = 0, dt = 0;
    for (const t of X.T) { lost += t.itki * (xercler.marja[t.xett] || 0); brak += t.artiq_brak * (xercler.brak_xerci[t.xett] || 0); dt += t.artiq_dt; }
    dt = dt / 60 * (xercler.saatliq_xerc || 0);
    return { marja_itkisi: lost, brak_xerci: brak, dayanma_xerci: dt, cem: lost + brak + dt };
  }
  function dayanmaBerpa(X, xercler) {     // dayanma normaya qayıtsaydı qaytarılan manat
    let c = 0, m = 0; for (const t of X.T) { c += t.berpa.dayanma * (xercler.marja[t.xett] || 0); m += t.artiq_dt; }
    return c + m / 60 * (xercler.saatliq_xerc || 0);
  }
  function zavodItkileri(P, xercler) {
    const C = P.C, today = P.days[P.days.length - 1], H = P.days.filter(d => d < today), k = 365 / H.length;
    const IT = itkiGostericileri(C); let b = 0, dt = 0;
    for (const d of H) for (const c of P.cells) {
      if (IT.brak) b += (P.get(d, c.xett, c.novbe, IT.brak) || 0) * ((xercler.marja[c.xett] || 0) + (xercler.brak_xerci[c.xett] || 0));
      if (IT.dayanma) dt += P.get(d, c.xett, c.novbe, IT.dayanma) || 0;
    }
    return { brak_azn_il: b * k, dayanma_saat_il: dt / 60 * k, gun_sayi: H.length };
  }
  function startap(gunluk, f, nXett) {
    const qarsi = gunluk * (f.agentsiz_gun - f.agentle_saat / 24), illik = qarsi * f.hadise_ilde;
    const xerc = f.abune_xett_ay * 12 * nXett, tot = xerc + f.qurulum;
    return { hadise_qenaet: qarsi, illik_qenaet: illik, illik_xerc: xerc, roi_x: illik > 0 ? illik / tot : 0, geri_odenme_gun: illik > 0 ? tot / illik * 365 : Infinity };
  }

  /* ---------------- əsas axın ---------------- */
  function run(pkg) {
    const P = prepare(pkg), C = P.C, today = P.days[P.days.length - 1], thr = C.anomaliya_z || 3;
    const KEY = Object.keys(C.gostericiler), IT = itkiGostericileri(C);
    const MEN = C.menbeler || {}, rol = m => (MEN[m] || {}).rol;
    const gAd = g => (C.gostericiler[g] || C.serait_gostericileri?.[g] || {}).ad || g;
    const gQisa = g => lc1((C.gostericiler[g] || {}).qisa || gAd(g));
    const log = [], say = (agent, kind, text, src, extra) => log.push({ agent, kind, text, src: src || "", ...(extra || {}) });
    const hRef = h => `hadiseler.csv · ${h.hadise_id}, sətir ${h._setir}`;
    const oRef = (d, c, g) => { const l = P.line(d, c.xett, c.novbe, g); return l ? `olcmeler.csv, sətir ${l}` : "olcmeler.csv"; };
    const cellName = c => `${c.xett} · ${c.novbe}`;

    /* 1) Aşkarlayıcı */
    const esas = detectEsas(P), kpi = {}, kpiMed = {};
    kpi[C.esas_gosterici] = esas.map(r => ({ tarix: r.tarix, v: r.v, gozlenen: r.gozlenen, z: r.z, rate: r.v }));
    for (const g of KEY) if (g !== C.esas_gosterici) { const r = detectRate(P, g, C.gostericiler[g]); kpi[g] = r.series; kpiMed[g] = r.med; }
    const kT = g => kpi[g][kpi[g].length - 1];
    const dayBad = (g, z) => z != null && (C.gostericiler[g].yaxsi === "yuxari" ? -z : z) > thr;
    const { Z, bad } = cellZ(P);
    const anomCells = P.cells.filter(c => KEY.some(g => Z[c.key][g].z[today] != null && bad(g, Z[c.key][g].z[today])));
    const isAnom = (c, d = today, gs = KEY) => gs.some(g => Z[c.key][g].z[d] != null && bad(g, Z[c.key][g].z[d]));
    const X = explain(P, today);
    const cfRow = c => X.T.find(t => t.key === c.key);
    const flagged = KEY.filter(g => dayBad(g, kT(g).z));
    const histDays = P.days.filter(d => d < today);
    const mainTip = (X.pay.brak >= X.pay.dayanma) ? "brak" : "dayanma";

    say("detector", "basla", `Son ${C.baza_pencere_gun} günün bazası ilə ${KEY.length} göstəricini yoxlayıram; həftə günü mövsümiliyi çıxılır, həyəcan həddi |z| > ${thr}.`, `olcmeler.csv, ${P.olc.length} sətir`);
    for (const g of KEY) {
      const r = kT(g), def = C.gostericiler[g];
      let t;
      if (g === C.esas_gosterici) t = `${def.ad}: ${fmt.date(today)} ${fmt.int(r.v)} ${def.vahid}, gözlənən ${fmt.int(r.gozlenen)}. z = ${fmt.dec(r.z)}.`;
      else if (def.faiz_bazasi && def.faiz_bazasi.split("+").includes(g)) t = `${def.ad}: ${fmt.pct(kpiMed[g])} → ${fmt.pct(r.rate)}, z = ${fmt.int(r.z)}.`;
      else t = `${def.ad}: cəmi ${fmt.int(r.v)} ${def.vahid}, z = ${fmt.dec(r.z)}${dayBad(g, r.z) ? "." : " – gün üzrə normal."}`;
      say("detector", "kpi", t, `olcmeler.csv · ${g}, ${fmt.date(today)}`, { g, flagged: dayBad(g, r.z) });
    }
    const hidden = KEY.filter(g => !dayBad(g, kT(g).z) && anomCells.some(c => bad(g, Z[c.key][g].z[today])));
    for (const g of hidden) {
      const c = anomCells.filter(c => bad(g, Z[c.key][g].z[today])).sort((a, b) => Z[b.key][g].z[today] - Z[a.key][g].z[today])[0];
      const v = P.get(today, c.xett, c.novbe, g);
      say("detector", "gizli", `Gün üzrə ${gQisa(g)} normal görünür, amma ${cellName(c)}: ${fmt.int(v)} ${C.gostericiler[g].vahid}, norma ${fmt.int(cfRow(c).dtMed ?? Z[c.key][g].med)}.`, oRef(today, c, g), { g, cell: c.key });
    }
    say("detector", "xanalar", `${flagged.length} göstərici işarələndi. Anomaliyalı xanalar: ${anomCells.map(cellName).join(", ") || "yoxdur"}.`, "xətt × növbə z-skoru", { cells: anomCells.map(c => c.key) });

    /* 2) Müstəntiq – fərziyyələr datadan */
    const N = C.ferziyye_pencere_gun || C["fərziyyə_pencere_gun"] || 3;
    const winStart = P.days[Math.max(0, P.days.length - N)];
    const inWin = h => h.tarix >= winStart && h.tarix <= today;
    const outOfNorm = h => h.deyer != null && ((h.norma_min != null && h.deyer < h.norma_min) || (h.norma_max != null && h.deyer > h.norma_max));
    const normTxt = h => h.norma_min != null ? `≥ ${fmt.auto(h.norma_min)}` : `≤ ${fmt.auto(h.norma_max)}`;
    const usage = P.had.filter(h => rol(h.menbe) === "istifade");
    const usedIn = (obj, d) => usage.filter(u => u.obyekt === obj && (d == null || u.tarix === d));
    const cellOf = h => P.cells.filter(c => (!h.xett || c.xett === h.xett) && (!h.novbe || c.novbe === h.novbe));
    const H = [];
    say("investigator", "basla", `${anomCells.length} anomaliyalı xana üçün son ${N} günün qeydlərini, normadan kənar dəyərləri, partiya istifadəsini və şərait ölçülərini yığıram.`,
      `hadiseler.csv, ${P.had.length} sətir`);

    // (i) səbəb-tipli mənbədə, anomaliyalı xanada, pəncərədəki hadisələr (məs. təmir qeydləri)
    for (const h of P.had.filter(h => rol(h.menbe) === "sebeb" && (h.xett || h.novbe) && inWin(h))) {
      const cs = cellOf(h).filter(c => anomCells.some(a => a.key === c.key)); if (!cs.length) continue;
      const m = MEN[h.menbe], g = IT[m.itki_tipi], c = cs[0];
      const sebeb = h.teyin.includes(": ") ? h.teyin.split(": ").pop() : h.teyin;
      const found = [{ t: `${fmt.date(h.tarix)} ${lc1(h.novbe)}: ${h.xett} ${lc1(h.obyekt)} – „${lc1(sebeb)}”.` + (g ? ` Növbə ${gQisa(g)} ${fmt.int(P.get(today, c.xett, c.novbe, g))} ${C.gostericiler[g].vahid}, norma ${fmt.int(cfRow(c).dtMed)}.` : ""), s: hRef(h) + (g ? " · " + oRef(today, c, g) : "") }];
      H.push({ id: "h" + H.length, tip: "hadise", menbe: h.menbe, itki_tipi: m.itki_tipi, ad: tpl(m.ad_sablon || "{obyekt}", h), obyekt: h.obyekt, hadise: h, sebeb, cells: cs, found });
    }
    // (ii) pəncərədə normadan kənar dəyəri olan obyektlər (partiya, təchizat...) + (iii) anomaliyalı xanada istifadə olunan obyektlər
    const objs = new Map();
    for (const h of P.had.filter(h => rol(h.menbe) === "sebeb" && !h.xett && !h.novbe && inWin(h) && outOfNorm(h))) objs.set(h.obyekt, h.menbe);
    for (const c of anomCells) for (const u of usage.filter(u => u.tarix === today && u.xett === c.xett && u.novbe === c.novbe)) {
      const src = P.had.find(h => h.obyekt === u.obyekt && rol(h.menbe) === "sebeb"); if (src) objs.set(u.obyekt, src.menbe);
    }
    for (const [obj, menbe] of objs) {
      const m = MEN[menbe] || {}, rows = P.had.filter(h => h.obyekt === obj && h.menbe === menbe);
      const bad_ = rows.filter(outOfNorm), desc = rows.find(h => h.deyer == null && h.status);
      const cs = P.cells.filter(c => usedIn(obj, today).some(u => u.xett === c.xett && u.novbe === c.novbe));
      const found = [];
      if (bad_.length) found.push({ t: `${fmt.date(bad_[0].tarix)}: ${obj}${desc ? " (" + desc.teyin + ")" : ""}. ` + bad_.map(h => { const u = unitOf(h); return `${u.ad} ${fmt.auto(h.deyer)}${u.vahid}, norma ${normTxt(h)}`; }).join("; ") + ".", s: bad_.map(h => hRef(h)).join(" · ") });
      if (desc && desc.status && bad_.length) found.push({ t: `Qəbul qeydi: „${lc1(desc.status)}”.`, s: hRef(desc) });
      const symp = P.had.filter(h => rol(h.menbe) === "simptom" && h.obyekt === obj && h.tarix === today && outOfNorm(h)).sort((a, b) => b.deyer - a.deyer);
      if (symp.length) found.push({ t: `${fmt.date(today)} ${lc1(symp[0].novbe)}: ${symp[0].xett} – „${lc1(symp[0].teyin)}” ${fmt.auto(symp[0].deyer)}${(MEN[symp[0].menbe] || {}).vahid || ""}, norma ${normTxt(symp[0])}.`, s: hRef(symp[0]) });
      if (cs.length) found.push({ t: `${obj} bu gün ${cs.map(cellName).join(", ")} xanalarında istifadə olunur.`, s: `hadiseler.csv, sətir ${lines(usedIn(obj, today))}` });
      if (!found.length) continue;
      H.push({ id: "h" + H.length, tip: "obyekt", menbe, itki_tipi: m.itki_tipi, ad: tpl(m.ad_sablon || "{obyekt}", { obyekt: obj }), obyekt: obj, rows, bad: bad_, cells: cs, symp, found });
    }
    // (iv) normadan kənar şərait ölçüləri (zavod səviyyəsində, xett boş ola bilər)
    const pc = C.serait_persentil || 5;
    for (const [g, def] of Object.entries(C.serait_gostericileri || {})) {
      // hər şərait göstəricisi üçün bir fərziyyə: təsir etdiyi itki tipinin ən çox cəmləndiyi növbədən başlayaraq
      const order = Object.entries(X.novbePay[def.tesir] || {}).sort((x, y) => y[1] - x[1]).map(e => e[0]);
      const before = H.length;
      for (const n of order.length ? order : C.novbeler) {
        if (H.length > before) break;
        const xs = [...new Set(P.olc.filter(r => r.gosterici === g && r.novbe === n).map(r => r.xett))];
        for (const x of xs) {
          const affected = P.cells.filter(c => c.novbe === n && (!x || c.xett === x));
          if (!affected.some(c => anomCells.some(a => a.key === c.key))) continue;
          const v = P.get(today, x, n, g); if (v == null) continue;
          const hv = histDays.map(d => P.get(d, x, n, g)).filter(v => v != null);
          const lo = def.norma_min ?? percentile(hv, pc), hi = def.norma_max ?? percentile(hv, 100 - pc);
          const side = v < lo ? "asagi" : v > hi ? "yuxari" : null; if (!side) continue;
          const lim = side === "asagi" ? lo : hi;
          H.push({ id: "h" + H.length, tip: "serait", g, itki_tipi: def.tesir, ad: `${def.ad} (${lc1(n)})`, novbe: n, xett: x, side, v, lim, cells: affected,
            found: [{ t: `${fmt.date(today)} ${lc1(n)}: ${lc1(def.ad)} ${fmt.dec(v)} ${def.vahid}; ${def.norma_min != null || def.norma_max != null ? "norma" : `tarixi ${side === "asagi" ? pc : 100 - pc}% həddi`} ${fmt.dec(lim)} ${def.vahid}.`, s: oRef(today, { xett: x, novbe: n }, g) }] });
        }
      }
    }
    // (v) əsas itki tipinin bir növbədə cəmlənməsi -> növbə amili
    {
      const sh = X.novbePay[mainTip], top = Object.entries(sh).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] > 0.5) {
        const g = IT[mainTip];
        H.push({ id: "h" + H.length, tip: "novbe", itki_tipi: mainTip, ad: tpl(C.novbe_amili_sablon || "{novbe} amili", { novbe: top[0] }), novbe: top[0], cells: P.cells.filter(c => c.novbe === top[0]),
          found: [{ t: `${uc1(gQisa(g))} artımının ${fmt.pct(top[1])}-i bir növbədə cəmlənib: ${lc1(top[0])}.`, s: "kontrfaktual hesab · olcmeler.csv" }] });
      }
    }
    for (const h of H) { h.found.forEach((f, i) => say("investigator", i === 0 ? "ferziyye" : "subut", f.t, f.s, { hyp: h.id })); }

    // Əvvəlki oxşar hal: eyni göstərici gün səviyyəsində anomal + eyni xanada həll olunmuş hadisə
    let presedent = null;
    for (const tip of [mainTip, mainTip === "brak" ? "dayanma" : "brak"]) {
      const g = IT[tip]; if (!g || presedent) continue;
      const past = kpi[g].filter(r => r.tarix < today && dayBad(g, r.z)).map(r => r.tarix).reverse();
      for (const d of past) {
        const cs = anomCells.filter(c => bad(g, Z[c.key][g].z[d] ?? 0));
        const ev = P.had.find(h => h.tarix === d && rol(h.menbe) === "sebeb" && String(h.status).startsWith(C.hell_statusu || "Həll") && cs.some(c => (!h.xett || h.xett === c.xett) && (!h.novbe || h.novbe === c.novbe)));
        if (ev) { presedent = { tarix: d, g, tip, hadise: ev, z: kpi[g].find(r => r.tarix === d).z }; break; }
      }
    }
    if (presedent) {
      const ev = presedent.hadise;
      say("investigator", "presedent", `Əvvəlki oxşar hal: ${fmt.date(presedent.tarix)}, ${ev.xett} ${lc1(ev.novbe)} – „${lc1(ev.teyin.split(": ").pop())}”. Status: ${lc1(ev.status)}. Görülən iş: ${lc1(ev.gorulen_is || "–")}.`, hRef(ev));
    }

    /* 3) Skeptik – kontrfaktual + rədd qaydaları */
    const minPay = C.min_pay ?? 0.05;
    say("skeptic", "basla", `${H.length} fərziyyəni 3 qayda ilə sınayıram: (a) eyni şərt keçmişdə olub, amma anomaliya olmayıb; (b) təsir etdiyi xana anomaliyalı deyil; (c) itki tipinin payı ${fmt.pct(minPay, 0)}-dən azdır.`, "kontrfaktual hesab");
    for (const h of H) {
      const g = IT[h.itki_tipi], tests = [];
      // (a)
      let a = { ok: true, na: true };
      if (h.tip === "serait") {
        const cmp = h.side === "asagi" ? (v => v <= h.v) : (v => v >= h.v);
        const prev = histDays.slice().reverse().find(d => { const v = P.get(d, h.xett, h.novbe, h.g); return v != null && cmp(v) && !anomCells.filter(c => h.cells.some(x => x.key === c.key)).some(c => isAnom(c, d, g ? [g] : KEY)); });
        a = { ok: !prev, na: false };
        if (prev) {
          const c = anomCells.find(c => h.cells.some(x => x.key === c.key)), r = cellRate(P, g, prev, c);
          a.t = `${fmt.date(prev)} ${lc1(h.novbe)} də ${lc1(gAd(h.g))} ${fmt.dec(P.get(prev, h.xett, h.novbe, h.g))} ${C.serait_gostericileri[h.g].vahid} idi, amma ${gQisa(g)} normal idi (${fmt.pct(r)})`;
          a.s = oRef(prev, { xett: h.xett, novbe: h.novbe }, h.g) + " · " + oRef(prev, c, g);
        }
      } else if (h.tip === "hadise") {
        const prev = P.had.filter(x => x.tarix < winStart && x.menbe === h.menbe && x.obyekt === h.obyekt && x.deyer != null && x.deyer >= h.hadise.deyer)
          .find(x => !cellOf(x).some(c => isAnom(c, x.tarix, g ? [g] : KEY)));
        a = { ok: !prev, na: false };
        if (prev) { a.t = `${fmt.date(prev.tarix)} də ${lc1(h.obyekt)} eyni ölçüdə qeydə alınıb, amma anomaliya olmayıb`; a.s = hRef(prev); }
      } else if (h.tip === "obyekt" && h.bad.length) {
        const others = new Set(P.had.filter(x => x.obyekt !== h.obyekt && x.tarix < winStart && outOfNorm(x) && h.bad.some(b => b.teyin === x.teyin)).map(x => x.obyekt));
        const clean = [...others].find(o => { const us = usedIn(o); return us.length && !us.some(u => isAnom(P.cells.find(c => c.xett === u.xett && c.novbe === u.novbe), u.tarix, g ? [g] : KEY)); });
        a = { ok: !clean, na: false, sup: [...others].filter(o => o !== clean) };
        if (clean) { a.t = `${clean} də eyni parametrdə normadan kənar idi, amma istifadə olunduğu xanalarda anomaliya olmayıb`; a.s = "hadiseler.csv · " + clean; }
      }
      tests.push({ k: "a", ...a });
      // (b)
      const notAnom = h.cells.filter(c => !anomCells.some(a => a.key === c.key));
      let b;
      if (h.tip === "obyekt" && !h.cells.length) b = { ok: false, t: `${h.obyekt} üçün anomaliyalı xanalarda istifadə qeydi yoxdur`, s: "hadiseler.csv · istifadə" };
      else if (notAnom.length) {
        const c = notAnom[0], r = g ? cellRate(P, g, today, c) : null;
        b = { ok: false, t: `${cellName(c)} eyni şəraitdə anomaliyasız işləyib${r != null ? ` (${gQisa(g)} ${C.gostericiler[g].faiz_bazasi?.includes(g) ? fmt.pct(r) : fmt.auto(r)})` : ""}`, s: g ? oRef(today, c, g) : "" };
      } else b = { ok: true, t: `Təsir etdiyi xanalar anomaliyalıdır: ${h.cells.map(cellName).join(", ")}.` };
      tests.push({ k: "b", ...b });
      // (c)
      const p = X.pay[h.itki_tipi] ?? 0;
      tests.push({ k: "c", ok: p >= minPay, p, t: p >= minPay ? `${gQisa(g)} payı ${fmt.pct(p)}.` : `${gQisa(g)} payı ${fmt.pct(p)} – ${fmt.pct(minPay, 0)}-dən azdır`, s: "kontrfaktual hesab" });
      h.tests = tests;
      const app = tests.filter(t => !t.na);
      h.conf = app.filter(t => t.ok).length / app.length;
      h.ok = tests.every(t => t.ok);
      h.fail = tests.find(t => !t.ok);
      h.reject = h.fail ? h.fail.t : "";
    }
    // paylar: təsdiqlənmiş fərziyyələr öz itki tipinin payını bölüşür
    for (const tip of ["dayanma", "brak"]) {
      const ok = H.filter(h => h.ok && h.itki_tipi === tip); ok.forEach(h => h.pay = X.pay[tip] / ok.length);
    }
    const okH = H.filter(h => h.ok).sort((a, b) => b.pay - a.pay);
    const izahsiz = Math.max(0, 1 - sum(okH.map(h => h.pay)));
    if (presedent) { const tgt = okH.find(h => h.itki_tipi === presedent.tip); if (tgt) tgt.presedent = presedent; }
    for (const h of [...H.filter(h => !h.ok), ...H.filter(h => h.ok)]) {
      let t;
      if (!h.ok) t = `${h.ad}: rədd – ${h.reject}.`;
      else {
        const extra = h.presedent ? ` Əvvəlki oxşar hal ${fmt.date(h.presedent.tarix)}: ${lc1((h.presedent.hadise.gorulen_is || "").split(";")[0])}.` : "";
        t = `${h.ad}: təsdiq, ${h.tests.filter(x => !x.na && x.ok).length}/${h.tests.filter(x => !x.na).length} yoxlama keçdi; ${gQisa(IT[h.itki_tipi])} payı ${fmt.pct(h.pay)}.${extra}`;
      }
      say("skeptic", "test", t, h.ok ? (h.found[0] || {}).s : h.fail.s, { hyp: h.id, ok: h.ok });
    }
    say("skeptic", "yekun", `${okH.length} səbəb qaldı: ${okH.map(h => lc1(h.ad)).join(" və ")}. ${H.length - okH.length} fərziyyə rədd edildi. ${fmt.pct(izahsiz)} izah olunmur.`);

    /* 4) Əməliyyat – manat və tapşırıqlar */
    const xc = C.xercler, M = money(X, xc), TS = C.tapsiriq_sablonlari || {};
    say("operations", "basla", `Kontrfaktual: hər itki tipini bazaya qaytarıb bərpa olunan həcmi sayıram. Cəm itki ${fmt.int(X.itki)} ${C.gostericiler[C.esas_gosterici].vahid}.`, "kontrfaktual hesab");
    say("operations", "bolgu", okH.map(h => `${lc1(h.ad)} ${fmt.pct(h.pay)}`).join(", ") + `; izah olunmur ${fmt.pct(izahsiz)}.`, "kontrfaktual hesab");
    say("operations", "manat", `Manatla: marja itkisi ${fmt.int(M.marja_itkisi)} + ${gQisa(IT.brak || "")} materialı ${fmt.int(M.brak_xerci)} + boş dayanma ${fmt.int(M.dayanma_xerci)} = ${fmt.int(M.cem)} AZN.`, "config.xercler");
    const tasks = [];
    for (const h of okH) {
      const m = MEN[h.menbe] || {};
      if (h.tip === "obyekt") {
        const first = usedIn(h.obyekt).map(u => u.tarix).sort()[0] || today;
        const prevUse = usage.filter(u => u.tarix < first && h.cells.some(c => c.xett === u.xett && c.novbe === u.novbe) && u.obyekt !== h.obyekt).sort((a, b) => a.tarix < b.tarix ? 1 : -1)[0];
        const backup = prevUse ? P.had.find(x => x.obyekt === prevUse.obyekt && x.menbe === h.menbe && x.deyer == null) || P.had.find(x => x.obyekt === prevUse.obyekt && x.menbe === h.menbe) || prevUse : null;
        tasks.push({ t: tpl(m.tapsiriq || "{obyekt}: yoxla", { obyekt: h.obyekt, ehtiyat: prevUse ? prevUse.obyekt : "–" }), w: m.mesul || "–", d: m.muddet || "", s: backup ? hRef(backup) : "" });
        if (h.presedent) {
          const ev = h.presedent.hadise, ps = TS.presedent || {};
          tasks.push({ t: tpl(ps.metn || "{is}", { is: (ev.gorulen_is || ev.teyin).split(";")[0], tarix: fmt.date(h.presedent.tarix) }), w: ev.mesul || "–", d: ps.muddet || "", s: hRef(ev) });
        }
        if (h.bad.length && TS.norma) tasks.push({ t: tpl(TS.norma.metn, { pozuntular: h.bad.map(b => { const [ad, vahid] = b.teyin.split(", "); return `${ad} ${normTxt(b)}${vahid ? " " + vahid : ""}`; }).join(", ") }), w: TS.norma.mesul || "–", d: TS.norma.muddet || "", s: h.bad.map(hRef)[0] });
      } else if (h.tip === "hadise") {
        tasks.push({ t: tpl(m.tapsiriq || "{obyekt}: {sebeb}", { obyekt: h.obyekt, sebeb: lc1(h.sebeb) }), w: h.hadise.mesul || m.mesul || "–", d: m.muddet || "", s: hRef(h.hadise) });
      }
    }
    say("operations", "tapsiriq", `${tasks.length} tapşırıq hazırdır.`, "");

    /* proqnoz: təsdiqlənmiş obyektin ehtiyatı neçə gün çatır */
    let proqnoz = null;
    const ob = okH.find(h => h.tip === "obyekt");
    if (ob) {
      const mq = (MEN[ob.menbe] || {}).miqdar_teyin, q = mq ? P.had.find(x => x.obyekt === ob.obyekt && x.teyin === mq) : null;
      const defB = IT.brak ? C.gostericiler[IT.brak] : null;
      const serf = sum(ob.cells.map(c => defB ? baseExpr(P, defB.faiz_bazasi, today, c) : P.get(today, c.xett, c.novbe, C.esas_gosterici)));
      if (q && serf) proqnoz = { obyekt: ob.obyekt, miqdar: q.deyer, serf, gun: q.deyer / serf, s: hRef(q) };
    }

    return {
      config: C, today, days: P.days, kpi, kpiMed, flagged, anomCells, Z, X, money: M, hyps: H, ok: okH, izahsiz, presedent, tasks, proqnoz, log,
      mainTip, IT, cellRate: (g, d, c) => cellRate(P, g, d, c), P,
      recompute(xercler, f) {
        const m = money(X, xercler), z = zavodItkileri(P, xercler);
        return { money: m, zavod: z, startap: startap(m.cem, f, C.xetler.length), dayanmaBerpa: dayanmaBerpa(X, xercler) };
      },
    };
  }

  const Engine = { run, parseCSV, fmt, median, percentile };
  if (typeof module !== "undefined" && module.exports) module.exports = Engine; else root.Engine = Engine;
})(typeof window !== "undefined" ? window : globalThis);
