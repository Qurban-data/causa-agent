"""KlinkerTech Sement Zavodu (nümunə) paketini yaradır.

Mənbə: əsas paketin (data/) ədədi profili. Bütün xətt, növbə, göstərici, mənbə, avadanlıq, partiya və
keyfiyyət terminləri sement sahəsinin lüğəti ilə əvəz olunur; config.json sıfırdan yazılır.
Məqsəd: engine.js-də bir sətir də dəyişmədən başqa sahənin lüğəti ilə eyni riyaziyyatın işlədiyini göstərmək.

Ədədi qayda: yalnız "CaCO3 faizi" monoton xətti çevrilir (v' = 100·v + 2, norma da eyni çevrilir),
ona görə normadan kənar / norma daxili münasibətləri və mühərrikin nəticəsi dəyişmir.

İşə salma: python tools/make_klinkertech.py
"""
import csv
import json
import shutil
from pathlib import Path

D = Path(__file__).resolve().parent.parent / "data"
OUT = D / "paketler" / "klinkertech"
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir(parents=True)

XETT = {"Xətt-1": "Soba-1", "Xətt-2": "Soba-2"}
NOVBE = {"Gecə": "I növbə", "Səhər": "II növbə", "Axşam": "III növbə"}
GOST = {"istehsal": "klinker", "plan": "klinker_plan", "brak": "qeyri_standart", "dayanma_deq": "durma_deq",
        "plan_deq": "is_vaxti_deq", "zal_temp_c": "ortam_temp_c"}
MENBE = {"temir": "texniki_xidmet", "xammal": "xammal_qebulu", "keyfiyyet": "laboratoriya", "istifade": "serf"}
KOD = {"P05-": "EH-", "P15-": "EH-", "Q-": "GP-", "E-": "YN-"}          # əhəngdaşı, gips, yanacaq
SUFFIX = {"/iv": "/caco3", "/kondisiya": "/qurutma"}
AVADANLIQ = {
    "Etiket maşını": "Klinker soyuducu konveyeri",
    "Üfürmə maşını": "Fırlanan soba",
    "Doldurma bloku": "Xammal dəyirmanı",
    "Qapaqlama maşını": "Sement dəyirmanı",
    "Konveyer": "Əhəngdaşı lent konveyeri",
}
TEYIN = {
    "Vakuum barabanı sensoru xətası – xətt dayandı: Vakuum sensoru çirklənib":
        "Konveyer ötürücü temperatur sensoru xətası — xətt dayandı: Sensor tozlanıb",
    "Qısa dayanma: Soba lampası nasazlığı": "Qısa dayanma: Brülör alovunun qısa sönməsi",
    "Qısa dayanma: Klapan sızması": "Qısa dayanma: Hidravlik klapan sızması",
    "Qısa dayanma: Qapaq ötürücüsündə tıxanma": "Qısa dayanma: Separator ötürücüsündə tıxanma",
    "Qısa dayanma: Hava konveyerində şüşə yıxıldı": "Qısa dayanma: Lent konveyerində material tıxacı",
    "Qısa dayanma: Etiket rulonu qırıldı": "Qısa dayanma: Konveyer lenti sürüşdü",
    "Planlı CIP yuyulma və profilaktika": "Planlı profilaktika və təmizləmə",
    "Partlama və sızma brakı kəskin artdı: Preform partiyası P05-046 IV 0,728 (norma ≥0,74); gecə zalı soyuq, soba profili kifayət etmədi":
        "Klinker incəliyi (Blaine) normadan kənar, qeyri-standart kəskin artdı: Əhəngdaşı partiyası EH-046 CaCO3 74,8% (norma ≥76%); I növbədə soyuq hava, yanma rejimi kifayət etmədi",
    # xammal parametrləri
    "Özlülük (IV), dL/q": "Kalsium karbonat (CaCO3) faizi, %",
    "Kondisiya, saat": "Qurutma müddəti, saat",
    "Miqdar, ədəd": "Miqdar, kq",
    # keyfiyyət (laboratoriya) simptomları
    "Partlama testi / divar nazikliyi": "Klinker incəliyi (Blaine) normadan kənar",
    "Qapaq bərk deyil": "SO3 nisbəti sapması",
    "Etiket əyri": "Nəmlik artımı",
    "Deformasiya": "Bərkimə müddəti sapması",
    "Səviyyə aşağı": "Sıxılma möhkəmliyi sapması",
}
MATERIAL = {   # "<material> · <təchizatçı>" təsvir sətirləri
    "Preform 0,5 L (19 q) · PolyForm MMC": "Əhəngdaşı (xırda fraksiya) · DaşKarxana MMC",
    "Preform 0,5 L (19 q) · PakLine MMC": "Əhəngdaşı (xırda fraksiya) · KalsitPro MMC",
    "Preform 0,5 L (19 q) · PrimeForm MMC": "Əhəngdaşı (xırda fraksiya) · MineralRes MMC",
    "Preform 1,5 L (32 q) · PakLine MMC": "Əhəngdaşı (iri fraksiya) · KalsitPro MMC",
    "Qapaq 28 mm · CapTech MMC": "Gips · GipsTrade MMC",
    "Etiket rulonu · LabelPro MMC": "Bərk yanacaq (pet-koks) · YanacaqTrade MMC",
}
STATUS = {
    "Qəbul edildi (IV sonradan ölçüldü)": "Qəbul edildi (CaCO3 sonradan ölçüldü)",
    "Şərti qəbul: IV normadan aşağı, anbar ehtiyatı az; isidilməyən çadır-anbarda saxlanılıb":
        "Şərti qəbul: CaCO3 normadan aşağı, anbar ehtiyatı az; açıq meydançada nəm halda saxlanılıb",
}
GORULEN = {
    "Soba profili gecə üçün +4% güc; P05-046 ayrıldı, P05-042 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi":
        "Fırlanan soba yanma zonası temperaturu +15°C tənzimləndi; EH-046 ayrıldı, EH-042 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi",
    "Yuyulma, yağlama": "Təmizləmə, yağlama",
}


