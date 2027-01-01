"""Génère les images sources dans assets/ (pip install pillow)."""
from PIL import Image, ImageDraw
BG, Y = (20, 24, 31, 255), (255, 210, 0, 255)
def mark(bg):
    im = Image.new("RGBA", (1024, 1024), bg); d = ImageDraw.Draw(im)
    d.arc((270, 270, 754, 754), 150, 30, fill=Y, width=80)          # virage
    for i in range(6):                                              # vibreur
        d.rectangle((302 + i*70, 680, 372 + i*70, 736), fill="#e4322b" if i % 2 == 0 else "white")
    d.ellipse((472, 472, 552, 552), fill="white")                   # point de corde
    return im
mark(BG).save("assets/icon-only.png")
mark((0, 0, 0, 0)).save("assets/icon-foreground.png")
Image.new("RGBA", (1024, 1024), BG).save("assets/icon-background.png")
s = Image.new("RGBA", (2732, 2732), BG); m = mark(BG); s.paste(m, (854, 854))
s.save("assets/splash.png"); s.save("assets/splash-dark.png")
