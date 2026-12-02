"""Söz yoxlaması: layihədə köhnə coğrafi / test adlarının, KlinkerTech paketində isə qablaşdırma sahəsinə aid
sözlərin qalmadığını yoxlayır. Uğursuz olanda çıxış kodu 1-dir.

Normallaşdırma: NFC + casefold. Azərbaycan hərfləri üçün əlavə: "İ" -> "i", birləşdirici nöqtə (U+0307) silinir,
"ı" -> "i". Səbəb: "İ".lower() = "i̇" (iki simvol) olduğu üçün böyük hərflə yazılmış ad sadə müqayisədə gizlənə bilər.

Sözlər faylda base64 ilə saxlanılır ki, yoxlama skriptinin özü də tapıntı verməsin.
İşə salma: python tools/check_words.py [layihə_qovluğu]   (--json: maşın üçün çıxış)
"""
import base64
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else Path(__file__).resolve().parent.parent
AS_JSON = "--json" in sys.argv


def dec(s):
    return [w for w in base64.b64decode(s).decode("utf-8").split("|") if w]


# KlinkerTech paketində 0 olmalı olan sözlər (alt-sətir kimi axtarılır)
KLINKER_WORDS = dec("xZ/DvMWfyZl8ZXRpa2V0fHByZWZvcm18cWFwYXF8Z8O2eWJ1bGFxfGNleXJhbsOnw7ZsfHN1IHphdm9kdQ==")
# Bütün layihədə 0 olmalı olan köhnə coğrafi / test adları (söz sərhədi ilə axtarılır)
PROJECT_WORDS = dec("Z8O2eWJ1bGFxfGdveWJ1bGFxfGNleXJhbsOnw7ZsfGNleXJhbmNvbHxqZXlyYW5jaG9sfHjJmXrJmXJ8eGV6ZXJ8a2hhemFyfHFhcmFkYcSffHFhcmFkYWd8Z2FyYWRhZ2h8dW5pdmVyc2FsbMSxcSB0ZXN0aXx1bml2ZXJzYWxpdHkgdGVzdHx1bml2ZXJzYWxfdGVzdHxxdXNhcnxndXNhcnxhYsWfZXJvbnxhYnNoZXJvbnxnyZluY8mZfGdhbmphfGvDvHIgcGxhc3R8YmFrxLEgZXRpa2V0fGJha3UgbGFiZWx8YmFrxLF8YmFrdQ==")

TEXT_EXT = {".md", ".mdc", ".py", ".js", ".json", ".csv", ".html", ".txt", ".css"}
SKIP_DIRS = {".git", "__pycache__", "node_modules"}


def fold(s):
    s = unicodedata.normalize("NFC", s).replace("İ", "i").casefold().replace("̇", "")
    return s.replace("ı", "i")


def files(base):
    for p in sorted(base.rglob("*")):
        if p.is_file() and p.suffix.lower() in TEXT_EXT and not (set(p.relative_to(ROOT).parts) & SKIP_DIRS):
            if p.name == "PROGRESS.md":          # iş jurnalı arxivə düşmür
                continue
            yield p


def count(text, words, boundary):
    t, out = fold(text), {}
    for w in words:
        fw = re.escape(fold(w))
        pat = rf"(?<!\w){fw}(?!\w)" if boundary else fw
        n = len(re.findall(pat, t))
        if n:
            out[w] = n
    return out


report = {"klinkertech": {}, "layihe": {}}
kt = ROOT / "data" / "paketler" / "klinkertech"
if kt.exists():
    for p in files(kt):
        hits = count(p.read_text(encoding="utf-8", errors="ignore"), KLINKER_WORDS, boundary=False)
        if hits:
            report["klinkertech"][str(p.relative_to(ROOT))] = hits
for p in files(ROOT):
    hits = count(p.read_text(encoding="utf-8", errors="ignore"), PROJECT_WORDS, boundary=True)
    if hits:
        report["layihe"][str(p.relative_to(ROOT))] = hits

n_kt = sum(sum(v.values()) for v in report["klinkertech"].values())
n_pr = sum(sum(v.values()) for v in report["layihe"].values())
report["say"] = {"klinkertech": n_kt, "layihe": n_pr, "klinkertech_fayl": len(list(files(kt))) if kt.exists() else 0}
if AS_JSON:
    print(json.dumps(report, ensure_ascii=False))
else:
    print(f"KlinkerTech yad söz sayı: {n_kt}  ({', '.join(KLINKER_WORDS)})")
    for f, h in report["klinkertech"].items():
        print("  ", f, h)
    print(f"Layihə üzrə köhnə coğrafi/test adı sayı: {n_pr}  ({len(PROJECT_WORDS)} termin)")
    for f, h in report["layihe"].items():
        print("  ", f, h)
    print("SÖZ YOXLAMASI KEÇDİ" if not (n_kt or n_pr) else "SÖZ YOXLAMASI UĞURSUZ")
sys.exit(1 if (n_kt or n_pr) else 0)
