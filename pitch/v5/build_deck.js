// CAUSA pitch V4 — doğma HTML slaydlar (1920×1080 səhnə, miqyaslanır). Rəqəmlər engine.js-dən.
// İşə salma: node pitch/v4/build_deck.js   → pitch/index.html (+ pitch/img/*) və CAUSA_Pitch_V4.html (tək fayl)
const fs = require("fs"), path = require("path");
const HERE = __dirname, ROOT = path.join(HERE, "..", ".."), IMG = path.join(HERE, "img");
global.window = global; require(path.join(ROOT, "data", "data.js")); const Engine = global.Engine || require(path.join(ROOT, "engine.js"));
const PK = window.DATA.paketler; const pkg = PK.find(p => p.id === "esas"); const R = Engine.run(pkg), C = R.config, F = Engine.fmt;
const FO = C.fokus_avadanliq, cells = R.X.T.filter(c => c.xett === FO.xett), rate = c => c.br / (c.fakt + c.br);
const plan = cells.reduce((s, c) => s + c.plan, 0), fakt = cells.reduce((s, c) => s + c.fakt, 0), peak = cells.reduce((a, b) => (rate(b) > rate(a) ? b : a));
const main = R.ok.find(h => h.menbe !== "temir"), side = R.ok.find(h => h !== main), rej = R.hyps.filter(h => !h.ok), pres = R.presedent;
const berpa = R.ok.reduce((s, h) => s + h.pay, 0), UNIT = C.gostericiler[C.esas_gosterici].vahid;
const iv = main.bad[0], kond = main.bad[1], symMax = main.symp.reduce((a, b) => (b.deyer > a.deyer ? b : a)), tRow = main.rows.find(r => /temperatur/i.test(r.teyin));
const nO = pkg.olcmeler.trim().split("\n").length - 1, nH = pkg.hadiseler.trim().split("\n").length - 1;
const D = (v, d) => String(+(+v).toFixed(d)).replace(".", ",");
const planShift = cells[0].plan, bph = Math.round(planShift / 8);
const N = { drop: F.pct(1 - fakt / plan), lost: F.int(plan - fakt), peak: F.pct(rate(peak)), norm: F.pct(peak.brMed), gun: C.biznes_ferziyyeleri.agentsiz_gun,
  p1: F.pct(main.pay), p2: F.pct(side.pay), pu: F.pct(R.izahsiz), berpaP: F.pct(berpa), berpaU: F.int(berpa * R.X.itki), rows: F.int(nO + nH), days: R.days.length, bph: F.int(bph) };
