# Zavod rəhbəri üçün yazı qaydası

## Hədəf oxucu
Zavod direktoru, istehsalat direktoru, baş mühəndis. Səhər 08:00, telefonda və ya çap olunmuş vərəqdə, **2 dəqiqə**.
Onu üç şey maraqlandırır: nə qədər pul itir, kim nəyi edir, nə vaxta qədər.

## Ton
- Qısa, soyuqqanlı mühəndis dili. Cümlə ≤ 20 söz.
- Əvvəl rəqəm, sonra izah: "−16,2% istehsal, 73 814 AZN itki" → sonra səbəb.
- Marketinq sözləri yoxdur: "inqilabi", "möhtəşəm", "süni intellekt hər şeyi həll etdi".
- KPI, OEE, ERP, MES, CSV, ROI tərcümə olunmur.
- Bilinməyəni gizlətmə: "16,4% izah olunmur — məlumat çatışmır" yaz.
- Hər rəqəmin yanında mənbə: `hadiseler.csv · TJ-0071, sətir 1456`.

## Quruluş (2 dəqiqəlik oxunuş)
1. **Xülasə** — 2 cümlə: itki (AZN) + əsas kök səbəb.
2. **Nə baş verdi?** — KPI sapması, ən riskli xətt × növbə.
3. **Mümkün səbəb nədir?** — Səbəb | Pay % | Sübut | Mənbə; İzah olunmur %; rədd edilənlər; keçmiş oxşar hal.
4. **Nəyi yoxlamaq lazımdır?** — Prioritet | Tapşırıq | Məsul | Müddət.

## Yaxşı cavab nümunəsi
> **Xülasə:** Bu gün 73 814 AZN itki. Əsas səbəb NH3-412 partiyasıdır (biuret 1,24%, norma ≤ 0,9%) — itkinin 60,5%-i.
>
> | Səbəb | Pay | Sübut | Mənbə |
> |---|---|---|---|
> | NH3-412 partiyası | 60,5% | Biuret 1,24%, nəmlik 0,78%; elek testi 18,6% | hadiseler.csv · NH3-412/biuret, sətir 1424 |
> | CO2 kompressoru K-201 | 23,1% | Qranulyasiya-2 · Səhər 140 dəq, norma 53 | hadiseler.csv · TJ-0071, sətir 1456 |
> | İzah olunmur | 16,4% | — | — |
>
> Rədd: hava rütubəti (26 noyabr 89% idi, brak normal 1,3%). Oxşar hal: 18 oktyabr, vakuum buxarlandırıcı −3°C.
> 1) NH3-412-ni ayır — Xammal anbarı, 2 saat.

Niyə yaxşıdır: rəqəmlər mühərrikdən, hər iddianın sətiri var, izah olunmayan açıq yazılıb, tapşırığın sahibi və müddəti var.

## Pis cavab nümunəsi
> Süni intellektimiz dərin analiz apardı və müəyyən etdi ki, problem çox güman ki, gecə növbəsi və rütubətli hava ilə bağlıdır.
> Təxminən 70–80 min manat itki ola bilər. Avadanlıqları yoxlamaq tövsiyə olunur.

Niyə pisdir: "çox güman", "təxminən" — rəqəm uydurulub; Skeptikin rədd etdiyi fərziyyə səbəb kimi verilib;
mənbə yoxdur; tapşırığın sahibi və müddəti yoxdur; marketinq dili.
