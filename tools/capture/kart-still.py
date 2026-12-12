# Toy Kart Racer still, cropped from an in-game screenshot in the toy-racer repo (taken on the PC;
# Godot needs a GPU). Drops the red split-screen border and the player name label.
# Run from this folder: python3 kart-still.py ../../../toy-racer/docs/img/moment-wohnzimmer.png
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')  # 1280x720
y0, h = 10, 650
w = int(h * 1.6); x = (1280 - w) // 2 + 30
im.crop((x, y0, x + w, y0 + h)).resize((960, 600), Image.LANCZOS).save('out/kart.jpg', quality=84, optimize=True)
