#!/usr/bin/env python3
"""
SOL brand asset generator — single source of truth for logo geometry.

Outputs (into public/ and brand/):
  public/favicon.svg            SOL lockup on ink, rounded (browser tab)
  public/favicon.ico            16 / 32 / 48 (SOL only, heavier optical weight)
  public/apple-touch-icon.png   180x180 (full lockup)
  public/icon-192.png           192x192 (PWA, full lockup)
  public/icon-512.png           512x512 (PWA, full lockup)
  public/icon-maskable-512.png  512x512 (PWA maskable, safe-zone inset)
  public/og-image.png           1200x630 social card (OG / Twitter)
  public/site.webmanifest
  brand/sol-wordmark.svg        wordmark only (cream on transparent)
  brand/sol-wordmark-on-dark.svg
  brand/sol-logo.svg            wordmark + tagline lockup
  brand/sol-logo-on-dark.svg
  brand/sol-mark.svg            compact ring-O mark (secondary, small UI)

Logo geometry — thin + wide-spaced, matching the tagline:
  Josefin Sans weight 200 at font-size 100 (measured: S advance 56,
  L advance 60, cap-height 73). Gaps of 52 units between letters.
  viewBox wordmark 0 0 293 82: baseline y=76, cap top y=3,
  S x=0, ring-O r=36.5 centred (144.5, 39.5) stroke 3.0,
  L x=233, signature amber star-dot r=2.2 at (133.5, 25.5).
  Lockup viewBox 0 0 293 112 adds the tagline "SOLAR SYSTEM FOR KIDS"
  (JetBrains Mono 17.5, baseline 106) stretched with textLength=293 so
  it spans exactly the wordmark width, as in the reference logo.

Fonts are converted on the fly from the @fontsource woff2 files that
`npm ci` installs — run `npm ci` first, then:
  python3 scripts/generate-brand-assets.py
"""

import json
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
BRAND = os.path.join(ROOT, "brand")
TMP_FONTS = "/tmp/solf"

INK = (4, 6, 11)          # --ink  #04060b
INK_SOFT = (11, 19, 34)   # top of the landing gradient
CREAM = (243, 238, 228)   # --paper #f3eee4
AMBER = (255, 177, 92)    # --amber #ffb15c
EMBER = (255, 122, 61)
AZURE = (143, 199, 255)
TAGLINE_GREY = (154, 152, 142)

TAGLINE = "SOLAR SYSTEM FOR KIDS"
# Wordmark metrics at font-size 100, Josefin Sans weight 200.
WM = dict(baseline=76, s_x=0, o_cx=144.5, o_cy=39.5, o_r=36.5, l_x=233,
          dot=(133.5, 25.5, 2.2), stroke=3.0, width=293, tag_y=106, lockup_h=112)


def ensure_fonts():
    """Convert fontsource woff2 -> ttf in /tmp/solf (cached)."""
    from fontTools.ttLib import TTFont

    srcs = {
        "josefin-var": "node_modules/@fontsource-variable/josefin-sans/files/josefin-sans-latin-wght-normal.woff2",
        "manrope-var": "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
        "jbmono-var": "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
        "serif-italic": "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
    }
    os.makedirs(TMP_FONTS, exist_ok=True)
    for name, rel in srcs.items():
        out = os.path.join(TMP_FONTS, f"{name}.ttf")
        if os.path.exists(out):
            continue
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            sys.exit(f"Missing {rel} — run `npm ci` first.")
        f = TTFont(path)
        f.flavor = None
        f.save(out)


def font(name, size, weight=None):
    from PIL import ImageFont

    f = ImageFont.truetype(os.path.join(TMP_FONTS, f"{name}.ttf"), int(size))
    if weight is not None:
        f.set_variation_by_axes([weight])
    return f


# ------------------------------------------------------------------- helpers

def tracked_width(draw, text, fnt, tracking):
    w = 0.0
    for ch in text:
        w += draw.textlength(ch, font=fnt) + tracking
    return w - tracking


def draw_tracked(draw, xy, text, fnt, fill, tracking=0):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + tracking
    return x


def fit_tracking(draw, text, fnt, target_width):
    """Tracking value that makes `text` span exactly target_width."""
    base = tracked_width(draw, text, fnt, 0)
    if len(text) < 2:
        return 0
    return (target_width - base) / (len(text) - 1)


# --------------------------------------------------------------------- SVGs

