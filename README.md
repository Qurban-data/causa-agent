<div align="center">

<img src="assets/causa_logo.svg" width="72" alt="CAUSA logo">

# CAUSA

### Sənaye Kök Səbəb Agenti · Industrial Root-Cause Agent

Zavodda KPI pisləşəndə kök səbəbi **dəqiqələr içində**, sübutla tapan AI agent platforması.
<br>When a plant KPI drops, CAUSA finds the root cause in minutes — with evidence, not guesses.

[**Canlı demo**](https://causa-agent.vercel.app/pro/) · [Sadə analitika](https://causa-agent.vercel.app/) · [Pitch](https://causa-agent.vercel.app/pitch/)

![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-no_framework-141414?style=flat-square)
![Offline](https://img.shields.io/badge/100%25-offline-EA580C?style=flat-square)
![LLM](https://img.shields.io/badge/hallucination-0%25-15803D?style=flat-square)
![Hackathon](https://img.shields.io/badge/Sənaye_4.0_Hakatonu-2026-1D4ED8?style=flat-square)

<img src="screenshots/01_dashboard.jpg" alt="CAUSA Dashboard" width="100%">

</div>

---

## Nə edir?

4 AI agent zavodun öz 2 CSV faylını oxuyur və Çağırış 05-in 3 sualına sübutlu cavab verir:

| Sual | CAUSA-nın cavabı |
|---|---|
| **Nə baş verdi?** | KPI sapması, Xətt × Növbə risk xəritəsi, günlük itki |
| **Mümkün səbəb nədir?** | Təsdiqlənmiş səbəblər və payları (%), rədd edilən fərziyyələr, izah olunmayan hissə |
| **Nəyi yoxlamaq lazımdır?** | Məsul şəxs və müddətlə prioritetli tapşırıqlar |

```
Aşkarlayıcı  →  Müstəntiq  →  Skeptik  →  Əməliyyat
(anomaliya)     (fərziyyə +    (zəifi       (tapşırıq,
                 sübut)         rədd edir)   məsul, AZN)
```

- **Universal mühərrik** — `engine.js`-də zavod adı, sahə termini və ya sabit rəqəm yoxdur. Yeni sahə = yeni data + `config.json`.
- **0% halüsinasiya** — LLM istifadə olunmur; hər rəqəm `Engine.run()` nəticəsidir, hər iddia CSV sətirinə bağlıdır.
- **Dürüst bölgü** — təsdiqlənməyən itki "İzah olunmur %" kimi göstərilir, təxmin edilmir.
- **Serversiz və internetsiz** — framework, server, verilənlər bazası, CDN yoxdur. Fayllar yalnız brauzerdə oxunur.

## Ekranlar

| AI Araşdırma | Nəticə & Tapşırıq |
|---|---|
| ![AI Araşdırma](screenshots/02_ai_investigation.jpg) | ![Nəticə](screenshots/03_findings.jpg) |
| **Biznes & ROI** | **3D Digital Twin** |
| ![Biznes & ROI](screenshots/04_business_roi.jpg) | ![3D Digital Twin](screenshots/05_digital_twin.jpg) |

<details>
<summary>Tünd rejim</summary>

![Dark mode](screenshots/06_dashboard_dark.jpg)
</details>

## İşə salma

```bash
# 1) Ən sadə: tək fayl, ikiqat kliklə açılır (internet lazım deyil)
open CAUSA_tek_fayl.html

# 2) Qovluq rejimi (data/*.csv birbaşa oxunur)
python -m http.server 8000   # → http://localhost:8000/pro/
```

**Öz datanız:** başlıqdakı "CSV yüklə" — `olcmeler.csv` + `hadiseler.csv` (+ istəyə görə `config.json`).

**Klaviatura:** `Space` başlat / pauza / növbəti · `B` biznes · `R` sıfırla · `Esc` bağla · URL-ə `?still=1` əlavə etsəniz animasiyalar dayanır (sabit screenshot üçün).

## Səhifələr

- **Kök səhifə (`index.html`)** — bir səhifəlik analitik dashboard: 1) Nə baş verdi (KPI, 30 günlük trend, xətt × növbə brakı), 2) Niyə (əsas səbəb + digər problemlər + təsdiqlənməyənlər + gələcək risklər: kommunikasiya, təchizat, işçi qüvvəsi), 3) Analiz (göstərici/xətt/dövr seçimi + AI analitik köməkçi: proqnoz, səhər hesabatı, suallar), 4) Nə etməli və xərc (tapşırıqlar, təxmini AZN zərər, CAUSA xərci, ROI). Tək fayl: `CAUSA_Analitika.html` (`python tools/build_simple.py`).
- **Tam demo** — `pro/index.html` (3D Twin, AI agent axını, Avadanlıq, Data axını). Tək fayl: `CAUSA_tek_fayl.html`.
- **Pitch** — `pitch/index.html` (9 slayd, N = nitq, F = tam ekran), tək fayl `CAUSA_Pitch.html`, nitq `CAUSA_Nitq.md`. Qurma: `node pitch/v5/build_deck.js`.
- Zavod şəkli: `assets/plant.svg` (illüstrasiya). Müəllif: Qurban Rəcəbov · Data Analyst · Elm və Təhsil Nazirliyi.

