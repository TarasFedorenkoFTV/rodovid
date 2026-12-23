#!/usr/bin/env python3
"""Зменшені копії сканів. Запуск із кореня сайту:  python tools/thumbs.py

Шукає у сторінках гілок картки документів  <a class="img" href="img/X"><img src="img/X">
і вставки  <figure><a href="img/X"><img src="img/X">,  робить img/thumb/X.jpg
і ставить її в src. Посилання href лишається на оригінал (він відкривається на весь екран).
Можна запускати скільки завгодно разів: уже оброблене не чіпає. Потрібен Pillow (pip install pillow).
"""
import os, re, sys
from PIL import Image

PAGES = ["chekany", "nesteruky", "fedorenky"]
CARD_W, FIG_W = 680, 1100   # ширина мініатюри в картці й у вставці посеред тексту

def make(folder, src, width):
    path = os.path.join(folder, *src.split("/"))
    if not os.path.exists(path):
        return None
    name = os.path.splitext(os.path.basename(src))[0] + ".jpg"
    out_rel = "img/thumb/" + name
    out = os.path.join(folder, "img", "thumb", name)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = Image.open(path).convert("RGB")
    w, h = im.size
    if w <= width and os.path.getsize(path) < 150_000:
        return None                      # і так маленька
    if w > width:
        im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    im.save(out, "JPEG", quality=78, optimize=True, progressive=True)
    return out_rel

def run():
    total = 0
    for folder in PAGES:
        page = os.path.join(folder, "index.html")
        html = open(page, "rb").read().decode("utf-8")
        def fix(m, width):
            nonlocal total
            href, src = m.group(2), m.group(3)
            if href != src or "/thumb/" in src or not src.startswith("img/"):
                return m.group(0)
            t = make(folder, src, width)
            if not t:
                return m.group(0)
            total += 1
            return m.group(1) + 'href="' + href + '"><img src="' + t + '"'
        html2 = re.sub(r'(<a class="img" )href="([^"]+)"><img src="([^"]+)"', lambda m: fix(m, CARD_W), html)
        html2 = re.sub(r'(<figure[^>]*><a )href="([^"]+)"><img src="([^"]+)"', lambda m: fix(m, FIG_W), html2)
        if html2 != html:
            open(page, "wb").write(html2.encode("utf-8"))
    print("зроблено мініатюр:", total)

if __name__ == "__main__":
    sys.exit(run())
