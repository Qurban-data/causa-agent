"""data/ qovluğunu data/data.js-ə yığır ki, index.html ikiqat kliklə (file://) açılanda da işləsin.

Paketlər:  data/                      -> əsas paket "esas" (olcmeler.csv, hadiseler.csv, config.json)
           data/paketler/<ad>/        -> əlavə paketlər (eyni 3 fayl), "Zavod / sənaye" seçicisində görünür
Sıra:      esas -> SIRA siyahısındakılar -> qalan paketlər əlifba sırası ilə
İşə salma: python tools/build_data.py
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
SIRA = ["carbex", "klinkertech"]


def pack(folder, pid):
    need = ["config.json", "olcmeler.csv", "hadiseler.csv"]
    if not all((folder / n).exists() for n in need):
        return None
    return {"id": pid,
            "config": json.loads((folder / "config.json").read_text(encoding="utf-8")),
            "olcmeler": (folder / "olcmeler.csv").read_text(encoding="utf-8"),
            "hadiseler": (folder / "hadiseler.csv").read_text(encoding="utf-8")}


subs = {p.name: p for p in (DATA / "paketler").glob("*/")} if (DATA / "paketler").exists() else {}
order = [n for n in SIRA if n in subs] + sorted(n for n in subs if n not in SIRA)
paketler = [p for p in [pack(DATA, "esas")] + [pack(subs[n], n) for n in order] if p]

js = "window.DATA = " + json.dumps({"paketler": paketler}, ensure_ascii=False) + ";\n"
(DATA / "data.js").write_text(js, encoding="utf-8")
print("data.js:", ", ".join(f"{p['id']} ({p['config'].get('zavod', '?')})" for p in paketler), f"· {len(js) // 1024} KB")
