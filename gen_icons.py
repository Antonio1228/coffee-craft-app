#!/usr/bin/env python3
"""
CoffeeCraft App Icon Generator  v2
Generates all 5 required icon files using Pillow + numpy.
Fixes: handle drawn as filled polygon (no segmentation),
       wider cup proportions, smoother steam.
"""

import math, os, sys

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
except ImportError:
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "Pillow", "numpy"], check=True)
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter

OUTPUT = r"c:\crypto\coffee-craft-app\assets"

# ── Palette ──────────────────────────────────────────────────────────
BG_CENTER   = (52,  28,  13)
BG_EDGE     = (11,   5,   2)
CUP_CREAM   = (255, 245, 238)
CUP_SHADE   = (200, 168, 135)
CARAMEL     = (192, 120,  48)
GOLD        = (232, 164,  90)
GOLD_LIGHT  = (248, 200, 130)
SAUCER_C    = (235, 200, 165)
SAUCER_D    = (208, 172, 132)
COFFEE_INT  = ( 16,   8,   3)
CREMA       = ( 88,  46,  18)


# ── Math helpers ──────────────────────────────────────────────────────
def cubic_bezier(p0, p1, p2, p3, n=80):
    pts = []
    for i in range(n):
        t = i / (n - 1);  u = 1 - t
        x = u**3*p0[0] + 3*u**2*t*p1[0] + 3*u*t**2*p2[0] + t**3*p3[0]
        y = u**3*p0[1] + 3*u**2*t*p1[1] + 3*u*t**2*p2[1] + t**3*p3[1]
        pts.append((int(round(x)), int(round(y))))
    return pts


def steam_path(cx, y0, h, amp, phase=0.0, n=50):
    """Single-S steam wisp (one smooth oscillation upward)."""
    pts = []
    for i in range(n):
        t  = i / (n - 1)
        # one full sine period gives a natural wisp
        x  = cx + amp * math.sin(phase + t * math.pi * 1.8)
        y  = y0 - t * h
        pts.append((int(round(x)), int(round(y))))
    return pts


