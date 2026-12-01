# Génère l'image d'aperçu de partage (Open Graph) : assets/og-image.png, 1200 x 630.
#   python tools/og-image.py
# Dessinée en 2x puis réduite, pour des bords nets. Polices : Segoe UI et Consolas (Windows).
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'og-image.png'
W, H, K = 1200, 630, 2                    # taille finale, facteur de suréchantillonnage
FONTS = Path('C:/Windows/Fonts')
def font(name, size): return ImageFont.truetype(str(FONTS / name), size * K)

BASE, ETHER, ZERO, CONSOLE, FLUX, LAUNCH = '#6172FF', '#101010', '#FFFDFA', '#3345D6', '#00E476', '#FF6A3D'
img = Image.new('RGB', (W * K, H * K), BASE)
d = ImageDraw.Draw(img, 'RGBA')
s = lambda *v: [x * K for x in v]

# grille de fond, plus marquée à droite (comme le héros du site)
for x in range(0, W, 56):
    a = int(10 + 22 * x / W); d.line(s(x, 0, x, H), fill=(16, 16, 16, a), width=2 * K)
for y in range(0, H, 56):
    d.line(s(0, y, W, y), fill=(16, 16, 16, 14), width=2 * K)

# étiquette encadrée
f_tag = font('consola.ttf', 19)
tag = 'PRÉSENTATION ANIMÉE · 93 DIAPOS'
tw = d.textlength(tag, font=f_tag)
d.rounded_rectangle([72 * K, 70 * K, 72 * K + tw + 28 * K, 108 * K], radius=6 * K, outline=ETHER, width=2 * K)
d.text((86 * K, 78 * K), tag, font=f_tag, fill=ETHER)

# titre, avec la seconde ligne surlignée en blanc
f_t = font('segoeuisb.ttf' if (FONTS / 'segoeuisb.ttf').exists() else 'segoeuib.ttf', 70)
d.text((70 * K, 132 * K), 'De Docker aux', font=f_t, fill=ETHER)
line2 = 'agents IA isolés.'
l2w = d.textlength(line2, font=f_t)
d.rounded_rectangle([62 * K, 226 * K, 62 * K + l2w + 18 * K, 312 * K], radius=12 * K, fill=ZERO)
d.text((70 * K, 222 * K), line2, font=f_t, fill=ETHER)

# description
f_p = font('segoeui.ttf', 27)
for i, l in enumerate(['Conteneurs, microVM, proxy et secrets : comprendre', 'comment Docker Sandboxes isole un agent IA.']):
    d.text((72 * K, (350 + i * 38) * K), l, font=f_p, fill=(16, 16, 16, 230))

# pastilles en relief
f_c = font('segoeuib.ttf', 21)
x = 72
for label, bg, fg, sh in [('10 chapitres', ZERO, ETHER, ETHER), ('30 schémas animés', ZERO, ETHER, ETHER), ('Dja, ton guide', ETHER, ZERO, '#000000')]:
    w = d.textlength(label, font=f_c) / K + 36
    d.rounded_rectangle(s(x, 476, x + w, 524), radius=12 * K, fill=sh)
    d.rounded_rectangle(s(x, 470, x + w, 518), radius=12 * K, fill=bg)
    d.text(((x + 18) * K, 480 * K), label, font=f_c, fill=fg)
    x += w + 14

# Dja : corps arrondi bleu, deux grands yeux blancs, ombre au sol
cx, cy = 935, 318
sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
ds.ellipse(s(cx - 150, cy + 150, cx + 150, cy + 184), fill=(16, 16, 16, 70))
img.paste(sh.filter(ImageFilter.GaussianBlur(10 * K)), (0, 0), sh.filter(ImageFilter.GaussianBlur(10 * K)))
d = ImageDraw.Draw(img, 'RGBA')
d.rounded_rectangle(s(cx - 165, cy - 128, cx + 165, cy + 140), radius=118 * K, fill=CONSOLE)
for ex in (cx - 58, cx + 58):
    d.ellipse(s(ex - 34, cy - 58, ex + 34, cy + 40), fill='#FFFFFF')

# petites étiquettes autour de Dja
f_m = font('consola.ttf', 21)
def chip(x, y, text, bg, fg, shadow):
    w = d.textlength(text, font=f_m) / K + 30
    d.rounded_rectangle(s(x, y + 5, x + w, y + 45), radius=10 * K, fill=shadow)
    d.rounded_rectangle(s(x, y, x + w, y + 40), radius=10 * K, fill=bg)
    d.text(((x + 15) * K, (y + 8) * K), text, font=f_m, fill=fg)
chip(790, 112, 'microVM', ZERO, ETHER, ETHER)
chip(930, 478, '$ sbx run claude', ETHER, FLUX, '#000000')
chip(960, 150, 'deny by default', LAUNCH, ETHER, '#D9502A')

img = img.resize((W, H), Image.LANCZOS)
OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, 'PNG', optimize=True)
print(f'{OUT.relative_to(ROOT)} : {W}x{H}, {OUT.stat().st_size // 1024} Ko')
# version JPEG : celle utilisée par les balises de partage (plus légère, acceptée partout, WhatsApp compris)
JPG = OUT.with_suffix('.jpg')
img.convert('RGB').save(JPG, 'JPEG', quality=88, optimize=True, progressive=True)
print(f'{JPG.relative_to(ROOT)} : {W}x{H}, {JPG.stat().st_size // 1024} Ko')
