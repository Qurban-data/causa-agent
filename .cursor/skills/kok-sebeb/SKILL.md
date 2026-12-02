---
name: kok-sebeb
description: Zavod KPI-ı pisləşəndə CAUSA mühərrikinin nəticəsindən zavod direktoru üçün 2 dəqiqəlik kök səbəb hesabatı hazırlamaq. Çağırış 05-in 3 sualına sübutlu cavab.
---

# Kök səbəb hesabatı

Çağırış 05-in 3 sualı (layihə sənədlərindən — UI Ekran 3 və layihə təlimatı):
1. **Nə baş verdi?**
2. **Mümkün səbəb nədir?**
3. **Nəyi yoxlamaq lazımdır?**

## Addımlar
1. Paketi seç (`data/` və ya `data/paketler/<ad>/`) və `node tools/verify.js <qovluq>` işlət — və ya UI-da "Səbəbi araşdır".
2. Nəticəni yalnız `Engine.run()` obyektindən götür: `R.X.dusme`, `R.ok[].pay`, `R.izahsiz`, `R.hyps.filter(h => !h.ok)`, `R.presedent`, `R.tasks`, `R.recompute().money.cem`.
3. `memory/zavod_yaddasi.md`-də eyni zavodun keçmiş halını və rədd edilmiş siqnallarını yoxla.
4. Aşağıdakı şablonu doldur. UI-da eyni şablon "İcra Brief-i" düyməsi ilə `.md` / çap kimi alınır.

## Hesabat şablonu
```markdown
# <Zavod> · CAUSA Kök Səbəb Hesabatı · <tarix>
**Xülasə:** <itki AZN> itki. Əsas səbəb: <R.ok[0].ad> (<pay %>).

## 1. Nə baş verdi?
- <əsas göstərici>: <düşüş %> (<fakt> / <gözlənən>), ən riskli xana: <xətt · növbə>
- <digər işarələnmiş göstəricilər və gizli anomaliyalar>

## 2. Mümkün səbəb nədir?
| Səbəb | Pay % | Sübut | Mənbə |
|---|---|---|---|
| ... | ... | ... | hadiseler.csv · ID, sətir N |
İzah olunmur: <R.izahsiz %>
Rədd edilənlər: <fərziyyə — səbəb>
Keçmiş oxşar hal: <tarix · görülən iş>

## 3. Nəyi yoxlamaq lazımdır?
| Prioritet | Tapşırıq | Məsul | Müddət |
|---|---|---|---|
```

## Checklist
- [ ] 3 sualın hər birinə cavab var.
- [ ] Hər rəqəm `Engine.run()` / `recompute()`-dan gəlir; heç biri yuvarlaqlaşdırılıb "gözəlləşdirilməyib".
- [ ] Təsdiqlənmiş səbəblərin payları + İzah olunmur = 100%.
- [ ] Hər səbəbin mənbə istinadı (fayl + sətir) var.
- [ ] Rədd edilən fərziyyələr səbəbi ilə göstərilib, səbəb kimi təqdim olunmayıb.
- [ ] Tapşırıqların məsulu və müddəti var.
- [ ] Mətn 2 dəqiqədə oxunur; marketinq sözü yoxdur.