def _wordmark_group(fg):
    g = WM
    return f"""<text x="{g['s_x']}" y="{g['baseline']}" font-family="'Josefin Sans','Josefin Sans Variable',sans-serif" font-size="100" font-weight="200" fill="{fg}">S</text>
  <circle cx="{g['o_cx']}" cy="{g['o_cy']}" r="{g['o_r']}" fill="none" stroke="{fg}" stroke-width="{g['stroke']}"/>
  <circle cx="{g['dot'][0]}" cy="{g['dot'][1]}" r="{g['dot'][2]}" fill="#ffb15c"/>
  <text x="{g['l_x']}" y="{g['baseline']}" font-family="'Josefin Sans','Josefin Sans Variable',sans-serif" font-size="100" font-weight="200" fill="{fg}">L</text>"""


def wordmark_svg(bg=None, fg="#f3eee4"):
    bg_rect = f'<rect width="{WM["width"]}" height="82" fill="{bg}"/>\n  ' if bg else ""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WM['width']} 82" role="img" aria-label="SOL">
  <title>SOL</title>
  {bg_rect}{_wordmark_group(fg)}
</svg>
"""


def logo_svg(bg=None, fg="#f3eee4"):
    """Full lockup: wordmark + tagline stretched to the wordmark width."""
    bg_rect = f'<rect width="{WM["width"]}" height="{WM["lockup_h"]}" fill="{bg}"/>\n  ' if bg else ""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WM['width']} {WM['lockup_h']}" role="img" aria-label="SOL — Solar System for Kids">
  <title>SOL — Solar System for Kids</title>
  {bg_rect}{_wordmark_group(fg)}
  <text x="0" y="{WM['tag_y']}" font-family="'JetBrains Mono',ui-monospace,monospace" font-size="17.5" fill="{fg}" fill-opacity="0.58" textLength="{WM['width']}" lengthAdjust="spacing">{TAGLINE}</text>
</svg>
"""


def favicon_svg():
    """Square tab icon: the full lockup centred on ink (scales crisply;
    the tagline resolves at larger sizes, SOL carries small ones)."""
    scale = 53 / WM["width"]
    tx = (64 - WM["width"] * scale) / 2
    ty = (64 - WM["lockup_h"] * scale) / 2
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="SOL">
  <title>SOL — Solar System for Kids</title>
  <rect width="64" height="64" rx="14" fill="#04060b"/>
  <g transform="translate({tx:.2f} {ty:.2f}) scale({scale:.5f})">
    {_wordmark_group("#f3eee4")}
    <text x="0" y="{WM['tag_y']}" font-family="'JetBrains Mono',ui-monospace,monospace" font-size="17.5" fill="#f3eee4" fill-opacity="0.58" textLength="{WM['width']}" lengthAdjust="spacing">{TAGLINE}</text>
  </g>
</svg>
"""


def mark_svg():
    """Secondary compact mark (ring-O + orbit), for tiny UI spots only."""
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="SOL">
  <title>SOL — mark</title>
  <ellipse cx="32" cy="32" rx="23" ry="8" fill="none" stroke="#f3eee4" stroke-opacity="0.45" stroke-width="1.8" transform="rotate(-24 32 32)"/>
  <circle cx="32" cy="32" r="11" fill="#04060b"/>
  <circle cx="32" cy="32" r="12" fill="none" stroke="#f3eee4" stroke-width="3"/>
  <circle cx="27.5" cy="27" r="1.35" fill="#f3eee4"/>
  <circle cx="53" cy="22.6" r="2.9" fill="#ffb15c"/>
</svg>
"""


# ------------------------------------------------------------- raster icons

def draw_lockup_icon(size, *, weight=200, rounded=True, inner_scale=1.0, tagline=True):
    """Render the SOL lockup (thin, wide-spaced) centred on ink.

    `weight` lets small raster favicons use a heavier optical cut so the
    hairline letters survive at 16-48px; large icons use true weight 200.
    """
    from PIL import Image, ImageDraw

    ss = 4
    S = size * ss
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=14 * (S / 64), fill=INK + (255,))
    else:
        d.rectangle([0, 0, S, S], fill=INK + (255,))

    # measure at 100px, then scale to fit 86% of the canvas width
    f100 = font("josefin-var", 100, weight)
    adv_s100 = f100.getlength("S")
    adv_l100 = f100.getlength("L")
    cap100 = f100.getbbox("O")[3] - f100.getbbox("O")[1]
    total100 = adv_s100 + adv_l100 + cap100 + 2 * 52
    scale = (S * 0.86 * inner_scale) / total100
    fpx = max(8, round(100 * scale))
    jf = font("josefin-var", fpx, weight)
    adv_s = jf.getlength("S")
    adv_l = jf.getlength("L")
    cap_h = jf.getbbox("O")[3] - jf.getbbox("O")[1]
    gap = cap_h * (52 / cap100)
    lockup_w = adv_s + adv_l + cap_h + 2 * gap

    tag_fpx = max(6, round(fpx * 0.175))
    tag_gap = fpx * 0.24 if tagline else 0
    tag_cap = tag_fpx * 0.72 if tagline else 0
    lockup_h = cap_h + tag_gap + tag_cap

    x0 = (S - lockup_w) / 2
    top = (S - lockup_h) / 2
    baseline = top + cap_h

    d.text((x0, baseline), "S", font=jf, fill=CREAM + (255,), anchor="ls")
    o_cx = x0 + adv_s + gap + cap_h / 2
    o_cy = baseline - cap_h / 2
    stroke_ratio = 0.055 if weight >= 300 else 0.041
    d.ellipse([o_cx - cap_h / 2, o_cy - cap_h / 2, o_cx + cap_h / 2, o_cy + cap_h / 2],
              outline=CREAM + (255,), width=max(1, round(cap_h * stroke_ratio)))
    dr = cap_h * 0.030
    dx, dy = o_cx - cap_h * 0.150, o_cy - cap_h * 0.192
    d.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=AMBER + (255,))
    d.text((o_cx + cap_h / 2 + gap, baseline), "L", font=jf, fill=CREAM + (255,), anchor="ls")

    if tagline:
        tf = font("jbmono-var", tag_fpx, 400)
        tracking = fit_tracking(d, TAGLINE, tf, lockup_w)
        draw_tracked(d, (x0, baseline + tag_gap), TAGLINE, tf, TAGLINE_GREY + (255,), tracking)

    return img.resize((size, size), Image.LANCZOS)


