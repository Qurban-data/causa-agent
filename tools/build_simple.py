"""index.html (sadə analitik səhifə) -> CAUSA_Analitika.html: şrift, data, mühərrik, şəkillər içində, internetsiz."""
import base64
from pathlib import Path
R = Path(__file__).resolve().parent.parent
h = (R / "index.html").read_text(encoding="utf-8")
b64 = lambda p, m: f"data:{m};base64," + base64.b64encode((R / p).read_bytes()).decode()
h = h.replace('<link rel="stylesheet" href="assets/fonts.css">', "<style>" + (R / "assets/fonts.css").read_text(encoding="utf-8") + "</style>")
h = h.replace('<script src="data/data.js"></script>', "<script>" + (R / "data/data.js").read_text(encoding="utf-8").replace("</script", "<\\/script") + "</script>")
h = h.replace('<script src="engine.js"></script>', "<script>" + (R / "engine.js").read_text(encoding="utf-8") + "</script>")
h = h.replace('src="assets/plant.svg"', 'src="' + b64("assets/plant.svg", "image/svg+xml") + '"').replace('src="assets/qurban_face.jpg"', 'src="' + b64("assets/qurban_face.jpg", "image/jpeg") + '"')
h = h.replace('href="pitch/"', 'href="https://causa-agent.vercel.app/pitch/"').replace('href="pro/"', 'href="https://causa-agent.vercel.app/pro/"')
(R / "CAUSA_Analitika.html").write_text(h, encoding="utf-8"); print("CAUSA_Analitika.html", len(h) // 1024, "KB")
