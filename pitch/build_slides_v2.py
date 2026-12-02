"""CAUSA_Pitch_Slides.html (V2) — 8 slaydlıq offline HTML deck (hər şey inline: şrift, loqolar, skrinşotlar, QR, mühərrik + data)."""
import base64
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJ = HERE.parent  # layihə kökü (engine.js, data/)
A = HERE / "assets"
b64 = lambda p, mime: f"data:{mime};base64," + base64.b64encode(Path(p).read_bytes()).decode()

fonts = (PROJ / "assets/fonts.css").read_text(encoding="utf-8")
geist = "\n".join(l for l in fonts.splitlines() if "font-family:'Geist'" in l)
LOGO = '<svg class="logo" viewBox="0 0 40 40" role="img" aria-label="CAUSA"><rect width="40" height="40" rx="11" fill="#141414"/><path d="M28 13.25A10.5 10.5 0 1 0 28 26.75" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="20" r="3.4" fill="#F97316"/></svg>'

# QR (LinkedIn) — modul matrisindən təmiz SVG
rows = (A / "qr_matrix.txt").read_text().split("\n")
n = len(rows)
rects = []
for y, r in enumerate(rows):
    x = 0
    while x < n:
        if r[x] == "1":
            x0 = x
            while x < n and r[x] == "1":
                x += 1
            rects.append(f'<rect x="{x0}" y="{y}" width="{x - x0}" height="1"/>')
        else:
            x += 1
QR = f'<svg class="qr" viewBox="0 0 {n} {n}" shape-rendering="crispEdges" role="img" aria-label="LinkedIn QR: linkedin.com/in/qurban-recebov"><rect width="{n}" height="{n}" fill="#fff"/><g fill="#141414">{"".join(rects)}</g></svg>'

photo = HERE / "assets/photo.jpg"
PHOTO = (f'<img class="avatar" src="{b64(photo, "image/jpeg")}" alt="Gurban Rajabov">' if photo.exists()
         else '<div class="avatar" role="img" aria-label="Gurban Rajabov">GR</div>')

script = json.loads((HERE / "script_v2.json").read_text(encoding="utf-8"))["slides"]
html = (HERE / "template_v2.html").read_text(encoding="utf-8")
V2 = A / "v2"
J = lambda n: b64(V2 / n, "image/jpeg")
IMGS = {k: {"l": J(f"{k}_light.jpg"), "d": J(f"{k}_dark.jpg")} for k in ["dash", "twin_now", "twin_sim", "legacy", "result"]}
IMGS.update({"ind_esas": J("dash_light.jpg"), "ind_carbex": J("dash_carbex.jpg"), "ind_klinkertech": J("dash_klinkertech.jpg")})
rep = {
    "{{FONTS}}": geist, "{{LOGO}}": LOGO, "{{QR}}": QR, "{{PHOTO}}": PHOTO,
    "{{LOGO_4SIM}}": b64(A / "logo_4sim.png", "image/png"), "{{LOGO_SUPVC}}": b64(A / "logo_supvc.png", "image/png"),
    "{{IMGS}}": json.dumps(IMGS),
    "{{SCRIPT}}": json.dumps(script, ensure_ascii=False),
    "{{DATA}}": (PROJ / "data/data.js").read_text(encoding="utf-8").replace("</script", "<\\/script"),
    "{{ENGINE}}": (PROJ / "engine.js").read_text(encoding="utf-8"),
}
for k, v in rep.items():
    assert k in html, k
    html = html.replace(k, v)
assert "{{" not in html
out = (PROJ / "CAUSA_Pitch_Slides.html") if (HERE.parent / "engine.js").exists() else HERE / "out" / "CAUSA_Pitch_Slides.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
bad = [p for p in [r'<script[^>]+src=', r'<link[^>]+href=', r'url\(\s*["\']?https?:', r'@import', r'\bfetch\s*\('] if re.search(p, html)]
print(out.name, len(html) // 1024, "KB · xarici resurs:", bad or "yoxdur")
