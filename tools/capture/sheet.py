# Contact sheet: python3 sheet.py out/sheet.jpg <columns> <images...>
import sys
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, H = 480, 300
rows = (len(files) + cols - 1) // cols
s = Image.new("RGB", (W * cols, (H + 18) * rows), "white")
d = ImageDraw.Draw(s)
for i, f in enumerate(files):
    x, y = (i % cols) * W, (i // cols) * (H + 18)
    s.paste(Image.open(f).convert("RGB").resize((W, H)), (x, y + 18))
    d.text((x + 4, y + 3), f.split('/')[-1], fill="black")
s.save(out, quality=85)