def handle_poly(hx, hy1, hy2, reach, thickness, n=60):
    """
    Return polygon points for a D-shaped handle.
    hx           – x position where handle meets the cup (right side)
    hy1 / hy2    – y range of handle attachment
    reach        – how far right the handle extends
    thickness    – stroke thickness
    """
    off_o = reach                    # outer control-point offset
    off_i = max(reach - thickness, reach * 0.42)  # inner control-point offset

    outer = cubic_bezier(
        (hx, hy1), (hx + off_o, hy1), (hx + off_o, hy2), (hx, hy2), n)
    inner = cubic_bezier(
        (hx, hy2 - thickness // 2),
        (hx + off_i, hy2 - thickness // 2),
        (hx + off_i, hy1 + thickness // 2),
        (hx, hy1 + thickness // 2), n)

    return outer + list(reversed(inner))


def radial_bg(W: int, H: int, center=(0.5, 0.52)) -> Image.Image:
    yy, xx = np.mgrid[0:H, 0:W]
    cx, cy = W * center[0], H * center[1]
    dist   = np.sqrt((xx - cx)**2 + (yy - cy)**2)
    t      = np.clip(dist / (W * 0.73), 0, 1) ** 0.76
    c1     = np.array(BG_CENTER, dtype=np.float32)
    c2     = np.array(BG_EDGE,   dtype=np.float32)
    rgb    = (c1 + t[..., None] * (c2 - c1)).clip(0, 255).astype(np.uint8)
    a      = np.full((H, W, 1), 255, dtype=np.uint8)
    return Image.fromarray(np.concatenate([rgb, a], axis=2), 'RGBA')


# ── Core cup drawing ──────────────────────────────────────────────────
def draw_cup(d: ImageDraw.Draw, S: int, safe: float = 1.0, vshift: float = 0.0):
    """
    Draw the premium coffee-cup scene into an S×S RGBA draw context.
    safe   – fraction of canvas to fill (0.72 = Android safe zone)
    vshift – fractional vertical shift of the cup centre
    """
    CX = S // 2

    def p(f):  return int(S * f * safe)
    def py(f): return int(S * ((f + vshift) * safe + (1 - safe) / 2))

    # ── Geometry (tuned for a classic wide coffee mug) ────────
    top_y    = py(0.325)       # rim top
    bot_y    = py(0.685)       # base
    hw_top   = p(0.158)        # half-width at rim  → wide mug
    hw_bot   = p(0.122)        # half-width at base → slight taper
    cup_h    = bot_y - top_y
    rim_ry   = p(0.020)        # rim ellipse y-radius

    sau_y    = py(0.722)       # saucer centre y
    sau_rx   = p(0.226)        # saucer x-radius
    sau_ry   = p(0.022)        # saucer y-radius (flat plate look)

    h_thick  = p(0.052)        # handle thickness
    h_reach  = p(0.118)        # handle horizontal reach

    st_y0    = top_y - rim_ry - p(0.003)
    st_h     = p(0.160)
    st_amp   = p(0.024)
    st_w     = p(0.011)

    # ── Saucer shadow ─────────────────────────────────────────
    d.ellipse([CX - sau_rx - 14, sau_y + sau_ry,
               CX + sau_rx + 14, sau_y + sau_ry + p(0.034)],
              fill=(4, 2, 1, 50))

    # ── Saucer ───────────────────────────────────────────────
    d.ellipse([CX - sau_rx, sau_y - sau_ry,
               CX + sau_rx, sau_y + sau_ry],
              fill=SAUCER_C + (255,))
    # concave inner ring
    d.ellipse([CX - sau_rx + p(0.020), sau_y - sau_ry + p(0.005),
               CX + sau_rx - p(0.020), sau_y + sau_ry - p(0.005)],
              fill=SAUCER_D + (255,))
    # top-left glint
    d.ellipse([CX - sau_rx + p(0.028), sau_y - sau_ry + p(0.003),
               CX - p(0.010),          sau_y - p(0.003)],
              fill=(255, 248, 235, 65))

    # ── Cup body ─────────────────────────────────────────────
    body = [(CX - hw_top, top_y), (CX + hw_top, top_y),
            (CX + hw_bot, bot_y), (CX - hw_bot, bot_y)]
    d.polygon(body, fill=CUP_CREAM + (255,))

    # left shadow strip
    sw = p(0.030)
    d.polygon([(CX - hw_top,      top_y), (CX - hw_top + sw, top_y),
               (CX - hw_bot + sw, bot_y), (CX - hw_bot,      bot_y)],
              fill=(100, 65, 35, 40))

    # right highlight strip
    hw = p(0.022)
    d.polygon([(CX + hw_top - hw, top_y), (CX + hw_top, top_y),
               (CX + hw_bot,      bot_y), (CX + hw_bot - hw, bot_y)],
              fill=(255, 255, 255, 50))

    # ── Handle (filled D-polygon, no jagged lines) ────────────
    hx  = CX + hw_top + p(0.002)   # attach slightly outside cup edge
    hy1 = top_y + int(cup_h * 0.20)
    hy2 = top_y + int(cup_h * 0.74)

    # caramel outer ring
    poly_o = handle_poly(hx, hy1, hy2, h_reach, h_thick)
    d.polygon(poly_o, fill=CARAMEL + (255,))

    # gold inner sheen (smaller D inside)
    inner_thick = h_thick // 4
    poly_i = handle_poly(hx + p(0.005), hy1 + h_thick // 3,
                         hy2 - h_thick // 3,
                         h_reach - h_thick + inner_thick, inner_thick)
    d.polygon(poly_i, fill=GOLD_LIGHT + (90,))

    # ── Coffee interior surface ───────────────────────────────
    cof_rx = hw_top - p(0.006)
    cof_cy = top_y + p(0.005)
    d.ellipse([CX - cof_rx, cof_cy - rim_ry,
               CX + cof_rx, cof_cy + rim_ry],
              fill=COFFEE_INT + (255,))
    # crema highlight
    d.ellipse([CX - cof_rx // 3, cof_cy - rim_ry // 2,
               CX + cof_rx // 5, cof_cy + rim_ry // 2],
              fill=CREMA + (70,))

    # ── Rim ──────────────────────────────────────────────────
    bb = [CX - hw_top - 3, top_y - rim_ry - 3,
          CX + hw_top + 3, top_y + rim_ry + 3]
    d.arc(bb, start=0,   end=180, fill=CUP_SHADE + (255,), width=p(0.005))
    d.arc(bb, start=180, end=360, fill=(255, 252, 246, 185), width=p(0.004))

    # ── Steam ─────────────────────────────────────────────────
    # Three wisps: left / centre / right with alternating S-curves
    for sx, phase in [(CX - p(0.076), 0.0),
                      (CX,            math.pi),
                      (CX + p(0.076), 0.0)]:
        pts = steam_path(sx, st_y0, st_h, st_amp, phase=phase)
        d.line(pts, fill=GOLD + (145,), width=st_w)
        ex, ey = pts[-1]
        r = st_w // 2 + 1
        d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=GOLD + (110,))


# ── Supersample helper ────────────────────────────────────────────────
def _ss(size: int, fn, scale: int = 2) -> Image.Image:
    S   = size * scale
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out = fn(img, S)
    return (out if out is not None else img).resize((size, size), Image.LANCZOS)


def _add_glow(img, cx_f=0.5, cy_f=0.535, r_f=0.27, alpha=40):
    W, H = img.size
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    cx, cy, r = int(W*cx_f), int(H*cy_f), int(W*r_f)
    gd.ellipse([cx-r, cy-r, cx+r, cy+r], fill=CARAMEL+(alpha,))
    g = g.filter(ImageFilter.GaussianBlur(int(W * 0.07)))
    return Image.alpha_composite(img, g)


# ── Public generators ─────────────────────────────────────────────────
def make_main(size=1024) -> Image.Image:
    def fn(img, S):
        bg = radial_bg(S, S, center=(0.5, 0.535))
        img.paste(bg, (0, 0))
        g  = _add_glow(img, r_f=0.28, alpha=40)
        d  = ImageDraw.Draw(g, 'RGBA')
        draw_cup(d, S, safe=1.0, vshift=0.025)
        return g
    return _ss(size, fn)


def make_android_fg(size=1024) -> Image.Image:
    """Transparent BG; content stays within Android's 72 % safe zone."""
    def fn(img, S):
        d = ImageDraw.Draw(img, 'RGBA')
        draw_cup(d, S, safe=0.72, vshift=0.025)
    return _ss(size, fn)


def make_monochrome(size=1024) -> Image.Image:
    """White silhouette on transparent – Android monochrome icon."""
    W  = (255, 255, 255, 255)
    WD = (255, 255, 255, 190)

    def fn(img, S):
        d   = ImageDraw.Draw(img, 'RGBA')
        CX  = S // 2
        safe, vs = 0.72, 0.025

        def p(f):  return int(S * f * safe)
        def py(f): return int(S * ((f + vs) * safe + (1 - safe) / 2))

        top_y = py(0.325);  bot_y  = py(0.685)
        hw_top= p(0.158);   hw_bot = p(0.122)
        cup_h = bot_y - top_y
        rim_ry= p(0.020)
        sau_y = py(0.722);  sau_rx = p(0.226);  sau_ry= p(0.022)
        h_thick= p(0.052);  h_reach= p(0.118)
        st_y0 = top_y - rim_ry - p(0.003)
        st_h  = p(0.160);   st_amp = p(0.024);  st_w  = p(0.011)

        d.ellipse([CX-sau_rx, sau_y-sau_ry, CX+sau_rx, sau_y+sau_ry], fill=W)
        d.polygon([(CX-hw_top, top_y),(CX+hw_top, top_y),
                   (CX+hw_bot, bot_y),(CX-hw_bot, bot_y)], fill=W)

        hx  = CX + hw_top + p(0.002)
        hy1 = top_y + int(cup_h * 0.20)
        hy2 = top_y + int(cup_h * 0.74)
        d.polygon(handle_poly(hx, hy1, hy2, h_reach, h_thick), fill=W)

        d.ellipse([CX-(hw_top-p(0.006)), top_y+p(0.005)-rim_ry,
                   CX+(hw_top-p(0.006)), top_y+p(0.005)+rim_ry],
                  fill=(200, 200, 200, 255))

        for sx, ph in [(CX-p(0.076), 0.0),(CX, math.pi),(CX+p(0.076), 0.0)]:
            d.line(steam_path(sx, st_y0, st_h, st_amp, phase=ph), fill=WD, width=st_w)

    return _ss(size, fn)


def make_favicon(size=48) -> Image.Image:
    return make_main(256).resize((size, size), Image.LANCZOS)


def make_splash(size=1000) -> Image.Image:
    def fn(img, S):
        bg = radial_bg(S, S, center=(0.5, 0.525))
        img.paste(bg, (0, 0))
        g  = _add_glow(img, r_f=0.26, alpha=36)
        d  = ImageDraw.Draw(g, 'RGBA')
        draw_cup(d, S, safe=0.85, vshift=0.025)
        return g
    return _ss(size, fn)


# ── Entry point ───────────────────────────────────────────────────────
if __name__ == "__main__":
    tasks = [
        ("icon.png",                    lambda: make_main(1024)),
        ("android-icon-foreground.png", lambda: make_android_fg(1024)),
        ("android-icon-monochrome.png", lambda: make_monochrome(1024)),
        ("favicon.png",                 lambda: make_favicon(48)),
        ("splash-icon.png",             lambda: make_splash(1000)),
    ]
    for fname, gen in tasks:
        print(f"  {fname} ...", end=" ", flush=True)
        img  = gen()
        path = os.path.join(OUTPUT, fname)
        img.save(path, "PNG", optimize=True)
        print(f"✓  {img.size[0]}×{img.size[1]}")
    print("\nDone!")