## Məhsul funksiyaları

| Ekran | Nə var |
|---|---|
| 1 · Dashboard | Bu günün itkisi (AZN), KPI qrafikləri, Xətt × Növbə risk matrisi |
| 2 · AI Araşdırma | Canlı multi-agent axını: HUD (aktiv agent, skan edilən sətir, fərziyyə/təsdiq/rədd sayğacları, saniyəölçən), Sübut-Əlaqə qrafı, TƏSDİQ/RƏDD möhürləri, itkinin paylara bölünməsi. Bütün animasiyalar vahid zaman xəttindədir: 0.5x/1x/2x, Space = pauza, Təqdimat rejimi sinxron |
| 3 · Nəticə | 3 sual, mənbə chip-ləri → **Xam CSV Sübut Auditörü** (±3 sətir, mühərriklə sahə-sahə uyğunluq), **İcra Brief-i** (.md / A4 çap / mətn), **Təchizatçıya iddia aktı** |
| 4 · Biznes & ROI | Parametrə bağlı ROI, gizli zavod xərci, gəlir modeli: Pilot 30 gün → 2027 Sənaye Parkları → ERP/MES |
| Data modalı | Mənbələr + "Agent Arxitekturası & Zavod Yaddaşı" (4 agent, Agent Kit, canlı presedent) |

Klaviatura: `Space` başlat / pauza / növbəti, `B` biznes, `R` sıfırla, `Esc` bağla.

## Nümunə paketlər

| # | Açar | Qovluq | Zavod | Sahə |
|---|---|---|---|---|
| 1 | `esas` | `data/` | AquaLine Qablaşdırma Zavodu (nümunə) | İçki və qablaşdırma |
| 2 | `carbex` | `data/paketler/carbex/` | Carbex Kimya Kompleksi (sintetik nümunə) | Kimya · Karbamid istehsalı |
| 3 | `klinkertech` | `data/paketler/klinkertech/` | KlinkerTech Sement Zavodu (nümunə) | Tikinti materialları · Sement |

Hamısı nümunə/sintetik datadır, real müəssisənin məxfi datası deyil. Carbex `tools/make_carbex.py` ilə sabit seed-dən yaradılır
(açıq karbamid standartları: biuret ≤ 0,9%, nəmlik ≤ 0,5%, qranul 2–4 mm). KlinkerTech `tools/make_klinkertech.py` ilə AquaLine-ın ədədi
profilindən sement lüğətinə keçirilir — eyni riyaziyyatın başqa sahənin dilində işlədiyini göstərir.

## Agent Kit

```
AGENTS.md                           Role, Goal, Context, 4-Agent Workflow, Rules, Dayan və soruş, Definition of Done
context/zavod_rehberi.md            zavod direktoru üçün ton, yaxşı / pis cavab nümunəsi
memory/zavod_yaddasi.md             üstünlüklər, 3 zavodun keçmiş həlləri, rədd edilmiş siqnallar (tools/make_memory.js yaradır)
.cursor/rules/memory.mdc            yaddaşı oxuma / yazma / təhlükəsizlik qaydaları
.cursor/skills/kok-sebeb/SKILL.md   hesabat şablonu + checklist
.cursor/agents/skeptik.md           readonly Evaluator subagent: 3 sərt qayda + Verdict cədvəli
```

## Qovluq quruluşu

