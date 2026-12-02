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
const LOGO = '<svg viewBox="0 0 40 40" class="lg"><rect width="40" height="40" rx="11" fill="#141414"/><path d="M28 13.25A10.5 10.5 0 1 0 28 26.75" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="20" r="3.4" fill="#F97316"/></svg>';
const b64 = p => "data:image/" + (p.endsWith(".png") ? "png" : "jpeg") + ";base64," + fs.readFileSync(p).toString("base64");
const A4 = p => path.join(ROOT, "pitch", "assets", p);

const S = [];   // [html, notes, time]
const sl = (cls, html, notes, tm) => S.push({ cls, html, notes, tm });

sl("dark s-title", `
<div class="brand">${LOGO}<b>CAUSA</b></div>
<div class="kick o">SƏNAYE 4.0 HAKATONU 2026 · ÇAĞIRIŞ 05</div>
<h1 class="xl">Bir maşın.<br>Bir səhər.<br><span class="o">3 dəqiqə.</span></h1>
<p class="lead">KPI düşəndə kök səbəbi sübutla tapan AI agentlər</p>
<div class="who">Gurban Rajabov · Data Analyst · Founder</div>
<div class="heroCard"><img src="@hero.jpg" alt="PET üfürmə maşını"></div>`,
"Salam. Mən Gurban Rajabov. Bu, CAUSA-dır — zavodda göstərici pisləşəndə səbəbi üç günə yox, üç dəqiqəyə tapan AI agentlər sistemi. Bu gün hər şeyi bir qablaşdırma zavodunun bir maşını üzərində göstərəcəyəm.", "0:00");

sl("s-problem", `
<div class="kick">ÇAĞIRIŞ 05 · PROBLEM</div><h2>Göstərici niyə pisləşdi? — <span class="o">gec bilinir</span></h2>
<div class="row3">
 <div class="stat red"><b>${N.peak}</b><span>brak · gecə növbəsi</span><em>norma ${N.norm}</em></div>
 <div class="stat"><b>${N.lost}</b><span>${UNIT} itki · 1 gün</span><em>Xətt-2 · 0,5 L PET</em></div>
 <div class="stat acc"><b>${N.gun} gün</b><span>səbəb axtarışı</span><em>təmir · anbar · lab ayrı-ayrı</em></div>
</div>
<div class="q3"><span>Nə baş verdi?</span><span>Mümkün səbəb nədir?</span><span>Nəyi yoxlamaq lazımdır?</span></div>`,
`Çağırışın problemi budur: göstərici pisləşəndə səbəbi gec anlayırıq. Nümunə zavodda bu səhər Xətt-2 plandan ${N.drop} geri qalıb — bir gündə ${N.lost} şüşə. Gecə növbəsində brak ${N.peak}, norma ${N.norm}. Səbəb təmir jurnalı, anbar və laboratoriya qeydlərində ayrı-ayrı axtarılır — adətən ${N.gun} gün. CAUSA çağırışın üç sualına cavab verir.`, "0:15");

sl("s-plant", `
<div class="kick">NÜMUNƏ ZAVOD</div><h2>AquaLine — su qablaşdırma zavodu</h2>
<div class="plant">
 <div class="pl-line"><div class="pl-h"><b>Xətt-1</b><span>1,5 L PET</span></div><div class="flowm"><i>Üfürmə</i><i>Doldurma</i><i>Qapaq</i><i>Etiket</i><i>Paket</i></div></div>
 <div class="pl-line hot"><div class="pl-h"><b>Xətt-2</b><span>0,5 L PET · ${N.bph} şüşə/saat</span></div><div class="flowm"><i class="f">Üfürmə maşını</i><i>Doldurma</i><i>Qapaq</i><i class="w">Etiket</i><i>Paket</i></div></div>
</div>
<div class="facts">
 <div><b>${N.days}</b><span>gün tarixçə</span></div><div><b>3</b><span>növbə × 2 xətt</span></div><div><b>${N.rows}</b><span>CSV sətri</span></div><div><b>2</b><span>fayl · sensor yox</span></div>
</div>
<div class="note">Data sintetikdir, amma real su zavodunun profilinə uyğun qurulub. Rəqəmlərin əsası 9-cu slayddadır.</div>`,
`Nümunə olaraq bir su qablaşdırma zavodu seçdim: iki xətt, Xətt-2 yarım litrlik PET şüşə buraxır — saatda ${N.bph} şüşə. ${N.days} günlük, üç növbəli tarixçə var. Data sintetikdir, amma real zavodun profilinə uyğundur — rəqəmləri birazdan əsaslandıracağam.`, "0:35");