def kod(s):
    for a, b in KOD.items():
        if s.startswith(a):
            s = b + s[len(a):]
            break
    for a, b in SUFFIX.items():
        s = s.replace(a, b)
    return s


def caco3(v):            # IV (dL/q) -> CaCO3 (%): monoton xətti çevrilmə, norma da eyni çevrilir
    return "" if v == "" else f"{round(float(v) * 100 + 2, 1):g}"


def must(m, k):
    if k not in m:
        raise SystemExit(f"Xəritədə olmayan termin: {k!r}")
    return m[k]


def conv_olc():
    with open(D / "olcmeler.csv", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        r["xett"] = XETT.get(r["xett"], r["xett"]); r["novbe"] = NOVBE[r["novbe"]]; r["gosterici"] = GOST[r["gosterici"]]
    return rows


def conv_had():
    with open(D / "hadiseler.csv", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        m = r["menbe"]
        if r["xett"]:
            r["xett"] = XETT[r["xett"]]
        if r["novbe"]:
            r["novbe"] = NOVBE[r["novbe"]]
        if m == "istifade":
            r["hadise_id"] = f"U-{r['tarix']}-{r['xett']}-{r['novbe']}"
            r["teyin"] = "Sərf olunan partiya"
        else:
            r["hadise_id"] = kod(r["hadise_id"])
        if m == "temir":
            r["obyekt"] = must(AVADANLIQ, r["obyekt"]); r["teyin"] = must(TEYIN, r["teyin"])
            r["gorulen_is"] = GORULEN.get(r["gorulen_is"], r["gorulen_is"])
        else:
            r["obyekt"] = kod(r["obyekt"])
        if m == "xammal":
            if r["teyin"].startswith("Özlülük (IV)"):
                r["deyer"] = caco3(r["deyer"]); r["norma_min"] = caco3(r["norma_min"])
            r["teyin"] = MATERIAL[r["teyin"]] if " · " in r["teyin"] else TEYIN.get(r["teyin"], r["teyin"])
        if m == "keyfiyyet":
            r["teyin"] = must(TEYIN, r["teyin"])
        r["status"] = STATUS.get(r["status"], r["status"])
        r["menbe"] = MENBE[m]
    return rows


def write(name, rows):
    with open(OUT / name, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()), lineterminator="\n")
        w.writeheader(); w.writerows(rows)


write("olcmeler.csv", conv_olc())
write("hadiseler.csv", conv_had())

C = json.loads((D / "config.json").read_text(encoding="utf-8"))
config = {
    "zavod": "KlinkerTech Sement Zavodu (nümunə)",
    "sahe": "Tikinti materialları · Sement",
    "yer": "nümunə",
    "xetler": list(XETT.values()),
    "xett_tesviri": {"Soba-1": "fırlanan soba, quru üsul", "Soba-2": "fırlanan soba, quru üsul"},
    "novbeler": list(NOVBE.values()),
    "esas_gosterici": "klinker", "plan_gosterici": "klinker_plan", "plan_vaxt_gosterici": "is_vaxti_deq",
    "gostericiler": {
        "klinker": {"ad": "Klinker istehsalı", "vahid": "kq", "yaxsi": "yuxari"},
        "durma_deq": {"ad": "Soba və xətt durması", "vahid": "dəq", "yaxsi": "asagi", "itki_tipi": "dayanma", "faiz_bazasi": "is_vaxti_deq"},
        "qeyri_standart": {"ad": "Qeyri-standart klinker", "qisa": "qeyri-standart", "vahid": "kq", "yaxsi": "asagi",
                           "itki_tipi": "brak", "faiz_bazasi": "klinker+qeyri_standart"},
    },
    "serait_gostericileri": {"ortam_temp_c": {"ad": "Ortam temperaturu", "vahid": "°C", "tesir": "brak"}},
    "menbeler": {
        "texniki_xidmet": {"ad": "Texniki xidmət jurnalı", "rol": "sebeb", "itki_tipi": "dayanma", "vahid": "dəq",
                           "ad_sablon": "{obyekt} durması", "tapsiriq": "{obyekt}: {sebeb} – profilaktika", "muddet": "həftəlik"},
        "xammal_qebulu": {"ad": "Xammal qəbulu", "rol": "sebeb", "itki_tipi": "brak", "ad_sablon": "{obyekt} xammal partiyası",
                          "tapsiriq": "{obyekt} partiyasını ayır, ehtiyat partiyaya keç ({ehtiyat} qalığı)",
                          "mesul": "Xammal anbarı", "muddet": "2 saat", "miqdar_teyin": "Miqdar, kq"},
        "laboratoriya": {"ad": "Laboratoriya nəzarəti", "rol": "simptom", "vahid": "%"},
        "serf": {"ad": "Partiya sərfi", "rol": "istifade"},
    },
    "tapsiriq_sablonlari": {
        "presedent": {"metn": "{is} ({tarix} həlli)", "muddet": "bu növbə"},
        "norma": {"metn": "Qəbulda normaya nəzarət: {pozuntular}; normadan kənar partiyanı şərti qəbul etmə, təchizatçıya iddia göndər",
                  "mesul": "Laboratoriya", "muddet": "3 gün"},
    },
    "hell_statusu": "Həll olundu",
    "novbe_amili_sablon": "{novbe} amili",
    "xercler": {"marja": {"Soba-1": C["xercler"]["marja"]["Xətt-1"], "Soba-2": C["xercler"]["marja"]["Xətt-2"]},
                "brak_xerci": {"Soba-1": C["xercler"]["brak_xerci"]["Xətt-1"], "Soba-2": C["xercler"]["brak_xerci"]["Xətt-2"]},
                "saatliq_xerc": C["xercler"]["saatliq_xerc"]},
    "biznes_ferziyyeleri": dict(C["biznes_ferziyyeleri"]),
    **{k: C[k] for k in ["baza_pencere_gun", "anomaliya_z", "ferziyye_pencere_gun", "serait_persentil", "min_pay"]},
    "en": {
        "KlinkerTech Sement Zavodu (nümunə)": "KlinkerTech Cement Plant (sample)",
        "Tikinti materialları · Sement": "Building materials · Cement",
        "Soba-1": "Kiln 1", "Soba-2": "Kiln 2", "I növbə": "Shift I", "II növbə": "Shift II", "III növbə": "Shift III",
        "fırlanan soba, quru üsul": "rotary kiln, dry process",
        "Klinker istehsalı": "Clinker output", "Soba və xətt durması": "Kiln & line downtime",
        "Qeyri-standart klinker": "Off-spec clinker", "qeyri-standart": "off-spec", "kq": "kg",
        "Ortam temperaturu": "Ambient temperature",
        "Texniki xidmət jurnalı": "Maintenance log", "Xammal qəbulu": "Raw material intake",
        "Laboratoriya nəzarəti": "Laboratory control", "Partiya sərfi": "Batch consumption", "Sərf olunan partiya": "Batch consumed",
        " durması": " stoppage", " xammal partiyası": " raw-material batch", " amili": " factor",
        "Klinker soyuducu konveyeri": "Clinker cooler conveyor", "Fırlanan soba": "Rotary kiln", "Xammal dəyirmanı": "Raw mill",
        "Sement dəyirmanı": "Cement mill", "Əhəngdaşı lent konveyeri": "Limestone belt conveyor",
        "Konveyer ötürücü temperatur sensoru xətası — xətt dayandı": "Conveyor drive temperature sensor fault — line stopped",
        "sensor tozlanıb": "sensor clogged with dust", "Sensor tozlanıb": "Sensor clogged with dust",
        "Klinker incəliyi (Blaine) normadan kənar": "Clinker fineness (Blaine) out of spec",
        "klinker incəliyi (Blaine) normadan kənar": "clinker fineness (Blaine) out of spec",
        "SO3 nisbəti sapması": "SO3 ratio deviation", "Nəmlik artımı": "Moisture increase",
        "Bərkimə müddəti sapması": "Setting time deviation", "Sıxılma möhkəmliyi sapması": "Compressive strength deviation",
        "Kalsium karbonat (CaCO3) faizi": "Calcium carbonate (CaCO3) content", "Qurutma müddəti": "Drying time",
        "Gəliş temperaturu": "Arrival temperature", "Gecikmə": "Delay", "Miqdar": "Quantity",
        "Əhəngdaşı (xırda fraksiya)": "Limestone (fine fraction)", "Əhəngdaşı (iri fraksiya)": "Limestone (coarse fraction)",
        "Gips": "Gypsum", "Bərk yanacaq (pet-koks)": "Solid fuel (pet coke)",
        "DaşKarxana MMC": "DashKarkhana LLC", "KalsitPro MMC": "KalsitPro LLC", "MineralRes MMC": "MineralRes LLC",
        "GipsTrade MMC": "GipsTrade LLC", "YanacaqTrade MMC": "FuelTrade LLC",
        "Şərti qəbul: CaCO3 normadan aşağı, anbar ehtiyatı az; açıq meydançada nəm halda saxlanılıb":
            "Conditional acceptance: CaCO3 below norm, low stock; stored wet in an open yard",
        "Qəbul edildi (CaCO3 sonradan ölçüldü)": "Accepted (CaCO3 measured later)", "Qəbul edildi": "Accepted", "qəbul edildi": "accepted",
        "partiyasını ayır, ehtiyat partiyaya keç (": "batch: quarantine, switch to reserve batch (", " qalığı)": " remainder)",
        "Fırlanan soba yanma zonası temperaturu +15°C tənzimləndi": "Rotary kiln burning-zone temperature adjusted +15°C",
        "fırlanan soba yanma zonası temperaturu +15°C tənzimləndi": "rotary kiln burning-zone temperature adjusted +15°C",
        "fırlanan soba yanma zonası temperaturu +15°C tənzimləndi; EH-046 ayrıldı, EH-042 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi":
            "rotary kiln burning-zone temperature adjusted +15°C; EH-046 quarantined, switched to reserve EH-042; supplier claim filed",
        " həlli)": " fix)", "Qəbulda normaya nəzarət: ": "Incoming inspection: ",
        "; normadan kənar partiyanı şərti qəbul etmə, təchizatçıya iddia göndər": "; no conditional acceptance of out-of-norm batches, file a supplier claim",
        " – profilaktika": " – preventive maintenance", "Xammal anbarı": "Raw material store", "Laboratoriya": "Laboratory",
        "Texnoloq N. Hüseynova": "Technologist N. Huseynova", "Elektrik S. Məmmədov": "Electrician S. Mammadov",
        "Mexanik T. Quliyev": "Mechanic T. Guliyev", "Mexanik R. Əliyev": "Mechanic R. Aliyev",
        "həll olundu (gün 47, 07:30)": "resolved (day 47, 07:30)", "həll olundu": "resolved",
        "Klinker incəliyi (Blaine) normadan kənar, qeyri-standart kəskin artdı": "Clinker fineness (Blaine) out of spec, off-spec rose sharply",
        "Əhəngdaşı partiyası EH-046 CaCO3 74,8% (norma ≥76%); I növbədə soyuq hava, yanma rejimi kifayət etmədi":
            "limestone batch EH-046 CaCO3 74.8% (norm ≥76%); cold weather in shift I, burning regime insufficient",
        "əhəngdaşı partiyası EH-046 CaCO3 74,8% (norma ≥76%); I növbədə soyuq hava, yanma rejimi kifayət etmədi":
            "limestone batch EH-046 CaCO3 74.8% (norm ≥76%); cold weather in shift I, burning regime insufficient",
        "Sensor dəyişdirildi, xətt yenidən işə düşdü": "Sensor replaced, line restarted",
    },
    "data_haqqinda": [
        ["Paket", "Sintetik nümunə: real müəssisənin datası deyil. Ədədi profil AquaLine nümunəsindən götürülüb, bütün terminlər sement sahəsinə keçirilib — mühərrik kodu dəyişmədən başqa sahənin lüğəti ilə işləyir", "tools/make_klinkertech.py", ""],
        ["Əhəngdaşı keyfiyyəti", "CaCO3 ≥ 76% (klinker xammalı üçün tipik qəbul həddi)", "Açıq sənaye təcrübəsi", ""],
        ["Sement keyfiyyəti", "SO3 ≤ 3,5%; incəlik (Blaine) 3 000–4 000 sm²/q; bərkimə başlanğıcı ≥ 45 dəq", "EN 197-1 (açıq standart)", ""],
        ["Xərclər", "Marja və qeyri-standart xərci nümunə üçün şərti parametrlərdir; Parametrlər panelindən dəyişdirilir", "config.json", ""],
    ],
    "data_haqqinda_en": [
        ["Package", "Synthetic sample, not a real company's data. Numeric profile taken from the AquaLine sample, every term moved to the cement domain — the engine runs a different industry vocabulary without code changes", "tools/make_klinkertech.py", ""],
        ["Limestone quality", "CaCO3 ≥ 76% (typical acceptance limit for clinker raw meal)", "Open industry practice", ""],
        ["Cement quality", "SO3 ≤ 3.5%; fineness (Blaine) 3,000–4,000 cm²/g; initial setting ≥ 45 min", "EN 197-1 (open standard)", ""],
        ["Costs", "Margin and off-spec cost are illustrative parameters; editable in the Parameters panel", "config.json", ""],
    ],
}
(OUT / "config.json").write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Yazıldı:", OUT)