```
pro/index.html             tam demo (vanilla JS/SVG, xarici kitabxana yoxdur)
pro/motion.css, motion.js  hərəkət qatı (aurora fon, canlı nişan, skan şüası, kart effektləri)
pro/mobile.css, mobile.js  telefon düzümü (iOS + Android)
index.html                 sadə analitik səhifə
engine.js                  universal analiz mühərriki — DƏYİŞMİR
assets/                    loqo, şriftlər (base64), zavod illüstrasiyası
data/                      əsas paket + data.js (yığılmış surət) + paketler/<ad>/
pitch/                     HTML pitch və qurma skriptləri (v3–v5)
screenshots/               README şəkilləri
tests/                     baseline və layout QA
tools/build_data.py        data/ -> data/data.js (sıra: esas → carbex → klinkertech)
tools/build_single.py      pro/index.html + fonts + data + engine + motion -> CAUSA_tek_fayl.html (+ offline yoxlama)
tools/make_carbex.py       Carbex sintetik datası (seed 20261202)
tools/make_klinkertech.py  KlinkerTech paketi
tools/make_memory.js       memory/zavod_yaddasi.md (Engine.run nəticəsindən)
tools/check_words.py       köhnə coğrafi/test adları və yad sözlər (NFC + casefold)
tools/verify.js            mühərrik nəticəsi + köhnə istinadla müqayisə
tools/qa_all.js            3 zavod hədəfləri, auditör sətir testi, offline grep, söz yoxlaması
```

## Yeni zavodu 5 addımda əlavə etmək

1. **Qovluq:** `data/paketler/<zavod_id>/` yaradın.
2. **`olcmeler.csv`:** uzun format `tarix, xett, novbe, gosterici, deyer`. Ən azı: əsas həcm, plan, plan vaxtı (dəq), dayanma (dəq), brak. Zavod səviyyəli ölçülərdə (hava, temperatur) `xett` boş qalır. Yeni göstərici = yeni sətir, sütun dəyişmir.
3. **`hadiseler.csv`:** `hadise_id, tarix, xett, novbe, menbe, obyekt, teyin, deyer, norma_min, norma_max, status, mesul, gorulen_is`. Təmir qeydləri, partiyanın hər parametri ayrı sətirdə (norma ilə), keyfiyyət yoxlamaları, partiyanın hansı xətt/növbədə istifadəsi.
4. **`config.json`:** `xetler`, `novbeler`, `gostericiler` (ad, vahid, `yaxsi`, `itki_tipi`, `faiz_bazasi`), `esas_gosterici` / `plan_gosterici` / `plan_vaxt_gosterici`, `serait_gostericileri`, `menbeler` (rol `sebeb` / `simptom` / `istifade`, ad və tapşırıq şablonları), `xercler`, `biznes_ferziyyeleri`, `en` lüğəti, `data_haqqinda`. Nümunə: `data/paketler/carbex/config.json`.
5. **Yoxlayın və yığın:**
   ```
   node tools/verify.js data/paketler/<zavod_id>
   python tools/build_data.py && python tools/build_single.py
   node tools/qa_all.js
   ```

## Yoxlama

```
node tools/verify.js data tools/istinad_kohne.json   # AquaLine köhnə nəticə ilə 1:1
node tools/qa_all.js                                 # 3 zavod + auditör + offline + sözlər
python tools/check_words.py
```

## 3D Digital Twin