const others = PK.filter(p => p.id !== "esas").map(p => { const r = Engine.run(p); return { sahe: r.config.sahe, zavod: r.config.zavod.replace(/\s*\(.*\)$/, ""), top: r.ok[0].ad, pay: F.pct(r.ok[0].pay) }; });
const SITE = "https://causa-agent.vercel.app", LI = "https://www.linkedin.com/in/qurban-recebov/";
const QR = JSON.parse(fs.readFileSync(path.join(HERE, "..", "v3", "qr.json"), "utf8"));
const qrSvg = (m, fg = "#141414") => { const n = m.length; let r = ""; m.forEach((row, y) => { let x = 0; while (x < n) { if (row[x] === "1") { const x0 = x; while (x < n && row[x] === "1") x++; r += `<rect x="${x0}" y="${y}" width="${x - x0}" height="1"/>`; } else x++; } }); return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="${fg}">${r}</g></svg>`; };
const LOGO = '<svg viewBox="0 0 40 40" class="lg"><rect width="40" height="40" rx="11" fill="#141414"/><path d="M28 13.25A10.5 10.5 0 1 0 28 26.75" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="20" r="3.4" fill="#FACC15"/></svg>';
const b64 = p => "data:image/" + (p.endsWith(".png") ? "png" : p.endsWith(".svg") ? "svg+xml" : "jpeg") + ";base64," + fs.readFileSync(p).toString("base64");
const A4 = p => path.join(ROOT, "pitch", "assets", p);

const S = [];
const sl = (cls, html, notes, tm) => S.push({ cls, html, notes, tm });
const RC = R.recompute(C.xercler, C.biznes_ferziyyeleri), M = RC.money, ST = RC.startap, FZ = C.biznes_ferziyyeleri;
const AZN = v => F.int(Math.round(v)) + " AZN", fcA = R.proqnoz ? R.proqnoz.gun * M.cem * main.pay : 0;
const brMed = F.pct(peak.brMed);

sl("s-title", `
<div class="brand big">${LOGO}<b>CAUSA</b></div>
<h1 class="xl">Zavodda itkinin səbəbini<br><span class="o">3 gün yox, 1 dəqiqədə</span> tapır</h1>
<div class="chips3"><div><b class="r">${F.pct(-R.X.dusme)}</b><span>istehsal düşdü</span></div><div><b class="r">${N.p1}</b><span>əsas səbəb tapıldı</span></div><div><b class="g">+${N.berpaU}</b><span>şüşə/gün bərpa</span></div></div>
<div class="who">Qurban Rəcəbov · Data Analyst</div>
<div class="dashCard"><img src="@s1.jpg" alt="CAUSA dashboard"></div>
<div class="logos rt"><img src="@logo_4sim.png" alt="4SİM"><img src="@logo_supvc.png" alt="SUP.VC"></div>`,
"Salam, mən Qurban Rəcəbovam, data analitikəm. CAUSA zavodda itkinin səbəbini üç gün yox, bir dəqiqədə tapır. Bu səhər istehsal 17,7% düşüb — sistem səbəbi tapıb və gündə 87 min şüşənin bərpa yolunu göstərib.", "0:00");

sl("bl s-problem", `
<div class="kick">PROBLEM</div><h2>Göstərici pisləşir — səbəbi <span class="o">gec</span> bilinir</h2>
<div class="row3">
 <div class="stat red"><b>${F.pct(-R.X.dusme)}</b><span>istehsal bu gün</span><em>${F.int(R.X.itki)} şüşə itki</em></div>
 <div class="stat acc"><b>${N.gun} gün</b><span>səbəb axtarışı</span><em>təmir · anbar · lab ayrı-ayrı Excel</em></div>
 <div class="stat"><b>${F.int(Math.round(M.cem))}</b><span>AZN zərər / gün</span><em>təxmini · marja + material + dayanma</em></div>
</div>
<div class="q3"><span>Nə baş verdi?</span><span>Niyə?</span><span>Nə etməli?</span></div>`,
`Hər zavodda eyni problem var: göstərici pisləşir, amma səbəbi gec bilinir. Bu səhər nümunə zavodda istehsal ${F.pct(R.X.dusme)} düşüb. Səbəb adətən ${N.gun} gün müxtəlif Excel-lərdə axtarılır, bu müddətdə zavod gündə təxminən ${F.int(Math.round(M.cem))} manat itirir. CAUSA üç suala cavab verir.`, "0:15");

sl("s-plant2", `
<div class="kick">HƏLL · NECƏ</div><h2>Zavodun öz qeydləri → 4 AI agent → 3 cavab</h2>
<div class="p2"><div class="pimg"><img src="@s2.jpg" alt="CAUSA səbəb paneli"></div>
<div class="pf"><div><b>2 CSV</b><span>ölçmələr + hadisələr</span></div><div><b>0</b><span>yeni sensor</span></div><div><b>${N.rows}</b><span>sətir · ${N.days} gün</span></div><div><b>&lt; 1 dəq</b><span>3 gün əvəzinə</span></div></div></div>
<div class="dflow"><span>Maşınlar · PLC</span><em>→</em><span>OPC UA / MES / Excel</span><em>→</em><span class="hi">olcmeler.csv · hadiseler.csv</span><em>→</em><span class="dk">CAUSA · 4 AI agent</span><em>→</em><span>Nə · Niyə · Nə etməli</span></div>
<div class="note">Nümunə: AquaLine su qablaşdırma zavodu · 2 xətt · ${N.bph} şüşə/saat · sintetik data, real zavod profili</div>`,
`Necə həll etdim: zavodda onsuz da olan qeydləri götürürəm — maşın sayğacları, təmir jurnalı, anbar və laboratoriya. İki CSV fayl. Yeni sensor lazım deyil. Dörd AI agent bu ${N.rows} sətri bir dəqiqədən az müddətdə oxuyub üç suala cavab verir.`, "0:30");

sl("s-why", `
<div class="kick">NƏ TAPDI</div><h2>İtkinin <span class="r">${N.p1}</span>-i bir xammal partiyasıdır</h2>
<div class="why3">
 <div class="w main"><em>ƏSAS SƏBƏB</em><b>${N.p1}</b><span>${main.ad}</span><p>IV ${D(iv.deyer, 3)} (norma ≥ ${D(iv.norma_min, 2)}) · ${kond.deyer} saat isindirilib (≥ ${kond.norma_min}) · şərti qəbul edilib → üfürmə maşınında partlayır</p></div>
 <div class="w"><em>DİGƏR</em><b class="o">${N.p2}</b><span>${side.ad}</span><p>${side.sebeb || ""}</p></div>
 <div class="w"><em>İZAH OLUNMUR</em><b class="m">${N.pu}</b><span>açıq göstərilir</span><p>təxmin etmirik</p></div>
</div>
<div class="rj"><b>Rədd edildi:</b> ${rej.map(h => `<s>${h.ad}</s>`).join(" ")}</div>
<div class="rk"><div><b>Kommunikasiya</b><span>şərti qəbul xəttə çatmadı</span></div><div><b>Təchizat</b><span>90 gündə 3 partiya normadan kənar</span></div><div><b>İşçi qüvvəsi</b><span>təmirlərin 57%-i bir mexanikdə</span></div></div>`,
`Nə tapdı: istehsal ${F.pct(R.X.dusme)} düşüb. İtkinin ${N.p1}-i bir preform partiyasıdır — keyfiyyəti normadan aşağıdır, soyuq anbardan gəlib, şərti qəbul edilib və üfürmə maşınında partlayır. ${N.p2} etiket maşınıdır. ${N.pu} izah olunmur — bunu açıq deyirik. Gecə növbəsi və temperatur bəhanələri datayla rədd edildi. Arxada kommunikasiya boşluğu da var: şərti qəbul qərarı xəttə çatmayıb.`, "0:55");

sl("bl s-ai", `
<div class="kick">AGENTLƏR HƏQİQƏTƏN ETDİMİ? — BƏLİ</div><h2>4 agent, ${N.rows} sətir, 1 saniyədən az</h2>
<div class="ai2"><div class="agl">
 <div><i>01</i><b>Aşkarlayıcı</b><span>3 anomal xana tapdı (Xətt-2)</span></div>
 <div><i>02</i><b>Müstəntiq</b><span>${R.hyps.length} fərziyyə + sübut sətri</span></div>
 <div class="hi"><i>03</i><b>Skeptik</b><span>${R.ok.length} təsdiq · ${rej.length} rədd</span></div>
 <div><i>04</i><b>Əməliyyat</b><span>${R.tasks.length} tapşırıq · məsul · müddət</span></div>
 <div class="pr"><b>AI proqnoz</b><span>düzəltməsək ~${AZN(fcA)}</span></div></div>
 <div class="shot3"><img src="@s3.jpg" alt="AI analitik köməkçi"></div></div>`,
`Agentlər bunu həqiqətən edir — bu canlı sistemdir. Aşkarlayıcı Xətt-2-də üç anomal növbə tapdı. Müstəntiq ${R.hyps.length} fərziyyə qurdu. Skeptik ${rej.length}-ünü datayla rədd etdi, ${R.ok.length}-sini təsdiqlədi. Əməliyyat agenti ${R.tasks.length} tapşırıq yazdı. AI köməkçi proqnoz verir: düzəltməsək, bu partiyadan təxminən ${AZN(fcA)} zərər. Hər rəqəm CSV sətrinə bağlıdır — dil modeli uydurmur.`, "1:20");

sl("s-shot2", `
<div class="kick">NƏYİ HƏLL ETDİM</div><h2>Tapşırıq → bərpa → qənaət</h2>
<div class="shot2"><img src="@s4.jpg" alt="Nə etməli"></div>`,
`Nəyi həll etdim: dörd tapşırıq məsul şəxs və müddətlə — partiyanı ayır, sobanı gecə üçün gücləndir, qəbulda normaya nəzarət, etiket maşınına profilaktika. Gündə ${N.berpaU} şüşə geri qayıdır. Bugünkü zərər ${AZN(M.cem)}.`, "1:45");

const H1 = ST.hadise_qenaet, CONS = 3 * H1, COST = ST.illik_xerc + FZ.qurulum, ROIc = CONS / COST, PBc = COST / (CONS / 365), ARR = 10 * 2 * FZ.abune_xett_ay * 12;
sl("bl s-biz", `
<div class="kick">MALİYYƏ · KONSERVATİV HESAB</div><h2>1 hadisə CAUSA-nın illik xərcini ödəyir</h2>
<div class="fin">
 <div class="fc1"><em>1 HADİSƏDƏ QƏNAƏT</em><b>${F.int(Math.round(H1))} AZN</b><p>səbəb 3 gün yox, ~1 saatda tapılır · günlük zərər ${F.int(Math.round(M.cem))} AZN</p></div>
 <div class="fc2"><div><span>İllik xərc (2 xətt)</span><b>${F.int(COST)} AZN</b><i>${F.int(FZ.abune_xett_ay)} AZN/xətt/ay + ${F.int(FZ.qurulum)} qoşulma</i></div>
  <div class="g"><span>İllik qənaət · ildə 3 hadisə</span><b>${F.int(Math.round(CONS))} AZN</b><i>hesab: 3 × ${F.int(Math.round(H1))}</i></div>
  <div class="g"><span>ROI</span><b>${D(ROIc, 1)}×</b><i>geri ödəmə ${F.int(Math.round(PBc))} gün</i></div></div>
 <div class="fc3"><em>BİZİM GƏLİR · 2027 HƏDƏFİ</em><b>${F.int(ARR)} AZN/il</b><p>10 zavod × 2 xətt · pilot 30 gün → abunə</p><p>Xərcimiz aşağı: server yoxdur, mövcud data, bir mühərrik — istənilən sahə</p></div>
</div>
<div class="note">Fərziyyələr config-dədir: marja 7–12%, material 0,045–0,075 AZN/şüşə, dayanma 380 AZN/saat. Zavodun öz rəqəmi ilə dəyişir.</div>`,
`Maliyyə — konservativ hesabla. Bir hadisədə səbəbi üç gün yox, bir saatda tapırıq: bu, təxminən ${F.int(Math.round(H1))} manat qənaətdir. İki xətli zavod ildə ${F.int(COST)} manat ödəyir. İldə cəmi üç hadisə olsa, qənaət ${F.int(Math.round(CONS))} manatdır — ${D(ROIc, 1)} dəfə geri dönüş, ${F.int(Math.round(PBc))} günə geri ödəmə. Bizim hədəf: 2027-də on zavod, ildə ${F.int(ARR)} manat gəlir.`, "2:10");

sl("s-criteria", `
<div class="kick">QİYMƏTLƏNDİRMƏ · 4 × 25%</div><h2>Hər meyara bir sübut</h2>
<div class="crit2">
 <div><em>İnnovativlik · 25%</em><b>${rej.length} rədd</b><p>Skeptik agent bəhanələri datayla rədd edir · ${N.pu} izah olunmayan pay açıq</p></div>
 <div><em>Tətbiq imkanları · 25%</em><b>0 sensor</b><p>Mövcud PLC / MES / Excel · 3 sahədə kod dəyişmədən</p></div>
 <div><em>Texniki əsaslandırma · 25%</em><b>4 agent</b><p>${N.rows} sətir · hər rəqəm CSV sətrinə bağlı · LLM rəqəm uydurmur</p></div>
 <div><em>Praktik dəyər · 25%</em><b>3 gün → 1 dəq</b><p>+${N.berpaU} şüşə/gün · ${D(ROIc, 1)}× ROI (konservativ)</p></div>
</div>`,
`Meyarlar üzrə: yenilik — Skeptik agent üç bəhanəni datayla rədd etdi; tətbiq — sıfır yeni sensor, üç sahədə işləyir; texniki — dörd agent, hər rəqəm sübut sətrinə bağlı; praktik dəyər — üç gün yerinə bir dəqiqə və konservativ hesabla ${D(ROIc, 1)} dəfə geri dönüş.`, "2:35");

sl("s-end", `
<div class="endL"><h1 class="lgx">Səhər soruşun —<br>CAUSA <span class="o">dəqiqələrdə</span><br>cavab verir.</h1>
<div class="ask">Pilot üçün 1 zavod axtarıram · 30 gün</div>
<div class="qrs2"><div class="qr big">${qrSvg(QR.site)}<b>Canlı demo</b><span>causa-agent.vercel.app</span></div></div></div>
<div class="card2"><img src="@qurban.png" alt="Qurban Rəcəbov"><div class="ct2">qrecebov768@gmail.com<br>+994 70 528 78 45</div></div>
<div class="logos rt2"><img src="@logo_4sim.png" alt="4SİM"><img src="@logo_supvc.png" alt="SUP.VC"></div>`,
"Səhər soruşun — CAUSA dəqiqələr içində cavab verir. Pilot üçün bir zavod axtarıram. QR kodla canlı demonu açın. Təşəkkür edirəm.", "2:55");

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%;background:#0E0E0E;overflow:hidden;font-family:"Segoe UI",Geist,Inter,Arial,sans-serif;color:#141414}
#wrap{position:fixed;inset:0 0 46px 0}
#stage{width:1920px;height:1080px;position:absolute;left:50%;top:50%;transform-origin:center}
.slide{position:absolute;inset:0;background:#fff;padding:90px 110px;opacity:0;visibility:hidden;transition:opacity .45s,transform .45s;transform:translateY(14px)}
.slide.on{opacity:1;visibility:visible;transform:none}.slide.dark{background:#141414;color:#fff}
.kick{font-size:22px;font-weight:700;letter-spacing:.14em;color:#1E5EF2;margin-bottom:14px}
h2{font-size:64px;font-weight:800;letter-spacing:-.02em;line-height:1.08;margin-bottom:44px}
.o{color:#1E5EF2}.r{color:#DC2626}.g{color:#15803D}
.s-title .brand{display:flex;align-items:center;gap:18px;font-size:40px}.lg{width:64px;height:64px}.dark .lg rect{fill:#fff}.dark .lg path{stroke:#141414}
.s-title .kick{margin-top:110px}h1.xl{font-size:120px;line-height:.98;font-weight:800;letter-spacing:-.03em;margin:20px 0 34px}
.lead{font-size:32px;color:#BDBDBD;max-width:760px}.who{position:absolute;left:110px;bottom:80px;font-size:24px;color:#8A8A8A}
.heroCard{position:absolute;right:90px;top:110px;width:900px;height:860px;background:#fff;border-radius:36px;display:grid;place-items:center;padding:30px;box-shadow:0 30px 80px rgba(0,0,0,.4)}
.heroCard img{width:100%;height:100%;object-fit:contain}
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:34px}.stat{background:#F4F4F1;border-radius:28px;padding:44px 46px}
.stat b{display:block;font-size:104px;font-weight:800;letter-spacing:-.03em;line-height:1}.stat span{display:block;font-size:30px;font-weight:700;margin-top:22px}.stat em{display:block;font-style:normal;font-size:24px;color:#6C6C6C;margin-top:8px}
.stat.red{background:#FEF2F2}.stat.red b{color:#DC2626}.stat.acc{background:#EAF1FF}.stat.acc b{color:#1E5EF2}
.q3{display:flex;gap:22px;margin-top:70px}.q3 span{background:#141414;color:#fff;border-radius:999px;padding:22px 38px;font-size:28px;font-weight:700}
.plant{display:grid;gap:26px}.pl-line{border:2px solid #E6E6E1;border-radius:26px;padding:28px 36px;display:grid;grid-template-columns:330px 1fr;align-items:center}
.pl-line.hot{border-color:#FECACA;background:#FEF2F2}.pl-h b{font-size:40px;display:block}.pl-h span{font-size:24px;color:#6C6C6C}
.flowm{display:flex;gap:16px;align-items:center}.flowm i{font-style:normal;flex:1;text-align:center;background:#F4F4F1;border-radius:16px;padding:22px 10px;font-size:24px;font-weight:600;position:relative}
.flowm i+i::before{content:"→";position:absolute;left:-15px;color:#9A9A9A}.flowm i.f{background:#DC2626;color:#fff}.flowm i.w{background:#FFEDD5;color:#1847C2}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;margin-top:40px}.facts div{border-left:4px solid #141414;padding-left:22px}.facts b{font-size:56px;font-weight:800;display:block}.facts span{font-size:24px;color:#6C6C6C}
.facts.sm{grid-template-columns:repeat(3,1fr);position:absolute;left:110px;right:110px;bottom:70px;margin:0}.facts.sm b{font-size:44px;color:#1E5EF2}.facts.sm div{border-color:#1E5EF2}
.note{position:absolute;left:110px;bottom:60px;font-size:22px;color:#6C6C6C}
.s-shot h2{margin-bottom:28px}.shot{border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.14);border:1px solid #E6E6E1;height:690px}.shot img{width:100%;height:100%;object-fit:cover;object-position:top left}
.tags{display:flex;gap:16px;margin-top:26px;flex-wrap:wrap}.tags span{background:#F4F4F1;border-radius:999px;padding:12px 24px;font-size:24px;font-weight:700}.tags span.r{background:#FEF2F2;color:#DC2626}
.pipe{display:flex;align-items:stretch;gap:14px}.pipe em{font-style:normal;align-self:center;font-size:40px;color:#9A9A9A}
.pp{flex:1;border:2px solid #E6E6E1;border-radius:24px;padding:26px 24px;display:grid;gap:8px;align-content:start}.pp i{font-style:normal;width:40px;height:40px;border-radius:50%;background:#F4F4F1;display:grid;place-items:center;font-weight:800;font-size:20px}
.pp b{font-size:30px}.pp span{font-size:21px;color:#6C6C6C;line-height:1.3}.pp.hi{border-color:#1E5EF2;background:#EAF1FF}.pp.hi i{background:#1E5EF2;color:#fff}.pp.dk{background:#141414;border-color:#141414}.pp.dk b,.pp.dk span{color:#fff}.pp.dk i{background:#fff}
.map{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:40px}.map div{background:#F4F4F1;border-radius:24px;padding:30px 36px}.map h4{font-size:26px;margin-bottom:14px}
.map p{font-size:24px;margin:10px 0;color:#3F3F3F}.map code{font-family:"Geist Mono",Consolas,monospace;background:#fff;border-radius:8px;padding:3px 10px;font-size:22px;color:#141414;font-weight:700}
.ag{display:grid;grid-template-columns:1fr 1fr;gap:18px;width:900px}.ag div{border:2px solid #E6E6E1;border-radius:22px;padding:22px 26px;display:grid;grid-template-columns:60px 1fr;gap:4px 14px}
.ag i{grid-row:1/3;font-style:normal;width:52px;height:52px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-weight:800;font-size:20px}.ag b{font-size:30px}.ag span{font-size:20px;color:#6C6C6C;line-height:1.3}
.ag .hi{border-color:#1E5EF2;background:#EAF1FF}.ag .hi i{background:#1E5EF2}
.shot.sm{position:absolute;right:110px;top:210px;width:760px;height:560px}
.bars{display:grid;gap:24px;width:1080px}.br{display:grid;grid-template-columns:330px 1fr 150px;align-items:center;gap:20px}.br span{font-size:26px;font-weight:700}
.br i{height:56px;border-radius:14px;background:#F1F1EC;position:relative;overflow:hidden}.br i::after{content:"";position:absolute;inset:0 auto 0 0;width:0;border-radius:14px;transition:width 1s .3s}
.slide.on .br i::after{width:var(--w)}.br.r i::after{background:#DC2626}.br.o i::after{background:#1E5EF2}.br.m i::after{background:repeating-linear-gradient(45deg,#D4D4CF 0 8px,#ECECE7 8px 16px)}
.br b{font-size:44px;font-weight:800}.br.r b{color:#DC2626}.br.o b{color:#1E5EF2}.br.m b{color:#8A8A8A}
.presd{margin-top:44px;width:1080px;background:#EAF1FF;border-radius:20px;padding:22px 28px;font-size:24px;font-weight:700;color:#1847C2}.rej{margin-top:26px;font-size:22px;color:#6C6C6C}.rej s{background:#F4F4F1;border-radius:999px;padding:6px 16px;margin-left:8px}
.tasks{position:absolute;right:110px;top:250px;width:560px;display:grid;gap:16px}.tasks div{background:#F4F4F1;border-radius:20px;padding:20px 24px;display:grid;grid-template-columns:46px 1fr;gap:2px 12px}
.tasks i{grid-row:1/3;font-style:normal;width:40px;height:40px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-weight:800}.tasks b{font-size:22px;line-height:1.25}.tasks span{font-size:18px;color:#6C6C6C}
.tasks .rec{background:#EEFBF2;display:block}.tasks .rec b{font-size:58px;color:#15803D;display:block}.tasks .rec span{font-size:22px;color:#15803D}
.basis{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.basis div{background:#F4F4F1;border-radius:24px;padding:28px 30px;display:grid;gap:6px}.basis b{font-size:34px;font-weight:800}
.basis span{font-size:22px;font-weight:700;color:#1E5EF2}.basis em{font-style:normal;font-size:21px;color:#3F3F3F;line-height:1.35}.src{position:absolute;left:110px;right:110px;bottom:56px;font-size:17px;color:#8A8A8A}
.crit{display:grid;grid-template-columns:1fr 1fr;gap:28px}.crit div{border:2px solid #E6E6E1;border-radius:28px;padding:34px 40px;position:relative}
.crit em{position:absolute;right:34px;top:30px;font-style:normal;background:#141414;color:#fff;border-radius:999px;padding:6px 18px;font-size:22px;font-weight:800}.crit b{font-size:40px;display:block;margin-bottom:12px}.crit p{font-size:25px;color:#3F3F3F;line-height:1.4;max-width:720px}
.scale{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.scale div{border:2px solid #E6E6E1;border-radius:24px;padding:28px 32px}.scale .on{border-color:#141414;box-shadow:0 0 0 2px #141414}
.scale span{font-size:18px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6C6C6C}.scale b{display:block;font-size:34px;margin:8px 0}.scale em{font-style:normal;font-size:21px;color:#3F3F3F}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:44px}.steps div{background:#F4F4F1;border-radius:24px;padding:28px}.steps i{font-style:normal;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#1E5EF2;color:#fff;font-weight:800;font-size:22px;margin-bottom:14px}
.steps b{font-size:30px;display:block}.steps span{font-size:21px;color:#6C6C6C}
h1.lgx{max-width:1060px;font-size:84px;line-height:1.04;font-weight:800;letter-spacing:-.03em;margin-top:60px}.ask{font-size:34px;color:#1E5EF2;font-weight:700;margin-top:50px}
.who2{font-size:26px;color:#BDBDBD;margin-top:30px;line-height:1.5}.qrs{position:absolute;right:110px;top:120px;display:flex;gap:40px;align-items:flex-start}
.qr{display:grid;gap:10px;text-align:center;width:200px}.qr.big{width:380px}.qr svg{width:100%;border-radius:20px}.qr b{font-size:26px}.qr span{font-size:22px;color:#BDBDBD}
.logos{position:absolute;left:110px;bottom:70px;background:#fff;border-radius:999px;padding:14px 30px;display:flex;gap:30px;align-items:center}.logos img{height:54px}
#ui{position:fixed;left:0;right:0;bottom:0;height:46px;display:flex;align-items:center;justify-content:center;gap:12px;color:#9A9A9A;font:14px Arial;opacity:.25;transition:opacity .3s}#ui:hover{opacity:1}
#ui button{background:#222;color:#fff;border:0;border-radius:8px;padding:7px 13px;cursor:pointer;font-size:14px}#ui a{color:#FACC15}
#prog{position:fixed;left:0;top:0;height:4px;background:#1E5EF2;transition:width .3s;z-index:5}
#notes{position:fixed;left:0;right:0;bottom:46px;max-height:34vh;overflow:auto;background:rgba(20,20,20,.96);color:#fff;font:22px/1.5 Arial;padding:18px 30px;display:none;z-index:6}
#notes b{color:#FACC15;margin-right:10px}body.n #notes{display:block}
@media print{#ui,#prog,#notes{display:none}.slide{position:relative;opacity:1;visibility:visible;page-break-after:always;transform:none}#stage{transform:none!important;height:auto}}
.plantHero{position:absolute;right:0;bottom:0;width:1000px;height:540px;border-top-left-radius:40px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.12)}.plantHero img{width:100%;height:100%;object-fit:cover}
.s-title h1.xl{font-size:88px;max-width:860px}
.s-title .logos{left:110px;bottom:140px;box-shadow:0 0 0 2px #E6E6E1}
.p2{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:center}.pimg{border-radius:28px;overflow:hidden;border:2px solid #E6E6E1}.pimg img{display:block;width:100%}
.pf{display:grid;grid-template-columns:1fr 1fr;gap:22px}.pf div{background:#F4F4F1;border-radius:22px;padding:24px 26px}.pf b{display:block;font-size:52px;font-weight:800}.pf span{font-size:22px;color:#6C6C6C}
.dflow{display:flex;gap:14px;align-items:center;margin-top:34px;font-size:24px}.dflow span{border:2px solid #E6E6E1;border-radius:16px;padding:14px 20px;font-weight:700}.dflow em{font-style:normal;color:#9A9A9A}
.dflow .hi{border-color:#1E5EF2;background:#EAF1FF}.dflow .dk{background:#141414;color:#fff;border-color:#141414}
.s-shot2 h2{margin-bottom:24px}.shot2{border-radius:22px;overflow:hidden;border:1px solid #E6E6E1;box-shadow:0 20px 60px rgba(0,0,0,.1);max-height:760px;display:flex;justify-content:center;background:#F6F7F9}.shot2 img{max-width:100%;max-height:760px;object-fit:contain}
.why3{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:24px}.w{background:#F4F4F1;border-radius:26px;padding:30px 34px}.w.main{background:#FEF2F2}
.w em{font-style:normal;font-size:18px;font-weight:800;letter-spacing:.1em;color:#6C6C6C}.w.main em{color:#DC2626}.w b{display:block;font-size:92px;font-weight:800;line-height:1.05;color:#DC2626}.w b.o{color:#1E5EF2}.w b.m{color:#8A8A8A}
.w span{display:block;font-size:32px;font-weight:800;margin:6px 0 10px}.w p{font-size:22px;color:#3F3F3F;line-height:1.4}
.rj{margin-top:28px;font-size:23px;color:#6C6C6C}.rj s{background:#F4F4F1;border-radius:999px;padding:6px 16px;margin-left:8px;color:#141414}
.rk{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:26px}.rk div{border:2px solid #BFD3FF;background:#F0F5FF;border-radius:20px;padding:18px 24px}.rk b{display:block;font-size:24px}.rk span{font-size:20px;color:#3F3F3F}
.ai2{display:grid;grid-template-columns:560px 1fr;gap:34px}.agl{display:grid;gap:14px;align-content:start}.agl div{border:2px solid #E6E6E1;border-radius:20px;padding:16px 22px;display:grid;grid-template-columns:56px 1fr;gap:2px 12px}
.agl i{grid-row:1/3;font-style:normal;width:48px;height:48px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px}.agl b{font-size:28px}.agl span{font-size:20px;color:#6C6C6C}
.agl .hi{border-color:#1E5EF2;background:#EAF1FF}.agl .hi i{background:#1E5EF2}.agl .pr{display:block;background:#141414;border-color:#141414}.agl .pr b{color:#FACC15;display:block}.agl .pr span{color:#fff;font-size:26px;font-weight:700}
.shot3{border-radius:22px;overflow:hidden;border:1px solid #E6E6E1;box-shadow:0 20px 60px rgba(0,0,0,.1);align-self:start}.shot3 img{width:100%;display:block}

.bz{display:grid;grid-template-columns:1fr 1.15fr 1.15fr;gap:24px}.pc{background:#F4F4F1;border-radius:26px;padding:30px 32px;display:grid;gap:14px;align-content:start}
.pc em{font-style:normal;font-size:18px;font-weight:800;letter-spacing:.1em;color:#6C6C6C}.pr1 b{font-size:84px;font-weight:800;line-height:1;color:#1E5EF2}.pr1 span{display:block;font-size:24px;font-weight:700}
.pr2 b{font-size:40px;font-weight:800}.pr2 span{font-size:21px;color:#6C6C6C;margin-left:10px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.row2 div{background:#fff;border-radius:18px;padding:18px 20px}
.row2 b{display:block;font-size:40px;font-weight:800}.row2 span{font-size:19px;color:#6C6C6C}.row2 .g{background:#EEFBF2}.row2 .g b{color:#15803D}
.pc.dk{background:#141414;color:#fff}.pc.dk em{color:#9A9A9A}.pc.dk .pr1 b{color:#FACC15}.pc.dk p{font-size:22px;color:#D4D4D4;line-height:1.4}

.brand.big{font-size:64px;gap:24px}.brand.big .lg{width:96px;height:96px}
.s-title h1.xl{font-size:62px;max-width:800px;margin-top:80px}
.chips3{display:flex;gap:18px;margin-top:10px}.chips3 div{border:2px solid #E6E6E1;border-radius:22px;padding:18px 26px;background:#fff}.chips3 b{display:block;font-size:48px;font-weight:800}.chips3 b.r{color:#DC2626}.chips3 b.g{color:#15803D}.chips3 span{font-size:20px;color:#6C6C6C}
.dashCard{position:absolute;right:80px;top:200px;width:820px;border-radius:24px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.16);border:1px solid #E6E6E1}.dashCard img{display:block;width:100%}
.logos.rt{left:auto;right:90px;top:60px;bottom:auto;box-shadow:0 0 0 2px #E6E6E1}.logos.rt2{left:auto;right:60px;top:40px;bottom:auto;box-shadow:0 0 0 2px #E6E6E1}
.fin{display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:24px}.fin em{font-style:normal;font-size:18px;font-weight:800;letter-spacing:.1em;color:#6C6C6C}
.fc1{background:#EAF1FF;border-radius:26px;padding:32px}.fc1 b{display:block;font-size:64px;font-weight:800;color:#1E5EF2;margin:14px 0}.fc1 p{font-size:22px;color:#3F3F3F}
.fc2{display:grid;gap:14px}.fc2 div{background:#F4F4F1;border-radius:20px;padding:20px 26px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 16px}
.fc2 span{font-size:21px;font-weight:700}.fc2 b{font-size:40px;font-weight:800;grid-row:1/3;grid-column:2}.fc2 i{font-style:normal;font-size:17px;color:#6C6C6C}.fc2 .g{background:#EEFBF2}.fc2 .g b{color:#15803D}
.fc3{background:#141414;color:#fff;border-radius:26px;padding:32px}.fc3 em{color:#9A9A9A}.fc3 b{display:block;font-size:52px;font-weight:800;color:#FACC15;margin:14px 0}.fc3 p{font-size:21px;color:#D4D4D4;margin-top:8px}
.crit2{display:grid;grid-template-columns:1fr 1fr;gap:26px}.crit2 div{border:2px solid #E6E6E1;border-radius:28px;padding:30px 38px}.crit2 em{font-style:normal;font-size:20px;font-weight:800;color:#1E5EF2;letter-spacing:.04em}
.crit2 b{display:block;font-size:66px;font-weight:800;margin:8px 0 6px;letter-spacing:-.02em}.crit2 p{font-size:23px;color:#3F3F3F}
.s-end{background:#F7F7F5}.s-end .ask{color:#1E5EF2}.s-end .qr span{color:#6C6C6C}.s-end .card2{box-shadow:0 30px 80px rgba(0,0,0,.18)}.s-end .qr svg{box-shadow:0 0 0 2px #E6E6E1}

.slide{background:linear-gradient(135deg,#F7FAFF 0%,#E4EDFF 100%)}
.slide::after{content:"";position:absolute;inset:auto -120px -160px auto;width:900px;height:520px;border-radius:50%;background:radial-gradient(closest-side,rgba(30,94,242,.10),transparent);pointer-events:none}
h2{color:#1E5EF2;font-weight:900}.s-title h1.xl{color:#0B2A6F}.kick{color:#1E5EF2}
.slide.bl{background:linear-gradient(135deg,#2563EB 0%,#1E4FD8 100%);color:#fff}.slide.bl::after{background:radial-gradient(closest-side,rgba(255,255,255,.12),transparent)}
.bl h2{color:#fff}.bl h2 .o,.bl h2 .r,.bl h2 .g{color:#FDE047}.bl .kick{color:#FDE047}
.bl .stat,.bl .pc,.bl .agl div,.bl .shot3,.bl .fc1,.bl .fc2 div{box-shadow:0 14px 40px rgba(0,0,0,.18)}
.bl .stat{background:#fff}.bl .stat,.bl .pc:not(.dk),.bl .fc1,.bl .fc2 div,.bl .shot3{color:#141414}.bl .fc3,.bl .pc.dk{color:#fff}
.dashCard{top:150px}.bl .q3 span{background:#fff;color:#1E3A8A}
.bl .agl div{background:#fff;border-color:#fff;color:#141414}.bl .agl .hi{background:#EAF1FF;border-color:#FDE047}.bl .agl .pr{background:#0B2A6F;border-color:#0B2A6F}.bl .agl .pr span{color:#fff}
.bl .fc1{background:#fff}.bl .fc2 div{background:#fff}.bl .fc2 .g{background:#ECFDF3}.bl .fc3{background:#0B2A6F}.bl .note{color:#DBE6FF}
.lg rect{fill:#1E5EF2}.lg circle{fill:#FDE047}.brand b{color:#0B2A6F}
.s-end{background:linear-gradient(135deg,#F7FAFF 0%,#E4EDFF 100%)}.s-end h1.lgx{color:#1E5EF2}.s-end .ask{color:#0B2A6F}
.chips3 div,.crit2 div,.w,.pf div,.rk div,.dflow span,.basis div{background:#fff}
.crit2 div{border-color:#C9DAFF}.crit2 em{color:#1E5EF2}.crit2 b{color:#0B2A6F}
.endL{max-width:1000px}.qrs2{margin-top:44px}.qrs2 .qr.big{width:300px;text-align:left}.qrs2 .qr svg{border-radius:18px}
.card2{position:absolute;right:160px;top:160px;width:460px;border-radius:30px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}.card2 img{display:block;width:100%}
.ct2{background:#fff;color:#141414;font-size:24px;font-weight:700;padding:18px 26px;line-height:1.45}
`;

const JS = `
const sl=[...document.querySelectorAll('.slide')],N=sl.length,NOTES=${JSON.stringify(S.map(s => ({ t: s.tm, n: s.notes })))};let i=+(location.hash.slice(1)||1)-1;
const fit=()=>{const s=Math.min(innerWidth/1920,(innerHeight-46)/1080);document.getElementById('stage').style.transform='translate(-50%,-50%) scale('+s+')';};addEventListener('resize',fit);fit();
function go(k){i=Math.max(0,Math.min(N-1,k));sl.forEach((e,j)=>e.classList.toggle('on',j===i));ct.textContent=(i+1)+' / '+N;prog.style.width=((i+1)/N*100)+'%';history.replaceState(null,'','#'+(i+1));notes.innerHTML='<b>'+NOTES[i].t+'</b>'+NOTES[i].n;}
pv.onclick=()=>go(i-1);nx.onclick=()=>go(i+1);fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();nb.onclick=()=>document.body.classList.toggle('n');
addEventListener('keydown',e=>{const k=e.key;if(['ArrowRight','PageDown',' ','Enter'].includes(k)){e.preventDefault();go(i+1)}else if(['ArrowLeft','PageUp'].includes(k))go(i-1);else if(k==='f'||k==='F')fs.onclick();else if(k==='n'||k==='N')nb.onclick();else if(k==='Home')go(0);else if(k==='End')go(N-1);});
let sx=0;addEventListener('touchstart',e=>sx=e.touches[0].clientX);addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)go(i+(d<0?1:-1))});go(i);`;

function build(inline) {
  const src = n => { const p = /^logo_/.test(n) ? A4(n) : path.join(IMG, n); return inline ? b64(p) : "img/" + n; };
  const body = S.map((s, k) => `<section class="slide ${s.cls}" data-n="${k + 1}">${s.html.replace(/@([\w.]+\.(?:jpg|png|svg))/g, (_, n) => src(n))}</section>`).join("\n");
  return `<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAUSA — Pitch</title><style>${CSS}</style></head><body>
<div id="prog"></div><div id="wrap"><div id="stage">${body}</div></div><div id="notes"></div>
<div id="ui"><button id="pv">←</button><span id="ct"></span><button id="nx">→</button><button id="nb">N · qeydlər</button><button id="fs">F · tam ekran</button><a href="${inline ? SITE : "../"}" target="_blank">Canlı demo →</a></div>
<script>${JS}</script></body></html>`;
}
const outDir = path.join(ROOT, "pitch"); fs.mkdirSync(path.join(outDir, "img"), { recursive: true });
for (const f of fs.readdirSync(IMG)) fs.copyFileSync(path.join(IMG, f), path.join(outDir, "img", f));
for (const f of ["logo_4sim.png", "logo_supvc.png"]) fs.copyFileSync(A4(f), path.join(outDir, "img", f));
fs.writeFileSync(path.join(outDir, "index.html"), build(false));
fs.writeFileSync(path.join(ROOT, "CAUSA_Pitch.html"), build(true));
// nitq mətni
const script = S.map((s, k) => `${k + 1}. [${s.tm}] ${s.notes}`).join("\n\n");
fs.writeFileSync(path.join(ROOT, "CAUSA_Nitq.md"), "# CAUSA — pitch nitqi (~3 dəq)\n\n" + script + "\n");
console.log("slayd:", S.length, JSON.stringify(N));
