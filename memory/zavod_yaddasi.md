# Zavod yaddaşı

> Avtomatik yaradılıb: `node tools/make_memory.js` (mənbə: `Engine.run()` nəticəsi). Əl ilə redaktə etmə — data dəyişəndə yenidən yarat.
> Oxuma/yazma qaydaları: `.cursor/rules/memory.mdc`.

## Zavod üstünlükləri (bütün paketlər)
- Hesabat dili: Azərbaycan (EN keçidi UI-da). Pul vahidi: AZN. Tarix formatı: "2 dekabr 2026".
- Oxucu: zavod direktoru, 2 dəqiqə. Əvvəl itki (AZN), sonra kök səbəb, sonra tapşırıq.
- İzah olunmayan hissə həmişə açıq göstərilir; təxmin edilmir.
- Təchizatçıya iddia yalnız `tip = obyekt` olan və normadan kənar parametri təsdiqlənmiş partiya üçün hazırlanır.

## AquaLine Qablaşdırma Zavodu (nümunə) (`esas`)
- Sahə: İçki və qablaşdırma. Xətlər: Xətt-1, Xətt-2. Növbələr: Gecə, Səhər, Axşam.
- Son analiz (2026-12-02): istehsal −17,7%, itki 10 833 AZN; izah olunmur 15,6%.

### Təsdiqlənmiş keçmiş qəza həlli
- **2026-10-20** · Xətt-2 · Gecə · Üfürmə maşını
  - Hadisə: Partlama və sızma brakı kəskin artdı: Preform partiyası P05-046 IV 0,728 (norma ≥0,74); gecə zalı soyuq, soba profili kifayət etmədi
  - Görülən iş: Soba profili gecə üçün +4% güc; P05-046 ayrıldı, P05-042 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi
  - Məsul: Texnoloq N. Hüseynova · Status: Həll olundu (gün 47, 07:30)
  - Mənbə: hadiseler.csv · TJ-0025, sətir 746

### Bu günün təsdiqlənmiş səbəbləri
- P05-088 partiyası — pay 59,8% · mənbə: hadiseler.csv · P05-088/iv, sətir 1388 · hadiseler.csv · P05-088/kondisiya, sətir 1389
- Etiket maşını dayanması — pay 24,5% · mənbə: hadiseler.csv · TJ-0042, sətir 1420 · olcmeler.csv, sətir 2959

### Rədd edilmiş yanlış siqnallar (təkrar səbəb kimi göstərmə)
- **Q-089 partiyası** — Q-089 üçün anomaliyalı xanalarda istifadə qeydi yoxdur · hadiseler.csv · istifadə
- **Zal temperaturu (gecə)** — 29 noyabr gecə də zal temperaturu 10,9 °C idi, amma brak normal idi (1,3%) · olcmeler.csv, sətir 2845 · olcmeler.csv, sətir 2848
- **Gecə növbəsi amili** — Xətt-1 · Gecə eyni şəraitdə anomaliyasız işləyib (brak 1,2%) · olcmeler.csv, sətir 2941

## Carbex Kimya Kompleksi (sintetik nümunə) (`carbex`)
- Sahə: Kimya · Karbamid istehsalı. Xətlər: Sintez-1, Qranulyasiya-2. Növbələr: Gecə, Səhər, Axşam.
- Son analiz (2026-12-02): istehsal −16,2%, itki 73 814 AZN; izah olunmur 16,4%.

### Təsdiqlənmiş keçmiş qəza həlli
- **2026-10-18** · Qranulyasiya-2 · Gecə · Qranulyasiya qülləsi
  - Hadisə: Qeyri-standart qranul kəskin artdı: partiya NH3-388 Biuret 1,18% (norma ≤0,90%); qranul yapışması və tozlanma
  - Görülən iş: Vakuum buxarlandırıcı temperaturu -3°C endirildi, dövriyyə sürəti +5% artırıldı; NH3-388 ayrıldı, NH3-386 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi
  - Məsul: Texnoloq E. Kərimov · Status: Həll olundu
  - Mənbə: hadiseler.csv · TJ-0038, sətir 752

### Bu günün təsdiqlənmiş səbəbləri
- NH3-412 partiyası — pay 60,5% · mənbə: hadiseler.csv · NH3-412/biuret, sətir 1424 · hadiseler.csv · NH3-412/nemlik, sətir 1427
- CO2 kompressoru K-201 dayanması — pay 23,1% · mənbə: hadiseler.csv · TJ-0071, sətir 1456 · olcmeler.csv, sətir 2958

### Rədd edilmiş yanlış siqnallar (təkrar səbəb kimi göstərmə)
- **Kisələmə xətti partiyası KS-104** — KS-104 üçün anomaliyalı xanalarda istifadə qeydi yoxdur · hadiseler.csv · istifadə
- **Xarici hava rütubəti (gecə)** — 26 noyabr gecə də xarici hava rütubəti 89,0 % idi, amma qeyri-standart normal idi (1,3%) · olcmeler.csv, sətir 2751 · olcmeler.csv, sətir 2748
- **Gecə növbəsi amili** — Sintez-1 · Gecə eyni şəraitdə anomaliyasız işləyib (qeyri-standart 1,2%) · olcmeler.csv, sətir 2941

## KlinkerTech Sement Zavodu (nümunə) (`klinkertech`)
- Sahə: Tikinti materialları · Sement. Xətlər: Soba-1, Soba-2. Növbələr: I növbə, II növbə, III növbə.
- Son analiz (2026-12-02): istehsal −17,7%, itki 10 833 AZN; izah olunmur 15,6%.

### Təsdiqlənmiş keçmiş qəza həlli
- **2026-10-20** · Soba-2 · I növbə · Fırlanan soba
  - Hadisə: Klinker incəliyi (Blaine) normadan kənar, qeyri-standart kəskin artdı: Əhəngdaşı partiyası EH-046 CaCO3 74,8% (norma ≥76%); I növbədə soyuq hava, yanma rejimi kifayət etmədi
  - Görülən iş: Fırlanan soba yanma zonası temperaturu +15°C tənzimləndi; EH-046 ayrıldı, EH-042 ehtiyat partiyasına keçildi; təchizatçıya iddia göndərildi
  - Məsul: Texnoloq N. Hüseynova · Status: Həll olundu (gün 47, 07:30)
  - Mənbə: hadiseler.csv · TJ-0025, sətir 746

### Bu günün təsdiqlənmiş səbəbləri
- EH-088 xammal partiyası — pay 59,8% · mənbə: hadiseler.csv · EH-088/caco3, sətir 1388 · hadiseler.csv · EH-088/qurutma, sətir 1389
- Klinker soyuducu konveyeri durması — pay 24,5% · mənbə: hadiseler.csv · TJ-0042, sətir 1420 · olcmeler.csv, sətir 2959

### Rədd edilmiş yanlış siqnallar (təkrar səbəb kimi göstərmə)
- **GP-089 xammal partiyası** — GP-089 üçün anomaliyalı xanalarda istifadə qeydi yoxdur · hadiseler.csv · istifadə
- **Ortam temperaturu (I növbə)** — 29 noyabr I növbə də ortam temperaturu 10,9 °C idi, amma qeyri-standart normal idi (1,3%) · olcmeler.csv, sətir 2845 · olcmeler.csv, sətir 2848
- **I növbə amili** — Soba-1 · I növbə eyni şəraitdə anomaliyasız işləyib (qeyri-standart 1,2%) · olcmeler.csv, sətir 2941
