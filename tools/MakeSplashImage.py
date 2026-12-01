"""Builds the PyInstaller splash image of PhotoMigrator (480x280, brand gradient, logo, name, tagline, loading line).

Usage (macOS, for its Helvetica Neue font): python3 tools/MakeSplashImage.py assets/splash/splash_pyinstaller.png assets/logos/logo_18_1024x1024.png
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys

W, H = 480, 280
OUT = sys.argv[1]
LOGO = sys.argv[2]

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# Diagonal brand gradient (violet to pink), as the headers of the Web Interface.
start, end = (91, 33, 182), (219, 39, 119)
img = Image.new("RGB", (W, H))
px = img.load()
for y in range(H):
    for x in range(W):
        t = (x / W) * 0.65 + (y / H) * 0.35
        px[x, y] = lerp(start, end, t)

# A soft light glow behind the logo.
glow = Image.new("L", (W, H), 0)
ImageDraw.Draw(glow).ellipse((-40, -20, 260, 280), fill=70)
glow = glow.filter(ImageFilter.GaussianBlur(60))
img = Image.composite(Image.new("RGB", (W, H), (255, 255, 255)), img, glow)

logo = Image.open(LOGO).convert("RGBA").resize((112, 112), Image.LANCZOS)
# White rounded tile behind the logo so it stands out from the gradient.
tile = Image.new("RGBA", (124, 124), (0, 0, 0, 0))
ImageDraw.Draw(tile).rounded_rectangle((0, 0, 123, 123), radius=30, fill=(255, 255, 255, 60))
img.paste(tile, (34, 58), tile)
img.paste(logo, (40, 64), logo)

draw = ImageDraw.Draw(img)
bold = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 34, index=1)
regular = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 15, index=0)
small = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 13, index=0)
draw.text((178, 76), "PhotoMigrator", font=bold, fill=(255, 255, 255))
draw.text((180, 120), "Photo library migration", font=regular, fill=(243, 232, 255))
draw.text((180, 142), "Takeout · Google · Synology · Immich · NextCloud", font=ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 12, index=0), fill=(233, 213, 255))

# The loading line at the bottom, under a thin divider (no progress bar: the image does not move).
draw.line((40, 218, W - 40, 218), fill=(236, 200, 240), width=1)
draw.text((40, 232), "Loading…", font=small, fill=(255, 255, 255))
img.save(OUT, optimize=True)
print("saved", OUT)
