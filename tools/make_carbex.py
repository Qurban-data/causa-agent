"""Carbex Kimya Kompleksi (sintetik nümunə) — 90 günlük karbamid istehsalı datası.

Müstəqil generator: AquaLine datasından heç nə götürmür. Sabit random seed ilə eyni faylları yaradır.
Dövr: 2026-09-04 … 2026-12-02. Çıxış: data/paketler/carbex/{olcmeler.csv, hadiseler.csv, config.json}

Simulyasiya olunan fiziki proseslər (mühərrikə heç biri "deyilmir" — o, hamısını datadan özü tapmalıdır):
  * normal rejim: xətt-növbə başına ~300 t, həftəlik kiçik dalğalanma, ~1,2% qeyri-standart qranul,
    xana başına ~55 dəq dayanma, təsadüfi qısa dayanmalar (təmir jurnalı ilə);
  * xarici hava rütubəti: gündüz 50–65%, gecə 60–76%, bəzi gecələr 85–89% (qeyri-standarta təsiri yoxdur);
  * 2026-10-18: NH3-388 partiyası (biuret 1,18%) Qranulyasiya-2-də — qranul yapışması, qeyri-standart artımı;
    texnoloq vakuum buxarlandırıcını tənzimləyir, partiya ayrılır (presedent);
  * 2026-12-02: NH3-412 partiyası (biuret 1,24%, nəmlik 0,78%) Qranulyasiya-2-də — qeyri-standart artımı və
    qranulyatorun yapışma səbəbindən ötürmə qabiliyyətinin azalması (bu azalma heç bir mənbədə qeyd olunmur,
    ona görə mühərrik onu "izah olunmur" kimi göstərməlidir); eyni gün Səhər növbəsində CO2 kompressoru K-201
    yüksək təzyiq pilləsində klapan çirklənməsi səbəbindən dayanır.

Standart hədlər açıq beynəlxalq karbamid spesifikasiyalarına əsaslanır: biuret ≤ 0,9%, nəmlik ≤ 0,5%, qranul 2–4 mm.
Bu real müəssisənin datası deyil.

İşə salma: python tools/make_carbex.py
"""
import csv
import datetime as dt
import json
import random
from pathlib import Path

SEED = 20261202
rng = random.Random(SEED)
OUT = Path(__file__).resolve().parent.parent / "data" / "paketler" / "carbex"
OUT.mkdir(parents=True, exist_ok=True)

START, DAYS = dt.date(2026, 9, 4), 90
DATES = [START + dt.timedelta(days=i) for i in range(DAYS)]
TODAY = DATES[-1]
D = lambda s: dt.date.fromisoformat(s)
XETLER = ["Sintez-1", "Qranulyasiya-2"]
NOVBELER = ["Gecə", "Səhər", "Axşam"]
PLAN_DEQ = 480
PLAN = {"Sintez-1": 282, "Qranulyasiya-2": 335}          # t / növbə (cəmi ≈ 1 851 t/gün)
DT_NORM = 53                                             # dəq / xana
BR_NORM = 0.012                                          # qeyri-standart payı (brüt həcmə görə)
GROSS_EFF = 0.987                                        # normal rejimdə brüt / plan (dayanma normada olanda)
WEEK = [1.000, 1.003, 1.005, 1.002, 0.998, 0.993, 0.990] # B.e.–Bazar: kiçik həftəlik dalğalanma

SHORT_STOPS = [("Kompressor K-101", "Qısa dayanma: Yağ təzyiqi siqnalı", "Sintez-1"),
               ("Sintez reaktoru R-1", "Qısa dayanma: Səviyyə ölçən xətası", "Sintez-1"),
               ("Qranulyator Q-2", "Qısa dayanma: Qranulyator kovasında yapışma", "Qranulyasiya-2"),
               ("Nasos P-205", "Qısa dayanma: Ərinti nasosunda kavitasiya", "Qranulyasiya-2"),
               ("Lent konveyeri BC-3", "Qısa dayanma: Lent sürüşməsi", None)]