- Sol paneldə Dashboard-dan sonra. Səhnə `Engine.run()` nəticəsindən avtomatik qurulur: təsdiqlənən xammal səbəbi → silos, `config.xetler` → konveyer xətləri, avadanlıq dayanması → öz xəttinin üstündə maşın, sonda Çıxış. Öz CSV-niz yüklənəndə də eyni qayda ilə qurulur.
- İdarəetmə: sürüşdür = fırlat, təkər / `+ −` = zoom, `Ümumi · Kritik xətt · Kök səbəb` kameraları. Maşına klik → sağ panel (pay, itki, norma vs fakt, tapşırıq, Xam CSV sübutu).
- `Simulyasiya`: təsdiqlənən səbəblər həll olunanda zavod yaşıla dönür; bərpa = təsdiqlənən payların cəmi × günlük itki. İzah olunmayan pay açıq qalır.
- Təmiz Canvas 2D (perspektiv proyeksiya + painter's alqoritmi), xarici kitabxana yoxdur.

<details>
<summary><b>Versiya tarixçəsi</b> (V2 → V5)</summary>

### V5 — hərəkətli dizayn
- Aurora fon, CANLI monitorinq nişanı və saat, trend qrafiklərində AI skan şüası, kritik xanalarda nəbz, kursoru izləyən kart işığı, fırlanan gradient çərçivə. `prefers-reduced-motion` aktiv olanda hamısı söndürülür.
- Telefon düzümü (iOS + Android): aşağı tab paneli, Menyu vərəqi, şaquli sürüşən ekranlar, safe-area (çentik) dəstəyi, yan tutulanda kompakt görünüş — `pro/mobile.css`, `pro/mobile.js`.

### V4 — rəhbər təqdimatı
- **CEO paneli** (açılış): 4 problem sahəsi — Təchizat (normadan kənar partiyalar, təchizatçı), Avadanlıq (dayanma dəqiqəsi maşın üzrə), Kommunikasiya (şərti qəbul, təkrarlanan hal, gecikmə), İşçi qüvvəsi (açar şəxs asılılığı, növbə üzrə bərpa vaxtı, növbə fərziyyəsinin hökmü); kök səbəb zənciri, xətt OEE. Sahələr `config.menbeler` rollarından avtomatik qurulur — 3 paketdə işləyir.
- **Data axını**: üfürmə maşını (S7 PLC) → OPC UA / WS Pack → kollektor → `olcmeler.csv` / `hadiseler.csv`; hər sütunun mənbəyi və bu günün dəyəri, xam sətirə keçid.
- AI Araşdırma ekranında AZN çıxarıldı (itki fiziki vahidlə).
- Pitch V4: `pitch/index.html` (doğma HTML, N = spiker qeydləri, F = tam ekran), tək fayl `CAUSA_Pitch_V4.html`, nitq `CAUSA_Nitq.md`. Qurma: `node pitch/v4/build_deck.js`.

### V3 — hakaton final
- **Canlı sayt:** https://causa-agent.vercel.app · **Pitch (HTML):** https://causa-agent.vercel.app/pitch/
- **Fokus avadanlıq ekranı** (açılış): Xətt-2 PET üfürmə maşını (SBM) — preform girişi, İQ soba, üfürmə çarxı, brak çıxışı; rəqəmlər `Engine.run()`-dan. `config.json → fokus_avadanliq` ilə seçilir.
- AZN göstəricisi və Biznes & ROI bölməsi gizlədildi — rəhbər fiziki itkini görür (şüşə, %, dəq).
- `CAUSA_Pitch_Deck_V3.pptx` — 8 slayd, demo video daxilində, son slaydda sayta QR. Qurma: `SITE_URL=... node pitch/v3/build_v3.js` → `bash pitch/v3/build_html.sh`.

### V2 — rəhbər versiyası
- **Rəhbər Dashboard-u**: AI-sız, 3 fiziki itki kartı (istehsal %, ədəd/ton; brak %; gizli dayanma dəq) + yaşıl "Dərhal bərpa edilə bilən" kartı. Karta klik → 3 sual chip-i ("Niyə düşdü?", "Temperatur təsir edir?", "Düzəltsək nə qayıdar?"), cavablar `Engine.run()` nəticəsindən.
- **AZN göstər** (üst zolaq, default bağlı) — pul rəqəmləri yalnız açanda görünür.
- **Light / Dark** (☀/🌙, `localStorage`), 3D Twin canvas da tünd rejimə keçir.
- **Köhnə avadanlıq** (Alətlər): QR kart · dolayı ölçmə · "Manual / Proxy" nişanı. 3D-də sensorsuz aqreqatlar bu nişanla göstərilir.
- **3D Twin paneli**: iş parametrləri (zal/ortam temperaturu yalnız datada olan yerdə, norma = son 28 günün diapazonu), sual chip-ləri, Xam CSV sübutu. Datada olmayan temperatur uydurulmur — "Manual / Proxy".

### Pitch materialları
- `CAUSA_Pitch_Slides.html` — 8 slaydlıq animasiyalı, oflayn təqdimat (→ ← Space, F tam ekran, P spiker qeydləri, D Light/Dark).
- `CAUSA_Pitch_Deck.pptx` — eyni 8 slayd, redaktə edilə bilən PowerPoint; spiker mətni qeydlərdədir. Şrift: Geist (`fonts/` qovluğundan quraşdırın).
- Bütün rəqəmlər `Engine.run()` nəticəsindən götürülür (`pitch/build_slides_v2.py`, `pitch/pptx/build_pptx_v2.js`).
</details>

## Qeydlər

- 4SİM (C4IR) və SUP.VC loqoları layihədə base64 PNG kimi mövcud idi və olduğu kimi saxlanılıb.
- `data_haqqinda`-dakı mənbə linkləri yalnız klik ilə açılan istinadlardır; səhifə yüklənəndə heç bir şəbəkə sorğusu getmir.
- Bütün zavod dataları nümunə/sintetikdir, real müəssisənin məxfi datası deyil.

## Müəllif

**Qurban Rəcəbov** (Gurban Rajabov) — Data Analyst · Founder of CAUSA
<br>[LinkedIn](https://www.linkedin.com/in/qurban-recebov/) · qrecebov768@gmail.com · +994 70 528 78 45

<sub>Sənaye 4.0 Hakatonu 2026 · 4SİM (C4IR) · SUP.VC</sub>
