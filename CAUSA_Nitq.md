# CAUSA — pitch nitqi (~3 dəq)

1. [0:00] Salam. Mən Gurban Rajabov. Bu, CAUSA-dır — zavodda göstərici pisləşəndə səbəbi üç günə yox, üç dəqiqəyə tapan AI agentlər sistemi. Bu gün hər şeyi bir qablaşdırma zavodunun bir maşını üzərində göstərəcəyəm.

2. [0:15] Çağırışın problemi budur: göstərici pisləşəndə səbəbi gec anlayırıq. Nümunə zavodda bu səhər Xətt-2 plandan 25,4% geri qalıb — bir gündə 99 517 şüşə. Gecə növbəsində brak 30,5%, norma 1,2%. Səbəb təmir jurnalı, anbar və laboratoriya qeydlərində ayrı-ayrı axtarılır — adətən 3 gün. CAUSA çağırışın üç sualına cavab verir.

3. [0:35] Nümunə olaraq bir su qablaşdırma zavodu seçdim: iki xətt, Xətt-2 yarım litrlik PET şüşə buraxır — saatda 16 325 şüşə. 90 günlük, üç növbəli tarixçə var. Data sintetikdir, amma real zavodun profilinə uyğundur — rəqəmləri birazdan əsaslandıracağam.

4. [0:50] Rəhbər səhər bunu görür: zavodun OEE-si, hansı xətt kritikdir və nə qədəri bərpa oluna bilər. Xətt-2 qırmızıdır — bir kliklə maşına keçirik.

5. [1:00] Bu, fokus avadanlıqdır — PET üfürmə maşını. Dörd nöqtə: preform girişi — özlülük normadan aşağı, kondisiya 4 saat, iyirmi dörd əvəzinə; soba; üfürmə çarxında partlama testi 30,4 faiz; çıxışda brak 30,5%.

6. [1:15] Ən çox verilən sual: maşın bu datanı verə bilərmi? Bəli. Üfürmə maşınları Siemens S7 kimi PLC ilə idarə olunur; PLC sayğacları, vəziyyəti, alarmları və brakı saxlayır. İçki xətləri üçün Weihenstephan standartı var — OPC UA üzərindən. Kollektor bunları növbə sonu iki CSV-yə yazır. Kök səbəb isə hadisələrdədir: anbar qəbulu, laboratoriya, təmir jurnalı. OPC UA olmayan köhnə maşında HMI ixracı və ya QR kart kifayətdir.

7. [1:40] Texniki tərəf: dörd agent ardıcıl işləyir. Aşkarlayıcı statistik bazadan sapmanı tapır. Müstəntiq hadisələrdən fərziyyə qurur. Skeptik üç qayda ilə zəif fərziyyəni rədd edir — məsələn, gecə növbəsi və temperatur bəhanələrini keçmiş datayla yoxlayıb atır. Əməliyyat agenti hər səbəbin payını kontrfaktual hesablayır. Rəqəmləri dil modeli uydurmur — hər biri xam CSV sətrinə bağlıdır.

8. [2:05] Nəticə: itkinin 59,8%-i P05-088 preform partiyasıdır — 24,5% etiket maşınının dayanması. 15,6% izah olunmur və biz bunu gizlətmirik. Üç tapşırıq məsul şəxslə gəlir: partiyanı ayır, sobanı gecə üçün dörd faiz gücləndir, qəbulda normaya nəzarət et. Nəticə — gündə 87 362 şüşə geri qayıdır. Eyni maşında 20 oktyabrda eyni hal olub və eyni həll işləyib.

9. [2:25] Rəqəmlər təsadüfi deyil. Xətt-2-nin sürəti saatda 16 325 şüşədir — sənayedə 12 qəlibli maşın saatda 24 min verir, bizimki təxminən 8 qəlibli maşındır. Preform özlülüyü üçün 0,70–0,76 aralığı standartdır. Qışda soyuq preform problemi istehsalçıların öz patentlərində təsvir olunur. Brak norması isə zavodun öz 90 günlük medianıdır.

10. [2:40] Qiymətləndirmə dörd meyardır. İnnovativlik: Skeptik agent və izah olunmayan payın açıq göstərilməsi. Tətbiq: mövcud PLC, MES və Excel ilə işləyir, sensor tələb etmir. Texniki əsaslandırma: hər addım sübut sətrinə bağlıdır. Praktik dəyər: gündə 87 362 şüşə və günlər yerinə dəqiqələr.

11. [2:50] Satış modeli: eyni mühərrik qablaşdırma, kimya və sement zavodunda kod dəyişmədən işləyir — yalnız data və konfiqurasiya fərqlidir. Birinci həftə mövcud Excel ilə qoşuluruq, otuz günlük pilot bir maşında aparılır, sonra xətt başına abunə. Konnektorlar OPC UA, Weihenstephan və ERP-dir.

12. [2:58] Səhər soruşun — CAUSA dəqiqələr içində cavab verir. Pilot üçün bir qablaşdırma zavodu axtarıram. QR kodla canlı demonu indi telefonunuzda aça bilərsiniz. Təşəkkür edirəm.