MECH = ["Mexanik R. Əliyev", "Mexanik T. Quliyev", "Elektrik S. Məmmədov", "KİP mühəndisi L. Həsənova"]
QC_TYPES = ["Qranul ölçüsü sapması (2–4 mm)", "Toz fraksiyası", "Qranul möhkəmliyi aşağı", "Topalanma meyli"]
SYMPTOM = "Qranul yapışması və 2 mm-dən kiçik tozlanma (elek testi)"
NH3_SUP = ["AmmoChem MMC", "NitroLine MMC"]
KS_SUP = "PolySack MMC"


def tn(mu, sd, lo, hi):
    while True:
        v = rng.gauss(mu, sd)
        if lo <= v <= hi:
            return v


# ---------------- partiya cədvəli (NH3) ----------------
# Hər xətt öz NH3 partiyasını ~3 gün işlədir. Sintez-1 tək, Qranulyasiya-2 cüt nömrələr.
def batch_plan(line, first_code, start_offset):
    out, code, d = {}, first_code, start_offset
    while d < DAYS:
        n = 3 if rng.random() < 0.6 else 4
        for k in range(n):
            if d + k < DAYS:
                out[DATES[d + k]] = f"NH3-{code}"
        code, d = code + 2, d + n
    return out


usage = {"Sintez-1": batch_plan("Sintez-1", 301, 0), "Qranulyasiya-2": batch_plan("Qranulyasiya-2", 302, 0)}
q2 = usage["Qranulyasiya-2"]
# Ssenarinin açar partiyaları: kodlar ssenariyə görə sabitlənir, qalanları ardıcıl qalır
for d in DATES:                                           # NH3-388 yalnız 18 oktyabrda; 15–17 və 19 oktyabr ehtiyat NH3-386
    if D("2026-10-15") <= d <= D("2026-10-17") or d == D("2026-10-19"):
        q2[d] = "NH3-386"
q2[D("2026-10-18")] = "NH3-388"
for d in DATES:
    if D("2026-10-20") <= d <= D("2026-11-28"):
        q2[d] = f"NH3-{390 + 2 * ((d - D('2026-10-20')).days // 4)}"
for d in [D("2026-11-29"), D("2026-11-30"), D("2026-12-01")]:
    q2[d] = "NH3-410"
q2[TODAY] = "NH3-412"
s1 = usage["Sintez-1"]
for d in DATES:                                           # Sintez-1 kodları Qranulyasiya-2 ilə toqquşmasın
    if d >= D("2026-10-15"):
        s1[d] = f"NH3-{351 + 2 * ((d - D('2026-10-15')).days // 4)}" if d < D("2026-11-28") else "NH3-411"

first_use = {}
for line in XETLER:
    for d in DATES:
        first_use.setdefault((usage[line][d]), (d, line))
SPECIAL_DELIVERY = {"NH3-388": D("2026-10-17"), "NH3-412": D("2026-11-30")}

# ---------------- ölçmələr ----------------
olc, had = [], []
stops = {}            # (date, xett, novbe) -> (obyekt, teyin, deq)
for i, d in enumerate(DATES):
    if d >= D("2026-11-30"):
        continue                                          # son 3 gündə qısa dayanma yazılmır (K-201 ayrıca)
    if rng.random() < 0.42:
        ob, te, ln = rng.choice(SHORT_STOPS)
        x = ln or rng.choice(XETLER)
        n = rng.choice(NOVBELER)
        stops[(d, x, n)] = (ob, te, int(tn(30, 7, 18, 44)))

hum = {}
for d in DATES:
    hum[(d, "Gecə")] = round(tn(68, 4, 58, 77), 1)
    hum[(d, "Səhər")] = round(tn(57, 4, 48, 66), 1)
    hum[(d, "Axşam")] = round(tn(62, 4, 52, 71), 1)
for s, v in {"2026-09-22": 85.6, "2026-10-09": 86.4, "2026-11-11": 85.2, "2026-11-26": 89.0, TODAY.isoformat(): 88.0}.items():
    hum[(D(s), "Gecə")] = v

