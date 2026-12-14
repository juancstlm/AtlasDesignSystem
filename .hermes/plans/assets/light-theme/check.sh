#!/bin/bash
# check.sh: build the board, then screenshot every page at 1400 and 690 and probe it at 670 (height, overflow, broken images).
set -e
SRC=~/workspace/AtlasDesignSystem-light-theme/.hermes/plans/assets/light-theme
OUT=~/.hermes/cache/scratch/lighttheme-board
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$OUT"
cd "$SRC" && /usr/bin/python3 build_board.py
STUB='<style>:root{--foreground:#ececec;--muted-foreground:#9a9a9a;--accent:#3b82f6;--border:#3a3a3a;--card:#1b1b1b}body{background:#141414;margin:0}</style>'
PROBE='<script>setTimeout(()=>{const w=document.querySelector(".w");const p=document.createElement("pre");p.textContent="H="+w.offsetHeight+" SW="+document.documentElement.scrollWidth+" BAD="+[...document.images].filter(i=>!i.naturalWidth).length+" OVER="+[...document.querySelectorAll(".b")].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent).join(" / ");document.body.appendChild(p)},300)</script>'
for f in 01-surfaces 02-disabled; do
  grep -q -- '--foreground:' $f.html && { echo "STUB IN $f"; exit 1; }
  grep -qE 'src="[^d]' $f.html && { echo "RELATIVE SRC IN $f"; exit 1; }
  printf '%s' "$(sed "s|<head>|<head>$STUB|" $f.html)" > "$OUT/host-$f.html"
  sed "s|</body>|$PROBE</body>|" "$OUT/host-$f.html" > "$OUT/probe-$f.html"
  for w in 1400 690; do "$C" --headless=new --hide-scrollbars --window-size=$w,3000 --screenshot="$OUT/$f-$w.png" "file://$OUT/host-$f.html" >/dev/null 2>&1; done
  printf '%s  ' $f; "$C" --headless=new --window-size=670,2000 --virtual-time-budget=1500 --dump-dom "file://$OUT/probe-$f.html" 2>/dev/null | grep -o 'H=[0-9][^<]*'
done
grep -c "<script" 01-surfaces.html 02-disabled.html || true
