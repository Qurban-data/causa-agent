#!/bin/bash
# PPTX V3 -> pitch/index.html (slayd şəkilləri + canlı video). İşə salma: bash pitch/v3/build_html.sh
set -e
ROOT=$(cd "$(dirname "$0")/../.." && pwd); S=${PPTX_TOOLS:?"PPTX_TOOLS qovluğunu göstərin (scripts/office/soffice.py olan yer)"}
TMP=$(mktemp -d); cp "$ROOT/CAUSA_Pitch_Deck_V3.pptx" $TMP/d.pptx
(cd $TMP && python3 "$S/scripts/office/soffice.py" --headless --convert-to pdf d.pptx >/dev/null 2>&1 && pdftoppm -png -r 144 d.pdf s 2>/dev/null)
OUT="$ROOT/pitch/slides"; rm -rf "$OUT"; mkdir -p "$OUT"
for f in $TMP/s-*.png; do n=$(basename $f .png | sed 's/s-0*//'); python3 -c "from PIL import Image;Image.open('$f').convert('RGB').save('$OUT/$n.jpg',quality=88)"; done
cp "$ROOT/CAUSA_demo.mp4" "$ROOT/pitch/demo.mp4"; python3 -c "from PIL import Image;Image.open('$ROOT/pitch/v3/media/poster.png').convert('RGB').save('$ROOT/pitch/poster.jpg',quality=85)"
python3 "$ROOT/pitch/v3/make_viewer.py" "$ROOT/pitch" $(ls $OUT | wc -l)