values = {}
for d in DATES:
    wf = WEEK[d.weekday()]
    for x in XETLER:
        for n in NOVBELER:
            dtm = tn(DT_NORM, 10, 30, 80)
            if (d, x, n) in stops:
                dtm += stops[(d, x, n)][2]
            br = tn(BR_NORM, 0.0011, 0.0085, 0.0155)
            eff = tn(1.0, 0.011, 0.97, 1.03) * wf
            slow = 0.0
            # --- 18 oktyabr: NH3-388 (presedent) ---
            if d == D("2026-10-18") and x == "Qranulyasiya-2":
                br = {"Gecə": 0.142, "Səhər": 0.052, "Axşam": 0.031}[n]
                slow = {"Gecə": 0.05, "Səhər": 0.02, "Axşam": 0.01}[n]
            # --- 26 noyabr gecəsi: rütubət 89%, amma qeyri-standart normal ---
            if d == D("2026-11-26") and x == "Qranulyasiya-2" and n == "Gecə":
                br = 0.0130
            # --- 2 dekabr ---
            if d == TODAY:
                eff = {"Sintez-1": 1.004, "Qranulyasiya-2": 1.0}[x] * wf
                if x == "Sintez-1":
                    br, dtm = {"Gecə": (0.0120, 51), "Səhər": (0.0118, 49), "Axşam": (0.0121, 55)}[n]
                else:
                    br, slow, dtm = {"Gecə": (0.305, 0.075, 50), "Səhər": (0.200, 0.070, 140), "Axşam": (0.135, 0.055, 47)}[n]
            avail = PLAN_DEQ - dtm
            gross = PLAN[x] * GROSS_EFF / (PLAN_DEQ - DT_NORM) * avail * eff * (1 - slow)
            bad = gross * br
            values[(d, x, n)] = dict(fakt=round(gross - bad, 1), plan=PLAN[x], brak=round(bad, 1), dt=int(round(dtm)))

for d in DATES:
    for n in NOVBELER:
        for x in XETLER:
            v = values[(d, x, n)]
            for g, k in [("karbamid_ton", "fakt"), ("plan_ton", "plan"), ("qeyri_standart_ton", "brak"), ("dayanma_deq", "dt")]:
                olc.append([d.isoformat(), x, n, g, v[k]])
            olc.append([d.isoformat(), x, n, "plan_deq", PLAN_DEQ])
        olc.append([d.isoformat(), "", n, "hava_rutubeti", hum[(d, n)]])

# ---------------- hadisələr ----------------
COLS = ["hadise_id", "tarix", "xett", "novbe", "menbe", "obyekt", "teyin", "deyer", "norma_min", "norma_max", "status", "mesul", "gorulen_is"]


def add(**kw):
    had.append({c: kw.get(c, "") for c in COLS})


def fnum(v):
    return f"{v:g}" if isinstance(v, float) else v


# 1) partiya istifadəsi + keyfiyyət yoxlaması (hər xana)
ky = 0
for d in DATES:
    for n in NOVBELER:
        for x in XETLER:
            b = usage[x][d]
            add(hadise_id=f"U-{d}-{x}-{n}", tarix=d.isoformat(), xett=x, novbe=n, menbe="istifade", obyekt=b, teyin="İstifadə olunan partiya")
    for n in NOVBELER:
        for x in XETLER:
            ky += 1
            b = usage[x][d]
            if x == "Qranulyasiya-2" and d in (TODAY, D("2026-10-18")):
                val = {TODAY: {"Gecə": 18.6, "Səhər": 11.2, "Axşam": 6.4}, D("2026-10-18"): {"Gecə": 14.8, "Səhər": 5.6, "Axşam": 3.4}}[d][n]
                te = SYMPTOM
            else:
                val, te = round(tn(1.3, 0.5, 0.3, 2.6), 1), rng.choice(QC_TYPES)
            add(hadise_id=f"KY-{ky:05d}", tarix=d.isoformat(), xett=x, novbe=n, menbe="keyfiyyet", obyekt=b, teyin=te, deyer=val, norma_max="3.0")

# 2) NH3 partiyalarının qəbulu (çatdırılma ilk istifadədən 1 gün əvvəl)
seen = []
for x in XETLER:
    for d in DATES:
        b = usage[x][d]
        if b not in seen:
            seen.append(b)
deliveries = []
for b in seen:
    d0 = SPECIAL_DELIVERY.get(b, first_use[b][0] - dt.timedelta(days=1))
    deliveries.append((d0, b))