# ------------------------------------------------------------------ OG image

def glow(canvas, cx, cy, radius, color, alpha):
    from PIL import Image, ImageDraw, ImageFilter

    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
              fill=color + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(radius * 0.55))
    return Image.alpha_composite(canvas.convert("RGBA"), layer)


def make_og():
    from PIL import Image, ImageDraw, ImageFilter

    W, H = 1200, 630
    strip = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / H
        strip.putpixel((0, y), tuple(int(INK_SOFT[i] + (INK[i] - INK_SOFT[i]) * t) for i in range(3)))
    img = strip.resize((W, H)).convert("RGBA")

    img = glow(img, 1060, 40, 290, (255, 150, 70), 46)
    img = glow(img, 40, 580, 340, (54, 96, 210), 42)
    img = glow(img, 925, 300, 190, (255, 150, 70), 40)

    d = ImageDraw.Draw(img)
    rng = random.Random(42)
    for _ in range(170):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        in_copy = x < 720 and 95 < y < 605
        a = rng.randint(12, 55) if in_copy else rng.randint(35, 200)
        r = 1 if in_copy else rng.choice([1, 1, 1, 2, 2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(243, 238, 228, a))
    for _ in range(6):
        x, y, s = rng.uniform(720, W - 40), rng.uniform(30, H - 40), rng.randint(5, 8)
        d.line([x - s, y, x + s, y], fill=(243, 238, 228, 130), width=1)
        d.line([x, y - s, x, y + s], fill=(243, 238, 228, 130), width=1)

    # orbit system on the right
    cx, cy = 930, 300
    tile = Image.new("RGBA", (980, 980), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    tc = 490
    for rad, alpha in [(104, 150), (172, 110), (242, 78), (312, 52)]:
        td.ellipse([tc - rad, tc - rad * 0.40, tc + rad, tc + rad * 0.40],
                   outline=(243, 238, 228, alpha), width=2)
    tile = tile.rotate(18, resample=Image.BICUBIC, center=(tc, tc))
    img.alpha_composite(tile, (cx - 490, cy - 490))
    d = ImageDraw.Draw(img)

    d.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=(255, 190, 110, 255))
    d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=(255, 228, 190, 255))

    tilt = math.radians(-18)
    def on_ring(rad, deg):
        t = math.radians(deg)
        x, y = rad * math.cos(t), rad * 0.40 * math.sin(t)
        return (cx + x * math.cos(tilt) - y * math.sin(tilt),
                cy + x * math.sin(tilt) + y * math.cos(tilt))
    for rad, deg, pr, col in [(104, -140, 8, AZURE), (172, 22, 11, AMBER),
                              (242, 118, 6, CREAM), (312, -48, 6, EMBER)]:
        px, py = on_ring(rad, deg)
        g = Image.new("RGBA", img.size, (0, 0, 0, 0))
        gd = ImageDraw.Draw(g)
        gd.ellipse([px - pr * 2.4, py - pr * 2.4, px + pr * 2.4, py + pr * 2.4], fill=col + (70,))
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(8)))
        d = ImageDraw.Draw(img)
        d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=col + (255,))

    # ---- logo lockup (left): thin wide SOL + tagline spanning its width ----
    X = 84
    jf = font("josefin-var", 142, 200)
    baseline = 238
    ob = jf.getbbox("O")
    cap_h = ob[3] - ob[1]
    gap = cap_h * (52 / 73)
    adv_s = jf.getlength("S")
    o_cx = X + adv_s + gap + cap_h / 2
    o_cy = baseline - cap_h / 2
    d.text((X, baseline), "S", font=jf, fill=CREAM + (255,), anchor="ls")
    d.ellipse([o_cx - cap_h / 2, o_cy - cap_h / 2, o_cx + cap_h / 2, o_cy + cap_h / 2],
              outline=CREAM + (255,), width=max(3, round(cap_h * 0.041)))
    dr = cap_h * 0.030
    dx, dy = o_cx - cap_h * 0.150, o_cy - cap_h * 0.192
    d.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=AMBER + (255,))
    l_x = o_cx + cap_h / 2 + gap
    d.text((l_x, baseline), "L", font=jf, fill=CREAM + (255,), anchor="ls")
    wordmark_w = (l_x + jf.getlength("L")) - X

    tag_f = font("jbmono-var", 21, 400)
    tracking = fit_tracking(d, TAGLINE, tag_f, wordmark_w)
    draw_tracked(d, (X, baseline + 26), TAGLINE, tag_f, TAGLINE_GREY + (255,), tracking)

    # serif headline with warm gradient text
    serif = font("serif-italic", 66)
    headline = "Small steps. Giant leaps."
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.text((X, 340), headline, font=serif, fill=255)
    grad = Image.new("RGB", (W, H))
    gd = ImageDraw.Draw(grad)
    c1, c2 = (255, 246, 232), (255, 177, 92)
    for x in range(W):
        t = x / W
        gd.line([(x, 0), (x, H)], fill=tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    img.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(img)

    man = font("manrope-var", 26, 400)
    d.text((X, 448), "Fly past Saturn, stand on the Moon and follow", font=man, fill=(205, 202, 192, 255))
    d.text((X, 486), "real spacecraft — right from your browser.", font=man, fill=(205, 202, 192, 255))

    d.line([X, 548, W - X, 548], fill=(88, 94, 112, 255), width=1)
    mono_ft = font("jbmono-var", 16, 400)
    draw_tracked(d, (X, 570), "28 OBJECTS · 23 WALKABLE WORLDS · AGES 6+",
                 mono_ft, (158, 156, 148, 255), tracking=2)
    domain = "sol.justsimpleapps.online"
    dw = tracked_width(d, domain, mono_ft, 2)
    draw_tracked(d, (W - X - dw, 570), domain, mono_ft, AMBER + (255,), tracking=2)

    return img.convert("RGB")


def main():
    ensure_fonts()
    os.makedirs(PUBLIC, exist_ok=True)
    os.makedirs(BRAND, exist_ok=True)

    def write(path, text):
        with open(path, "w") as f:
            f.write(text)

    write(os.path.join(PUBLIC, "favicon.svg"), favicon_svg())
    write(os.path.join(BRAND, "sol-mark.svg"), mark_svg())
    write(os.path.join(BRAND, "sol-wordmark.svg"), wordmark_svg())
    write(os.path.join(BRAND, "sol-wordmark-on-dark.svg"), wordmark_svg(bg="#04060b"))
    write(os.path.join(BRAND, "sol-logo.svg"), logo_svg())
    write(os.path.join(BRAND, "sol-logo-on-dark.svg"), logo_svg(bg="#04060b"))

    # PWA / touch icons: full lockup at true thin weight
    draw_lockup_icon(512, weight=200, rounded=True, tagline=True).save(
        os.path.join(PUBLIC, "icon-512.png"))
    draw_lockup_icon(192, weight=200, rounded=True, tagline=True).save(
        os.path.join(PUBLIC, "icon-192.png"))
    draw_lockup_icon(512, weight=200, rounded=False, inner_scale=0.78, tagline=True).save(
        os.path.join(PUBLIC, "icon-maskable-512.png"))
    draw_lockup_icon(180, weight=200, rounded=False, tagline=True).save(
        os.path.join(PUBLIC, "apple-touch-icon.png"))

    # .ico: SOL only at a heavier optical weight so hairlines survive 16px
    draw_lockup_icon(512, weight=340, rounded=True, tagline=False).save(
        os.path.join(PUBLIC, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

    og = make_og()
    og.save(os.path.join(PUBLIC, "og-image.png"), optimize=True)

    manifest = {
        "name": "SOL — Solar System for Kids",
        "short_name": "SOL",
        "description": "An interactive 3D solar system for curious kids. Fly past Saturn, stand on the Moon, follow real spacecraft.",
        "id": "/",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#04060b",
        "theme_color": "#04060b",
        "icons": [
            {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }
    with open(os.path.join(PUBLIC, "site.webmanifest"), "w") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print("Brand assets written to public/ and brand/")


if __name__ == "__main__":
    main()