sl("s-shot", `
<div class="kick">RƏHBƏR ÜÇÜN</div><h2>CEO paneli — 10 saniyədə vəziyyət</h2>
<div class="shot"><img src="@ceo.jpg" alt="CEO paneli"></div>
<div class="tags"><span>OEE = Əlçatanlıq × Performans × Keyfiyyət</span><span>Kritik xətt qırmızı</span><span>Bərpa: +${N.berpaU} şüşə/gün</span></div>`,
`Rəhbər səhər bunu görür: zavodun OEE-si, hansı xətt kritikdir və nə qədəri bərpa oluna bilər. Xətt-2 qırmızıdır — bir kliklə maşına keçirik.`, "0:50");

sl("s-shot", `
<div class="kick">FOKUS AVADANLIQ</div><h2>PET üfürmə maşını · Xətt-2</h2>
<div class="shot"><img src="@eq.jpg" alt="Avadanlıq ekranı"></div>
<div class="tags"><span class="r">① Preform IV ${D(iv.deyer, 3)} &lt; ${D(iv.norma_min, 2)}</span><span class="r">② Kondisiya ${kond.deyer} saat &lt; ${kond.norma_min}</span><span class="r">③ Partlama ${D(symMax.deyer, 1)}% &gt; ${D(symMax.norma_max, 0)}%</span><span class="r">④ Brak ${N.peak}</span></div>`,
`Bu, fokus avadanlıqdır — PET üfürmə maşını. Dörd nöqtə: preform girişi — özlülük normadan aşağı, kondisiya ${kond.deyer} saat, iyirmi dörd əvəzinə; soba; üfürmə çarxında partlama testi ${D(symMax.deyer, 1)} faiz; çıxışda brak ${N.peak}.`, "1:00");

sl("s-flow", `
<div class="kick">DATA HARADAN GƏLİR</div><h2>Üfürmə maşını CSV verə bilərmi? — <span class="g">Bəli</span></h2>
<div class="pipe">
 <div class="pp"><i>1</i><b>Üfürmə maşını</b><span>Siemens S7 PLC: sayğac, vəziyyət, alarm, brak</span></div><em>→</em>
 <div class="pp"><i>2</i><b>OPC UA · WS Pack</b><span>içki xətləri üçün standart data nöqtələri</span></div><em>→</em>
 <div class="pp"><i>3</i><b>Kollektor</b><span>növbə sonu uzun formatda yazır</span></div><em>→</em>
 <div class="pp hi"><i>4</i><b>2 CSV</b><span>olcmeler · hadiseler</span></div><em>→</em>
 <div class="pp dk"><i>5</i><b>CAUSA</b><span>4 agent · 3 cavab</span></div>
</div>
<div class="map">
 <div><h4>olcmeler.csv · avtomatik</h4><p><code>istehsal</code> ← PLC şüşə sayğacı</p><p><code>brak</code> ← PLC + müfəttiş sistemi</p><p><code>dayanma_deq</code> ← maşın vəziyyəti ≠ RUN</p><p><code>plan</code> ← MES / növbə planı</p></div>
 <div><h4>hadiseler.csv · sistem + insan</h4><p><code>xammal</code> ← anbar qəbulu + təchizatçı sertifikatı (IV)</p><p><code>keyfiyyet</code> ← laboratoriya: partlama testi</p><p><code>temir</code> ← təmir jurnalı / QR kart</p><p><code>istifade</code> ← partiya izi: hansı preform hansı xətdə</p></div>
</div>
<div class="note">OPC UA yoxdursa: HMI-dən CSV ixracı, MES/Excel hesabatı və ya köhnə maşına QR kart.</div>`,
`Ən çox verilən sual: maşın bu datanı verə bilərmi? Bəli. Üfürmə maşınları Siemens S7 kimi PLC ilə idarə olunur; PLC sayğacları, vəziyyəti, alarmları və brakı saxlayır. İçki xətləri üçün Weihenstephan standartı var — OPC UA üzərindən. Kollektor bunları növbə sonu iki CSV-yə yazır. Kök səbəb isə hadisələrdədir: anbar qəbulu, laboratoriya, təmir jurnalı. OPC UA olmayan köhnə maşında HMI ixracı və ya QR kart kifayətdir.`, "1:15");