deliveries.sort()
for d0, b in deliveries:
    s = d0.isoformat()
    sup = NH3_SUP[int(b[-3:]) % 2]
    biu, nem, gec, miq = round(tn(0.62, 0.07, 0.45, 0.80), 2), round(tn(0.34, 0.04, 0.24, 0.45), 2), int(tn(4, 3, 0, 10)), 2400
    st = "Qəbul edildi"
    if b == "NH3-388":
        biu, nem, gec, st = 1.18, 0.46, 5, "Qəbul edildi (biuret sonradan ölçüldü)"
    if b == "NH3-412":
        biu, nem, gec, st = 1.24, 0.78, 6, "Şərti qəbul: biuret və nəmlik normadan yuxarı, anbar ehtiyatı az; laboratoriya təsdiqi gözlənilmədən istifadəyə verilib"
    add(hadise_id=f"{b}/tesvir", tarix=s, menbe="xammal", obyekt=b, teyin=f"Maye ammonyak və karbamid əriməsi · {sup}", status=st)
    add(hadise_id=f"{b}/miqdar", tarix=s, menbe="xammal", obyekt=b, teyin="Miqdar, ton", deyer=miq)
    add(hadise_id=f"{b}/biuret", tarix=s, menbe="xammal", obyekt=b, teyin="Biuret miqdarı, %", deyer=biu, norma_max="0.90")
    add(hadise_id=f"{b}/nemlik", tarix=s, menbe="xammal", obyekt=b, teyin="Qranul nəmliyi, %", deyer=nem, norma_max="0.50")
    add(hadise_id=f"{b}/gecikme", tarix=s, menbe="xammal", obyekt=b, teyin="Gecikmə, saat", deyer=gec, norma_max="12")

# 3) Kisələmə xətti materialı (KS) — həftəlik, istifadə qeydi aparılmır
ks = 90
for i, d in enumerate(DATES):
    if d.weekday() == 1 and d != TODAY:                   # hər çərşənbə axşamı
        ks += 1
        s, gec = d.isoformat(), int(tn(5, 3, 0, 11))
        if d == D("2026-12-01"):
            ks, gec = 104, 22
        b = f"KS-{ks}"
        add(hadise_id=f"{b}/tesvir", tarix=s, menbe="qablasdirma", obyekt=b, teyin=f"Polipropilen kisə 50 kq · {KS_SUP}", status="Qəbul edildi")
        add(hadise_id=f"{b}/miqdar", tarix=s, menbe="qablasdirma", obyekt=b, teyin="Miqdar, ədəd", deyer=40000)
        add(hadise_id=f"{b}/gecikme", tarix=s, menbe="qablasdirma", obyekt=b, teyin="Gecikmə, saat", deyer=gec, norma_max="12")

# 4) Təmir jurnalı
tj = []
for (d, x, n), (ob, te, m) in stops.items():
    tj.append(dict(tarix=d.isoformat(), xett=x, novbe=n, obyekt=ob, teyin=te, deyer=m, status="Həll olundu", mesul=rng.choice(MECH), gorulen_is="Aradan qaldırıldı"))
for d in DATES:
    if d.weekday() == 6 and d < D("2026-11-30"):
        tj.append(dict(tarix=d.isoformat(), xett="", novbe="Səhər", obyekt="Sintez qovşağı", teyin="Planlı profilaktika və kalibrləmə", deyer=0,
                       status="Tamamlandı", mesul="Mexanik T. Quliyev", gorulen_is="Kalibrləmə, yağlama"))
tj.append(dict(tarix="2026-10-18", xett="Qranulyasiya-2", novbe="Gecə", obyekt="Qranulyasiya qülləsi",
               teyin="Qeyri-standart qranul kəskin artdı: partiya NH3-388 Biuret 1,18% (norma ≤0,90%); qranul yapışması və tozlanma",
               deyer=0, status="Həll olundu", mesul="Texnoloq E. Kərimov",
               gorulen_is="Vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı; NH3-388 ayrıldı, NH3-386 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi"))
k201 = values[(TODAY, "Qranulyasiya-2", "Səhər")]["dt"] - DT_NORM
tj.append(dict(tarix=TODAY.isoformat(), xett="Qranulyasiya-2", novbe="Səhər", obyekt="CO2 kompressoru K-201",
               teyin="Yüksək təzyiq pilləsində klapan çirklənməsi və vibrasiya siqnalı — xətt dayandı",
               deyer=k201, status="Açıq", mesul="Mexanik R. Əliyev", gorulen_is=""))
