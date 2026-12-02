import sys, asyncio
from playwright.async_api import async_playwright
F, ROOT = sys.argv[1], sys.argv[2]
R = []
def chk(c, m): R.append(("✅" if c else "❌") + " " + m)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1600, "height": 900}, accept_downloads=True)
        pg = await ctx.new_page(); errs = []; net = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("request", lambda r: net.append(r.url) if not r.url.startswith(("file:", "data:", "blob:")) else None)
        await pg.goto("file://" + F); await pg.wait_for_timeout(1200)
        opts = await pg.eval_on_selector_all("#pkSel option", "o => o.map(x => x.value)")
        chk(opts == ["esas", "carbex", "klinkertech"], f"3 zavod keçidi sırası {opts}")
        # parametrlər
        await pg.select_option("#pkSel", "carbex"); await pg.wait_for_timeout(300)
        c0 = await pg.inner_text("[data-b=cem]")
        await pg.click("#openDrawer"); await pg.fill("[data-p='saatliq_xerc']", "4400"); await pg.wait_for_timeout(200)
        c1 = await pg.inner_text("[data-b=cem]"); chk(c0 != c1, f"Parametrlər paneli: itki {c0} → {c1}")
        await pg.click("#paramReset"); await pg.wait_for_timeout(100); chk(await pg.inner_text("[data-b=cem]") == c0, "Parametrlər: standart dəyərlər bərpa")
        await pg.click("#closeDrawer")
        # ROI slider
        await pg.click("#nav button[data-s='3']"); await pg.wait_for_timeout(300)
        r0 = await pg.inner_text("[data-b=roi]")
        await pg.eval_on_selector("#s3 input[type=range][data-f=hadise_ilde]", "e => { e.value = 12; e.dispatchEvent(new Event('input')); }"); await pg.wait_for_timeout(100)
        r1 = await pg.inner_text("[data-b=roi]"); chk(r0 != r1, f"ROI slider: ROI {r0}x → {r1}x")
        # AZ/EN
        await pg.click("#langSel button[data-l=en]"); await pg.wait_for_timeout(300)
        en = await pg.inner_text("#nav"); chk("Business" in en, "EN keçidi"); 
        miss = await pg.evaluate("""() => [...document.querySelectorAll('[data-i18n]')].filter(e => !(e.dataset.i18n in UI_EN) && e.textContent.trim() && !/^(CAUSA|KPI|Dashboard|AZN)/.test(e.textContent)).map(e => e.dataset.i18n)""")
        chk(not miss, f"EN lüğətində çatışmayan açar: {miss}")
        await pg.click("#langSel button[data-l=az]"); await pg.wait_for_timeout(300); chk("Biznes" in await pg.inner_text("#nav"), "AZ keçidi")
        # Öz CSV-ni yüklə (carbex fayllarını yüklə)
        d = ROOT + "/data/paketler/carbex/"
        await pg.click("#openCsv"); await pg.set_input_files("#fOlc", d + "olcmeler.csv"); await pg.set_input_files("#fHad", d + "hadiseler.csv"); await pg.set_input_files("#fCfg", d + "config.json")
        await pg.click("#runCsv"); await pg.wait_for_timeout(600)
        sel = await pg.eval_on_selector("#pkSel", "e => e.value"); cu = await pg.inner_text("[data-b=cem]")
        chk(sel.startswith("upload_") and cu == c0, f"Öz CSV-ni yüklə: paket {sel}, itki {cu}")
        await pg.click("#nav button[data-s='2']"); await pg.wait_for_timeout(500)
        refs = await pg.query_selector_all("#s2 .ref"); await refs[0].click(); await pg.wait_for_timeout(200)
        chk("✓" in await pg.inner_text("#audCheck"), "Auditör yüklənmiş CSV-də: " + (await pg.inner_text("#audMeta"))[:60]); await pg.click("#closeAudit")
        await pg.click("#briefBtn"); await pg.wait_for_timeout(200)
        async with pg.expect_download() as dd: await pg.click("#briefMd")
        fn = (await dd.value).suggested_filename; chk(fn.startswith("CAUSA_Brief_upload_"), f"İcra Brief-i yüklənmiş data ilə: {fn}"); await pg.click("#closeBrief")
        await pg.click("#qbtns button[data-q=claim]"); chk("NH3-412" in await pg.inner_text("#ans"), "İddia aktı yüklənmiş data ilə")
        # obyektsiz data -> nəzakətli mesaj: config-də xammal mənbəyini rol=simptom etmək əvəzinə hadiseleri boş partiya ilə yüklə
        # sürət + Space + timeline
        await pg.select_option("#pkSel", "esas"); await pg.wait_for_timeout(300)
        await pg.click("#startBtn"); await pg.wait_for_timeout(1500); await pg.click("#speedSeg button[data-v='0.5']"); await pg.wait_for_timeout(1000)
        a = await pg.evaluate("TL.t"); await pg.wait_for_timeout(1000); bb = await pg.evaluate("TL.t"); chk(0.35 < bb - a < 0.65, f"0.5x: 1 s real = {bb-a:.2f} s zaman xətti")
        await pg.click("#speedSeg button[data-v='2']"); a = await pg.evaluate("TL.t"); await pg.wait_for_timeout(1000); bb = await pg.evaluate("TL.t"); chk(1.7 < bb - a < 2.3, f"2x: 1 s real = {bb-a:.2f} s")
        await pg.evaluate("document.activeElement.blur()"); await pg.keyboard.press("Space"); a = await pg.evaluate("TL.t"); await pg.wait_for_timeout(800); bb = await pg.evaluate("TL.t")
        chk(bb == a and await pg.evaluate("TL.paused"), "Space = pauza (zaman xətti dayandı)"); await pg.keyboard.press("Space")
        await pg.wait_for_timeout(13000); chk(await pg.evaluate("done1"), "Analiz 2x-də başa çatdı"); await pg.keyboard.press("Space"); await pg.wait_for_timeout(300)
        chk(await pg.evaluate("cur") == 2, "Space (analiz bitəndə) → Nəticə ekranı")
        # Təqdimat rejimi: 2x sürətdə 30 s zaman xətti = 15 s real -> Ekran 2-yə keçid
        await pg.click("#presBtn"); await pg.wait_for_timeout(300); chk(await pg.evaluate("cur") == 0, "Təqdimat: 0 s → Ekran 1")
        await pg.wait_for_timeout(15800); chk(await pg.evaluate("cur") == 1, "Təqdimat 2x: 30 s → Ekran 2 (sinxron)")
        await pg.keyboard.press("Space"); t1 = await pg.inner_text("#presT"); await pg.wait_for_timeout(1500); t2 = await pg.inner_text("#presT")
        chk(t1 == t2 and "❚❚" in t2, f"Təqdimat pauza: {t2}"); await pg.keyboard.press("Space")
        await pg.click("#presBtn"); chk(not await pg.evaluate("pres.on"), "Təqdimat dayandırıldı")
        # reset
        await pg.click("#resetBtn"); await pg.wait_for_timeout(300); chk(await pg.evaluate("cur") == 0, "Sıfırla")
        chk(not errs, f"konsol xətası: {errs[:3]}"); chk(not net, f"şəbəkə sorğusu: {net[:3]}")
        await b.close()
asyncio.run(main())
print("\n".join(R)); print("FAIL" if any(x.startswith("❌") for x in R) else "ALL PASS")