sl("s-agents", `
<div class="kick">TEXNİKİ ƏSASLANDIRMA</div><h2>4 AI agent — hər addım sübutla</h2>
<div class="ag">
 <div><i>01</i><b>Aşkarlayıcı</b><span>median/MAD baza, həftə günü çıxılır, |z| &gt; 3</span></div>
 <div><i>02</i><b>Müstəntiq</b><span>hadisələrdən fərziyyə + sübut sətri</span></div>
 <div class="hi"><i>03</i><b>Skeptik</b><span>3 qayda: keçmişdə eyni şərt · xana anomaldır · pay ≥ 5%</span></div>
 <div><i>04</i><b>Əməliyyat</b><span>kontrfaktual pay + məsul + müddət</span></div>
</div>
<div class="shot sm"><img src="@ai.jpg" alt="AI araşdırma"></div>
<div class="facts sm"><div><b>${N.rows}</b><span>sətir skan</span></div><div><b>&lt; 0,1 san</b><span>mühərrik</span></div><div><b>0%</b><span>halüsinasiya — LLM rəqəm uydurmur</span></div></div>`,
`Texniki tərəf: dörd agent ardıcıl işləyir. Aşkarlayıcı statistik bazadan sapmanı tapır. Müstəntiq hadisələrdən fərziyyə qurur. Skeptik üç qayda ilə zəif fərziyyəni rədd edir — məsələn, gecə növbəsi və temperatur bəhanələrini keçmiş datayla yoxlayıb atır. Əməliyyat agenti hər səbəbin payını kontrfaktual hesablayır. Rəqəmləri dil modeli uydurmur — hər biri xam CSV sətrinə bağlıdır.`, "1:40");