for d in sorted(DATES[::9])[:9]:                           # K-201-in keçmiş qısa qeydləri (bugünkündən qısa)
    if d < D("2026-11-30"):
        tj.append(dict(tarix=d.isoformat(), xett="Qranulyasiya-2", novbe=rng.choice(NOVBELER), obyekt="CO2 kompressoru K-201",
                       teyin="Planlı yoxlama: vibrasiya ölçümü", deyer=0, status="Tamamlandı", mesul="Mexanik R. Əliyev", gorulen_is="Vibrasiya normada"))
tj.sort(key=lambda r: (r["tarix"], r["xett"], r["novbe"]))
for i, r in enumerate(tj, 1):
    add(hadise_id=f"TJ-{i:04d}", menbe="temir", **r)

ORDER = {"istifade": 0, "keyfiyyet": 1, "xammal": 2, "qablasdirma": 3, "temir": 4}
had.sort(key=lambda h: (h["tarix"], ORDER[h["menbe"]], h["hadise_id"]))

with open(OUT / "olcmeler.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["tarix", "xett", "novbe", "gosterici", "deyer"])
    w.writerows([[*r[:4], fnum(r[4])] for r in olc])
with open(OUT / "hadiseler.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLS, lineterminator="\n")
    w.writeheader()
    w.writerows([{k: fnum(v) for k, v in h.items()} for h in had])

# ---------------- config.json ----------------
config = {
    "zavod": "Carbex Kimya Kompleksi (sintetik nümunə)",
    "sahe": "Kimya · Karbamid istehsalı",
    "yer": "sintetik nümunə",
    "xetler": XETLER,
    "xett_tesviri": {"Sintez-1": "karbamid sintezi", "Qranulyasiya-2": "qranulyasiya qülləsi"},
    "novbeler": NOVBELER,
    "esas_gosterici": "karbamid_ton", "plan_gosterici": "plan_ton", "plan_vaxt_gosterici": "plan_deq",
    "gostericiler": {
        "karbamid_ton": {"ad": "Karbamid istehsalı", "vahid": "ton", "yaxsi": "yuxari"},
        "dayanma_deq": {"ad": "Kompressor və xətt dayanması", "vahid": "dəq", "yaxsi": "asagi", "itki_tipi": "dayanma", "faiz_bazasi": "plan_deq"},
        "qeyri_standart_ton": {"ad": "Qeyri-standart qranul (brak)", "qisa": "qeyri-standart", "vahid": "ton", "yaxsi": "asagi",
                               "itki_tipi": "brak", "faiz_bazasi": "karbamid_ton+qeyri_standart_ton"},
    },
    "serait_gostericileri": {"hava_rutubeti": {"ad": "Xarici hava rütubəti", "vahid": "%", "tesir": "brak"}},
    "menbeler": {
        "temir": {"ad": "Təmir jurnalı", "rol": "sebeb", "itki_tipi": "dayanma", "vahid": "dəq",
                  "ad_sablon": "{obyekt} dayanması", "tapsiriq": "{obyekt}: {sebeb} – təmir və profilaktika", "muddet": "24 saat"},
        "xammal": {"ad": "Xammal qəbulu", "rol": "sebeb", "itki_tipi": "brak", "ad_sablon": "{obyekt} partiyası",
                   "tapsiriq": "{obyekt} partiyasını ayır, ehtiyat partiyaya keç ({ehtiyat} qalığı)",
                   "mesul": "Xammal anbarı", "muddet": "2 saat", "miqdar_teyin": "Miqdar, ton"},
        "qablasdirma": {"ad": "Qablaşdırma materialı qəbulu", "rol": "sebeb", "itki_tipi": "brak",
                        "ad_sablon": "Kisələmə xətti partiyası {obyekt}", "tapsiriq": "{obyekt}: qəbul gecikməsini təchizatçı ilə yoxla",
                        "mesul": "Təchizat şöbəsi", "muddet": "3 gün"},
        "keyfiyyet": {"ad": "Laboratoriya (elek testi)", "rol": "simptom", "vahid": "%"},
        "istifade": {"ad": "Partiya istifadəsi", "rol": "istifade"},
    },
    "tapsiriq_sablonlari": {
        "presedent": {"metn": "{is} ({tarix} həlli)", "muddet": "bu növbə"},
        "norma": {"metn": "Qəbulda normaya nəzarət: {pozuntular}; normadan kənar partiyanı şərti qəbul etmə, təchizatçıya iddia göndər",
                  "mesul": "Keyfiyyət laboratoriyası", "muddet": "3 gün"},
    },
    "hell_statusu": "Həll olundu",
    "novbe_amili_sablon": "{novbe} növbəsi amili",
    "xercler": {"marja": {"Sintez-1": 195, "Qranulyasiya-2": 185}, "brak_xerci": {"Sintez-1": 90, "Qranulyasiya-2": 95}, "saatliq_xerc": 2200},
    "biznes_ferziyyeleri": {"agentsiz_gun": 2.5, "agentle_saat": 1, "hadise_ilde": 6, "abune_xett_ay": 1500, "qurulum": 5000},
    "baza_pencere_gun": 28, "anomaliya_z": 3, "ferziyye_pencere_gun": 3, "serait_persentil": 5, "min_pay": 0.05,
    "en": {
        "Carbex Kimya Kompleksi (sintetik nümunə)": "Carbex Chemical Complex (synthetic sample)",
        "Kimya · Karbamid istehsalı": "Chemicals · Urea manufacturing",
        "Sintez-1": "Synthesis-1", "Qranulyasiya-2": "Granulation-2", "Gecə": "Night", "Səhər": "Morning", "Axşam": "Evening",
        "karbamid sintezi": "urea synthesis", "qranulyasiya qülləsi": "granulation tower",
        "Karbamid istehsalı": "Urea output", "Kompressor və xətt dayanması": "Compressor & line downtime",
        "Qeyri-standart qranul (brak)": "Off-spec granules (scrap)", "qeyri-standart": "off-spec", "ton": "t",
        "Xarici hava rütubəti": "Outdoor air humidity",
        "Təmir jurnalı": "Maintenance log", "Xammal qəbulu": "Raw material intake", "Qablaşdırma materialı qəbulu": "Packaging material intake",
        "Laboratoriya (elek testi)": "Laboratory (sieve test)", "Partiya istifadəsi": "Batch usage", "İstifadə olunan partiya": "Batch in use",
        " dayanması": " stoppage", " partiyası": " batch", "Kisələmə xətti partiyası ": "Bagging-line batch ", " növbəsi amili": " shift factor",
        "CO2 kompressoru K-201": "CO2 compressor K-201", "co2 kompressoru K-201": "CO2 compressor K-201",
        "Yüksək təzyiq pilləsində klapan çirklənməsi və vibrasiya siqnalı — xətt dayandı": "High-pressure stage valve fouling and vibration alarm — line stopped",
        "yüksək təzyiq pilləsində klapan çirklənməsi və vibrasiya siqnalı — xətt dayandı": "high-pressure stage valve fouling and vibration alarm — line stopped",
        " – təmir və profilaktika": " – repair and preventive maintenance",
        "Biuret miqdarı": "Biuret content", "Qranul nəmliyi": "Granule moisture", "Gecikmə": "Delay", "Miqdar": "Quantity",
        "Qranul yapışması və 2 mm-dən kiçik tozlanma (elek testi)": "Granule caking and fines below 2 mm (sieve test)",
        "qranul yapışması və 2 mm-dən kiçik tozlanma (elek testi)": "granule caking and fines below 2 mm (sieve test)",
        "Maye ammonyak və karbamid əriməsi": "Liquid ammonia and urea melt", "Polipropilen kisə 50 kq": "Polypropylene bag 50 kg",
        "AmmoChem MMC": "AmmoChem LLC", "NitroLine MMC": "NitroLine LLC", "PolySack MMC": "PolySack LLC",
        "Şərti qəbul: biuret və nəmlik normadan yuxarı, anbar ehtiyatı az; laboratoriya təsdiqi gözlənilmədən istifadəyə verilib":
            "Conditional acceptance: biuret and moisture above norm, low stock; released before laboratory approval",
        "şərti qəbul: biuret və nəmlik normadan yuxarı, anbar ehtiyatı az; laboratoriya təsdiqi gözlənilmədən istifadəyə verilib":
            "conditional acceptance: biuret and moisture above norm, low stock; released before laboratory approval",
        "Qəbul edildi (biuret sonradan ölçüldü)": "Accepted (biuret measured later)", "Qəbul edildi": "Accepted",
        "partiyasını ayır, ehtiyat partiyaya keç (": "batch: quarantine, switch to reserve batch (", " qalığı)": " remainder)",
        "Vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı": "Vacuum evaporator temperature lowered by 3°C, recirculation rate raised by 5%",
        "vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı": "vacuum evaporator temperature lowered by 3°C, recirculation rate raised by 5%",
        "vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı; NH3-388 ayrıldı, NH3-386 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi":
            "vacuum evaporator temperature lowered by 3°C, recirculation rate raised by 5%; NH3-388 quarantined, switched to reserve NH3-386; supplier claim filed",
        "Qeyri-standart qranul kəskin artdı": "Off-spec granules rose sharply",
        "partiya NH3-388 Biuret 1,18% (norma ≤0,90%); qranul yapışması və tozlanma": "batch NH3-388 biuret 1.18% (norm ≤0.90%); granule caking and fines",
        " həlli)": " fix)", "Qəbulda normaya nəzarət: ": "Incoming inspection: ",
        "; normadan kənar partiyanı şərti qəbul etmə, təchizatçıya iddia göndər": "; no conditional acceptance of out-of-norm batches, file a supplier claim",
        "Xammal anbarı": "Raw material store", "Keyfiyyət laboratoriyası": "Quality laboratory", "Təchizat şöbəsi": "Procurement",
        "Texnoloq E. Kərimov": "Technologist E. Karimov", "Mexanik R. Əliyev": "Mechanic R. Aliyev", "Mexanik T. Quliyev": "Mechanic T. Guliyev",
        "Elektrik S. Məmmədov": "Electrician S. Mammadov", "KİP mühəndisi L. Həsənova": "I&C engineer L. Hasanova",
        "Açıq": "Open", "açıq": "open", "həll olundu": "resolved", "24 saat": "24 h",
    },
    "data_haqqinda": [
        ["Paket", "Sintetik simulyasiya: real müəssisənin məxfi datası deyil. tools/make_carbex.py sabit seed ilə 90 günlük karbamid istehsalını modelləşdirir", "tools/make_carbex.py", ""],
        ["Karbamid spesifikasiyası", "Biuret ≤ 0,9%, nəmlik ≤ 0,5%, qranul ölçüsü 2–4 mm (≥ 90%)", "Açıq beynəlxalq karbamid standartları (gübrə dərəcəli karbamid)", ""],
        ["İstehsal profili", "≈ 1 800 t/gün (plan ≈ 1 850 t), 2 xətt × 3 növbə, xana başına ≈ 55 dəq dayanma, ≈ 1,2% qeyri-standart", "Simulyasiya parametrləri", ""],
        ["Xərclər", "Marja 195 / 185 AZN/t, qeyri-standart xərci 90 / 95 AZN/t, dayanma 2 200 AZN/saat — şərti parametrlər, Parametrlər panelindən dəyişdirilir", "config.json", ""],
    ],
    "data_haqqinda_en": [
        ["Package", "Synthetic simulation — not confidential data of a real company. tools/make_carbex.py models 90 days of urea production with a fixed seed", "tools/make_carbex.py", ""],
        ["Urea specification", "Biuret ≤ 0.9%, moisture ≤ 0.5%, granule size 2–4 mm (≥ 90%)", "Open international urea standards (fertilizer grade)", ""],
        ["Production profile", "≈ 1,800 t/day (plan ≈ 1,850 t), 2 lines × 3 shifts, ≈ 55 min downtime per cell, ≈ 1.2% off-spec", "Simulation parameters", ""],
        ["Costs", "Margin 195 / 185 AZN/t, off-spec cost 90 / 95 AZN/t, downtime 2,200 AZN/h — illustrative, editable in the Parameters panel", "config.json", ""],
    ],
}
(OUT / "config.json").write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Carbex: olcmeler.csv {len(olc)} sətir · hadiseler.csv {len(had)} sətir · seed {SEED} -> {OUT}")
