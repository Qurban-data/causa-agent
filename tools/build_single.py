"""index.html + assets/fonts.css + data/data.js + engine.js -> CAUSA_tek_fayl.html (100% internetsiz tək fayl).

- <link rel="stylesheet" href="assets/fonts.css"> -> faylın məzmunu <style> içində (şriftlər base64)
- <script src="data/data.js"> və <script src="engine.js"> -> məzmun <script> içində
- pro/motion.* (hərəkət qatı) və pro/mobile.* (telefon düzümü) -> faylın içinə
- /*LIVE ... /*/LIVE*/ bloku (server rejimində fetch) boş funksiya ilə əvəz olunur — tək faylda şəbəkə sorğusu yoxdur
Sonda xarici resurs yoxlaması aparılır; tapılsa çıxış kodu 1.
İşə salma: python tools/build_single.py   (əvvəl: python tools/build_data.py)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "CAUSA_tek_fayl.html"
html = (ROOT / "pro" / "index.html").read_text(encoding="utf-8").replace('href="../assets/', 'href="assets/').replace('src="../data/data.js"', 'src="data/data.js"').replace('src="../engine.js"', 'src="engine.js"')  # tam demo
read = lambda p: (ROOT / p).read_text(encoding="utf-8")


def sub_once(pattern, repl, text):
    new, n = re.subn(pattern, lambda m: repl, text, count=1)
    if n != 1:
        raise SystemExit(f"Nümunə tapılmadı: {pattern}")
    return new


html = sub_once(r'<link rel="stylesheet" href="assets/fonts\.css">', "<style>\n" + read("assets/fonts.css") + "\n</style>", html)
html = sub_once(r'<script src="data/data\.js"></script>', "<script>\n" + read("data/data.js").replace("</script", "<\\/script") + "</script>", html)
html = sub_once(r'<script src="engine\.js"></script>', "<script>\n" + read("engine.js") + "</script>", html)
html = sub_once(r'<link rel="stylesheet" href="motion\.css">', "<style>\n" + read("pro/motion.css") + "\n</style>", html)
html = sub_once(r'<script src="motion\.js" defer></script>', "<script>\n" + read("pro/motion.js") + "</script>", html)
html = sub_once(r'<link rel="stylesheet" href="mobile\.css">', "<style>\n" + read("pro/mobile.css") + "\n</style>", html)
html = sub_once(r'<script src="mobile\.js" defer></script>', "<script>\n" + read("pro/mobile.js") + "</script>", html)
html = sub_once(r"/\*LIVE[\s\S]*?/\*/LIVE\*/", "async function tryFetchLive() {}  /* tək fayl: şəbəkə sorğusu yoxdur */", html)
OUT.write_text(html, encoding="utf-8")

# ---- offline yoxlaması: xarici resurs yükləməsi olmamalıdır ----
BAD = [r'<script[^>]+src=', r'<link[^>]+href=', r'<img[^>]+src=["\']https?:', r'url\(\s*["\']?https?:', r'@import',
       r'\bfetch\s*\(', r'XMLHttpRequest', r'new\s+WebSocket', r'navigator\.sendBeacon', r'<iframe', r'fonts\.googleapis', r'cdn\.']
hits = {p: len(re.findall(p, html, flags=re.I)) for p in BAD}
hits = {k: v for k, v in hits.items() if v}
size = OUT.stat().st_size
print(f"{OUT.name}: {size // 1024} KB · xarici resurs: {'yoxdur' if not hits else hits}")
sys.exit(1 if hits else 0)