sl("s-proof", `
<div class="kick">NƏTİCƏ</div><h2>İtkinin <span class="r">${N.p1}</span>-i bir preform partiyasıdır</h2>
<div class="bars">
 <div class="br r"><span>${main.ad}</span><i style="--w:${(main.pay * 100).toFixed(1)}%"></i><b>${N.p1}</b></div>
 <div class="br o"><span>${side.ad}</span><i style="--w:${(side.pay * 100).toFixed(1)}%"></i><b>${N.p2}</b></div>
 <div class="br m"><span>İzah olunmur</span><i style="--w:${(R.izahsiz * 100).toFixed(1)}%"></i><b>${N.pu}</b></div>
</div>
<div class="presd">↺ Presedent ${pres ? pres.tarix.split("-").reverse().slice(0,2).join(".") : ""}: eyni maşın, eyni simptom — həll: soba profili gecə +4% güc</div>
<div class="rej">Skeptik rədd etdi: ${rej.map(h => `<s>${h.ad}</s>`).join(" ")}</div>
<div class="tasks">${R.tasks.slice(0, 3).map((k, i) => `<div><i>${i + 1}</i><b>${String(k.t).split(/[;:(]/)[0].trim()}</b><span>${k.w} · ${k.d}</span></div>`).join("")}
 <div class="rec"><b>+${N.berpaU}</b><span>şüşə/gün bərpa · ${N.berpaP}</span></div></div>`,
`Nəticə: itkinin ${N.p1}-i P05-088 preform partiyasıdır — ${N.p2} etiket maşınının dayanması. ${N.pu} izah olunmur və biz bunu gizlətmirik. Üç tapşırıq məsul şəxslə gəlir: partiyanı ayır, sobanı gecə üçün dörd faiz gücləndir, qəbulda normaya nəzarət et. Nəticə — gündə ${N.berpaU} şüşə geri qayıdır. Eyni maşında 20 oktyabrda eyni hal olub və eyni həll işləyib.`, "2:05");

sl("s-basis", `
<div class="kick">RƏQƏMLƏRİN ƏSASI</div><h2>Nümunə real sənayeyə uyğundur</h2>
<div class="basis">
 <div><b>${N.bph} şüşə/saat</b><span>Xətt-2 ideal sürət</span><em>Sənaye: 12 qəlib × 2 000 = 24 000/saat; bizimki ~8 qəlibli maşın</em></div>
 <div><b>IV ≥ ${D(iv.norma_min, 2)} dL/q</b><span>preform norması</span><em>Şüşə üçün hədəf IV aralığı 0,70–0,76 dL/q</em></div>
 <div><b>${tRow ? D(tRow.deyer, 0) : "6"} °C · ${kond.deyer} saat</b><span>soyuq preform, az kondisiya</span><em>Qışda çöldən gələn preform maşın girişində soyuq olur</em></div>
 <div><b>Zal temperaturu</b><span>gecə soba profili</span><em>İstehsalçılar zal temperaturuna görə parametrləri gün ərzində tənzimləyir</em></div>
 <div><b>Brak norması ${N.norm}</b><span>zavodun öz tarixçəsi</span><em>${N.days} günün medianı — kənardan götürülmür</em></div>
 <div><b>Teq → CSV</b><span>OPC UA · WS Pack</span><em>Weihenstephan: içki/qablaşdırma xətləri üçün data standartı</em></div>
</div>
<div class="src">Mənbələr: Fabrico — Stretch blow moulding OEE · Krones Contiform S/H broşürü (Siemens S7 PLC) · Krones Contiloop AI · OPC 40600 (OPC UA for Weihenstephan) · ABŞ patentləri 10343323 (PET IV), 9403311 (qışda soyuq preform)</div>`,
`Rəqəmlər təsadüfi deyil. Xətt-2-nin sürəti saatda ${N.bph} şüşədir — sənayedə 12 qəlibli maşın saatda 24 min verir, bizimki təxminən 8 qəlibli maşındır. Preform özlülüyü üçün 0,70–0,76 aralığı standartdır. Qışda soyuq preform problemi istehsalçıların öz patentlərində təsvir olunur. Brak norması isə zavodun öz ${N.days} günlük medianıdır.`, "2:25");

sl("s-criteria", `
<div class="kick">QİYMƏTLƏNDİRMƏ MEYARLARI · 4 × 25%</div><h2>Hər meyar üçün sübut</h2>
<div class="crit">
 <div><em>25%</em><b>İnnovativlik</b><p>Skeptik agent bəhanələri datayla rədd edir; izah olunmayan pay (${N.pu}) açıq göstərilir; maşın səviyyəsində kök səbəb</p></div>
 <div><em>25%</em><b>Tətbiq imkanları</b><p>Mövcud PLC/OPC UA, MES, Excel; sensor tələb etmir; köhnə maşına QR kart; 3 sahədə kod dəyişmədən</p></div>
 <div><em>25%</em><b>Texniki əsaslandırma</b><p>4 agent: aşkar → fərziyyə → rədd → kontrfaktual pay; hər rəqəm CSV sətrinə bağlı; LLM rəqəm uydurmur</p></div>
 <div><em>25%</em><b>Praktik dəyər</b><p>+${N.berpaU} şüşə/gün bərpa; səbəb ${N.gun} gün əvəzinə dəqiqələrlə; tapşırıq məsul və müddətlə</p></div>
</div>`,
`Qiymətləndirmə dörd meyardır. İnnovativlik: Skeptik agent və izah olunmayan payın açıq göstərilməsi. Tətbiq: mövcud PLC, MES və Excel ilə işləyir, sensor tələb etmir. Texniki əsaslandırma: hər addım sübut sətrinə bağlıdır. Praktik dəyər: gündə ${N.berpaU} şüşə və günlər yerinə dəqiqələr.`, "2:40");

sl("s-scale", `
<div class="kick">MİQYAS · BİZNES MODELİ</div><h2>Bir mühərrik — istənilən zavod</h2>
<div class="scale">
 <div class="on"><span>İçki və qablaşdırma</span><b>AquaLine</b><em>${main.ad} · ${N.p1}</em></div>
 ${others.map(o => `<div><span>${o.sahe}</span><b>${o.zavod}</b><em>${o.top} · ${o.pay}</em></div>`).join("")}
</div>
<div class="steps">
 <div><i>1</i><b>1-ci həftə</b><span>mövcud Excel/CSV ilə qoşulma</span></div>
 <div><i>2</i><b>30 gün pilot</b><span>1 xətt, 1 maşın, ölçülən bərpa</span></div>
 <div><i>3</i><b>Abunə · xətt başına</b><span>yeni zavod = yeni CSV + config</span></div>
 <div><i>4</i><b>Konnektorlar</b><span>OPC UA · WS Pack · MES · 1C/ERP</span></div>
</div>`,
`Satış modeli: eyni mühərrik qablaşdırma, kimya və sement zavodunda kod dəyişmədən işləyir — yalnız data və konfiqurasiya fərqlidir. Birinci həftə mövcud Excel ilə qoşuluruq, otuz günlük pilot bir maşında aparılır, sonra xətt başına abunə. Konnektorlar OPC UA, Weihenstephan və ERP-dir.`, "2:50");

sl("dark s-close", `
<h1 class="lgx">Səhər soruşun —<br>CAUSA <span class="o">dəqiqələr içində</span><br>cavab verir.</h1>
<div class="ask">Pilot üçün 1 qablaşdırma zavodu axtarıram · 30 gün</div>
<div class="who2">Gurban Rajabov · Founder of CAUSA<br>qrecebov768@gmail.com · +994 70 528 78 45</div>
<div class="qrs"><div class="qr big">${qrSvg(QR.site)}<b>Canlı demo</b><span>causa-agent.vercel.app</span></div><div class="qr">${qrSvg(QR.li)}<b>LinkedIn</b></div></div>
<div class="logos"><img src="@logo_4sim.png" alt="4SİM"><img src="@logo_supvc.png" alt="SUP.VC"></div>`,
"Səhər soruşun — CAUSA dəqiqələr içində cavab verir. Pilot üçün bir qablaşdırma zavodu axtarıram. QR kodla canlı demonu indi telefonunuzda aça bilərsiniz. Təşəkkür edirəm.", "2:58");

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%;background:#0E0E0E;overflow:hidden;font-family:Geist,Inter,"Segoe UI",Arial,sans-serif;color:#141414}
#wrap{position:fixed;inset:0 0 46px 0}
#stage{width:1920px;height:1080px;position:absolute;left:50%;top:50%;transform-origin:center}
.slide{position:absolute;inset:0;background:#fff;padding:90px 110px;opacity:0;visibility:hidden;transition:opacity .45s,transform .45s;transform:translateY(14px)}
.slide.on{opacity:1;visibility:visible;transform:none}.slide.dark{background:#141414;color:#fff}
.kick{font-size:22px;font-weight:700;letter-spacing:.14em;color:#EA580C;margin-bottom:14px}
h2{font-size:64px;font-weight:800;letter-spacing:-.02em;line-height:1.08;margin-bottom:44px}
.o{color:#EA580C}.r{color:#DC2626}.g{color:#15803D}
.s-title .brand{display:flex;align-items:center;gap:18px;font-size:40px}.lg{width:64px;height:64px}.dark .lg rect{fill:#fff}.dark .lg path{stroke:#141414}
.s-title .kick{margin-top:110px}h1.xl{font-size:120px;line-height:.98;font-weight:800;letter-spacing:-.03em;margin:20px 0 34px}
.lead{font-size:32px;color:#BDBDBD;max-width:760px}.who{position:absolute;left:110px;bottom:80px;font-size:24px;color:#8A8A8A}
.heroCard{position:absolute;right:90px;top:110px;width:900px;height:860px;background:#fff;border-radius:36px;display:grid;place-items:center;padding:30px;box-shadow:0 30px 80px rgba(0,0,0,.4)}
.heroCard img{width:100%;height:100%;object-fit:contain}
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:34px}.stat{background:#F4F4F1;border-radius:28px;padding:44px 46px}
.stat b{display:block;font-size:104px;font-weight:800;letter-spacing:-.03em;line-height:1}.stat span{display:block;font-size:30px;font-weight:700;margin-top:22px}.stat em{display:block;font-style:normal;font-size:24px;color:#6C6C6C;margin-top:8px}
.stat.red{background:#FEF2F2}.stat.red b{color:#DC2626}.stat.acc{background:#FFF1E8}.stat.acc b{color:#EA580C}
.q3{display:flex;gap:22px;margin-top:70px}.q3 span{background:#141414;color:#fff;border-radius:999px;padding:22px 38px;font-size:28px;font-weight:700}
.plant{display:grid;gap:26px}.pl-line{border:2px solid #E6E6E1;border-radius:26px;padding:28px 36px;display:grid;grid-template-columns:330px 1fr;align-items:center}
.pl-line.hot{border-color:#FECACA;background:#FEF2F2}.pl-h b{font-size:40px;display:block}.pl-h span{font-size:24px;color:#6C6C6C}
.flowm{display:flex;gap:16px;align-items:center}.flowm i{font-style:normal;flex:1;text-align:center;background:#F4F4F1;border-radius:16px;padding:22px 10px;font-size:24px;font-weight:600;position:relative}
.flowm i+i::before{content:"→";position:absolute;left:-15px;color:#9A9A9A}.flowm i.f{background:#DC2626;color:#fff}.flowm i.w{background:#FFEDD5;color:#C2410C}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;margin-top:40px}.facts div{border-left:4px solid #141414;padding-left:22px}.facts b{font-size:56px;font-weight:800;display:block}.facts span{font-size:24px;color:#6C6C6C}
.facts.sm{grid-template-columns:repeat(3,1fr);position:absolute;left:110px;right:110px;bottom:70px;margin:0}.facts.sm b{font-size:44px;color:#EA580C}.facts.sm div{border-color:#EA580C}
.note{position:absolute;left:110px;bottom:60px;font-size:22px;color:#6C6C6C}
.s-shot h2{margin-bottom:28px}.shot{border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.14);border:1px solid #E6E6E1;height:690px}.shot img{width:100%;height:100%;object-fit:cover;object-position:top left}
.tags{display:flex;gap:16px;margin-top:26px;flex-wrap:wrap}.tags span{background:#F4F4F1;border-radius:999px;padding:12px 24px;font-size:24px;font-weight:700}.tags span.r{background:#FEF2F2;color:#DC2626}
.pipe{display:flex;align-items:stretch;gap:14px}.pipe em{font-style:normal;align-self:center;font-size:40px;color:#9A9A9A}
.pp{flex:1;border:2px solid #E6E6E1;border-radius:24px;padding:26px 24px;display:grid;gap:8px;align-content:start}.pp i{font-style:normal;width:40px;height:40px;border-radius:50%;background:#F4F4F1;display:grid;place-items:center;font-weight:800;font-size:20px}
.pp b{font-size:30px}.pp span{font-size:21px;color:#6C6C6C;line-height:1.3}.pp.hi{border-color:#EA580C;background:#FFF1E8}.pp.hi i{background:#EA580C;color:#fff}.pp.dk{background:#141414;border-color:#141414}.pp.dk b,.pp.dk span{color:#fff}.pp.dk i{background:#fff}
.map{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:40px}.map div{background:#F4F4F1;border-radius:24px;padding:30px 36px}.map h4{font-size:26px;margin-bottom:14px}
.map p{font-size:24px;margin:10px 0;color:#3F3F3F}.map code{font-family:"Geist Mono",Consolas,monospace;background:#fff;border-radius:8px;padding:3px 10px;font-size:22px;color:#141414;font-weight:700}
.ag{display:grid;grid-template-columns:1fr 1fr;gap:18px;width:900px}.ag div{border:2px solid #E6E6E1;border-radius:22px;padding:22px 26px;display:grid;grid-template-columns:60px 1fr;gap:4px 14px}
.ag i{grid-row:1/3;font-style:normal;width:52px;height:52px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-weight:800;font-size:20px}.ag b{font-size:30px}.ag span{font-size:20px;color:#6C6C6C;line-height:1.3}
.ag .hi{border-color:#EA580C;background:#FFF1E8}.ag .hi i{background:#EA580C}
.shot.sm{position:absolute;right:110px;top:210px;width:760px;height:560px}
.bars{display:grid;gap:24px;width:1080px}.br{display:grid;grid-template-columns:330px 1fr 150px;align-items:center;gap:20px}.br span{font-size:26px;font-weight:700}
.br i{height:56px;border-radius:14px;background:#F1F1EC;position:relative;overflow:hidden}.br i::after{content:"";position:absolute;inset:0 auto 0 0;width:0;border-radius:14px;transition:width 1s .3s}
.slide.on .br i::after{width:var(--w)}.br.r i::after{background:#DC2626}.br.o i::after{background:#EA580C}.br.m i::after{background:repeating-linear-gradient(45deg,#D4D4CF 0 8px,#ECECE7 8px 16px)}
.br b{font-size:44px;font-weight:800}.br.r b{color:#DC2626}.br.o b{color:#EA580C}.br.m b{color:#8A8A8A}
.presd{margin-top:44px;width:1080px;background:#FFF1E8;border-radius:20px;padding:22px 28px;font-size:24px;font-weight:700;color:#C2410C}.rej{margin-top:26px;font-size:22px;color:#6C6C6C}.rej s{background:#F4F4F1;border-radius:999px;padding:6px 16px;margin-left:8px}
.tasks{position:absolute;right:110px;top:250px;width:560px;display:grid;gap:16px}.tasks div{background:#F4F4F1;border-radius:20px;padding:20px 24px;display:grid;grid-template-columns:46px 1fr;gap:2px 12px}
.tasks i{grid-row:1/3;font-style:normal;width:40px;height:40px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-weight:800}.tasks b{font-size:22px;line-height:1.25}.tasks span{font-size:18px;color:#6C6C6C}
.tasks .rec{background:#EEFBF2;display:block}.tasks .rec b{font-size:58px;color:#15803D;display:block}.tasks .rec span{font-size:22px;color:#15803D}
.basis{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.basis div{background:#F4F4F1;border-radius:24px;padding:28px 30px;display:grid;gap:6px}.basis b{font-size:34px;font-weight:800}
.basis span{font-size:22px;font-weight:700;color:#EA580C}.basis em{font-style:normal;font-size:21px;color:#3F3F3F;line-height:1.35}.src{position:absolute;left:110px;right:110px;bottom:56px;font-size:17px;color:#8A8A8A}
.crit{display:grid;grid-template-columns:1fr 1fr;gap:28px}.crit div{border:2px solid #E6E6E1;border-radius:28px;padding:34px 40px;position:relative}
.crit em{position:absolute;right:34px;top:30px;font-style:normal;background:#141414;color:#fff;border-radius:999px;padding:6px 18px;font-size:22px;font-weight:800}.crit b{font-size:40px;display:block;margin-bottom:12px}.crit p{font-size:25px;color:#3F3F3F;line-height:1.4;max-width:720px}
.scale{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.scale div{border:2px solid #E6E6E1;border-radius:24px;padding:28px 32px}.scale .on{border-color:#141414;box-shadow:0 0 0 2px #141414}
.scale span{font-size:18px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6C6C6C}.scale b{display:block;font-size:34px;margin:8px 0}.scale em{font-style:normal;font-size:21px;color:#3F3F3F}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:44px}.steps div{background:#F4F4F1;border-radius:24px;padding:28px}.steps i{font-style:normal;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#EA580C;color:#fff;font-weight:800;font-size:22px;margin-bottom:14px}
.steps b{font-size:30px;display:block}.steps span{font-size:21px;color:#6C6C6C}
h1.lgx{max-width:1060px;font-size:84px;line-height:1.04;font-weight:800;letter-spacing:-.03em;margin-top:60px}.ask{font-size:34px;color:#EA580C;font-weight:700;margin-top:50px}
.who2{font-size:26px;color:#BDBDBD;margin-top:30px;line-height:1.5}.qrs{position:absolute;right:110px;top:120px;display:flex;gap:40px;align-items:flex-start}
.qr{display:grid;gap:10px;text-align:center;width:200px}.qr.big{width:380px}.qr svg{width:100%;border-radius:20px}.qr b{font-size:26px}.qr span{font-size:22px;color:#BDBDBD}
.logos{position:absolute;left:110px;bottom:70px;background:#fff;border-radius:999px;padding:14px 30px;display:flex;gap:30px;align-items:center}.logos img{height:54px}
#ui{position:fixed;left:0;right:0;bottom:0;height:46px;display:flex;align-items:center;justify-content:center;gap:12px;color:#9A9A9A;font:14px Arial;opacity:.25;transition:opacity .3s}#ui:hover{opacity:1}
#ui button{background:#222;color:#fff;border:0;border-radius:8px;padding:7px 13px;cursor:pointer;font-size:14px}#ui a{color:#F97316}
#prog{position:fixed;left:0;top:0;height:4px;background:#EA580C;transition:width .3s;z-index:5}
#notes{position:fixed;left:0;right:0;bottom:46px;max-height:34vh;overflow:auto;background:rgba(20,20,20,.96);color:#fff;font:22px/1.5 Arial;padding:18px 30px;display:none;z-index:6}
#notes b{color:#F97316;margin-right:10px}body.n #notes{display:block}
@media print{#ui,#prog,#notes{display:none}.slide{position:relative;opacity:1;visibility:visible;page-break-after:always;transform:none}#stage{transform:none!important;height:auto}}`;

const JS = `
const sl=[...document.querySelectorAll('.slide')],N=sl.length,NOTES=${JSON.stringify(S.map(s => ({ t: s.tm, n: s.notes })))};let i=+(location.hash.slice(1)||1)-1;
const fit=()=>{const s=Math.min(innerWidth/1920,(innerHeight-46)/1080);document.getElementById('stage').style.transform='translate(-50%,-50%) scale('+s+')';};addEventListener('resize',fit);fit();
function go(k){i=Math.max(0,Math.min(N-1,k));sl.forEach((e,j)=>e.classList.toggle('on',j===i));ct.textContent=(i+1)+' / '+N;prog.style.width=((i+1)/N*100)+'%';history.replaceState(null,'','#'+(i+1));notes.innerHTML='<b>'+NOTES[i].t+'</b>'+NOTES[i].n;}
pv.onclick=()=>go(i-1);nx.onclick=()=>go(i+1);fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();nb.onclick=()=>document.body.classList.toggle('n');
addEventListener('keydown',e=>{const k=e.key;if(['ArrowRight','PageDown',' ','Enter'].includes(k)){e.preventDefault();go(i+1)}else if(['ArrowLeft','PageUp'].includes(k))go(i-1);else if(k==='f'||k==='F')fs.onclick();else if(k==='n'||k==='N')nb.onclick();else if(k==='Home')go(0);else if(k==='End')go(N-1);});
let sx=0;addEventListener('touchstart',e=>sx=e.touches[0].clientX);addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)go(i+(d<0?1:-1))});go(i);`;

function build(inline) {
  const src = n => { const p = /^logo_/.test(n) ? A4(n) : path.join(IMG, n); return inline ? b64(p) : "img/" + n; };
  const body = S.map((s, k) => `<section class="slide ${s.cls}" data-n="${k + 1}">${s.html.replace(/@([\w.]+\.(?:jpg|png))/g, (_, n) => src(n))}</section>`).join("\n");
  return `<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAUSA — Pitch</title><style>${CSS}</style></head><body>
<div id="prog"></div><div id="wrap"><div id="stage">${body}</div></div><div id="notes"></div>
<div id="ui"><button id="pv">←</button><span id="ct"></span><button id="nx">→</button><button id="nb">N · qeydlər</button><button id="fs">F · tam ekran</button><a href="${inline ? SITE : "../"}" target="_blank">Canlı demo →</a></div>
<script>${JS}</script></body></html>`;
}
const outDir = path.join(ROOT, "pitch"); fs.mkdirSync(path.join(outDir, "img"), { recursive: true });
for (const f of fs.readdirSync(IMG)) fs.copyFileSync(path.join(IMG, f), path.join(outDir, "img", f));
for (const f of ["logo_4sim.png", "logo_supvc.png"]) fs.copyFileSync(A4(f), path.join(outDir, "img", f));
fs.writeFileSync(path.join(outDir, "index.html"), build(false));
fs.writeFileSync(path.join(ROOT, "CAUSA_Pitch_V4.html"), build(true));
// nitq mətni
const script = S.map((s, k) => `${k + 1}. [${s.tm}] ${s.notes}`).join("\n\n");
fs.writeFileSync(path.join(ROOT, "CAUSA_Nitq.md"), "# CAUSA — pitch nitqi (~3 dəq)\n\n" + script + "\n");
console.log("slayd:", S.length, JSON.stringify(N));
