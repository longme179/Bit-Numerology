#!/usr/bin/env python3
"""Deterministic 16-bit Stardew Valley-inspired Pixel-Art Scenic Background & Brand Generator.

Generates strictly crisp 1x native 320x180 pixel-art landscapes (zero mixels,
4x4 Bayer ordered dithering, layered mountains, pine silhouettes, rustic cottages,
stone observatory, crescent moon, constellations, fireflies) for Bit-Numerology's
3 themes (`day`, `dusk`, `night`), plus perfected 8-bit Magic 8-Ball logo,
GitHub Octocat pixel icon, and README showcase banner.
"""

from __future__ import annotations

import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

PROJ = Path("/home/kimhoanglong/agent-collab/bit-numerology")
PUB = PROJ / "public"
DOCS_IMG = PROJ / "docs/images"
PUB.mkdir(parents=True, exist_ok=True)
DOCS_IMG.mkdir(parents=True, exist_ok=True)

W, H = 320, 180

# Classic 4x4 Bayer ordered dithering matrix (values 0..15)
BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]


def hx(code: str, a: int = 255) -> tuple[int, int, int, int]:
    c = code.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)


def put(px, x: int, y: int, col: tuple[int, int, int, int]) -> None:
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = col


def draw_dither_sky(px, stops: list[tuple[int, tuple[int, int, int, int]]]) -> None:
    """Vertical multi-stop 16-bit sky using 4x4 Bayer ordered dithering."""
    for y in range(H):
        # Find surrounding stops
        c0 = stops[0][1]
        c1 = stops[-1][1]
        t = 0.0
        for i in range(len(stops) - 1):
            y0, col0 = stops[i]
            y1, col1 = stops[i + 1]
            if y0 <= y <= y1:
                c0, c1 = col0, col1
                t = (y - y0) / max(1, (y1 - y0))
                break
        else:
            if y > stops[-1][0]:
                c0 = c1 = stops[-1][1]
                t = 0.0
        for x in range(W):
            thresh = (BAYER4[y & 3][x & 3] + 0.5) / 16.0
            px[x, y] = c1 if t > thresh else c0


def draw_pixel_cloud(px, cx: int, cy: int, scale_x: int, scale_y: int, c_hi, c_mid, c_shd) -> None:
    """Puffy layered Stardew-style pixel cloud with top highlight & soft underside."""
    blobs = [
        (0, 0, scale_x, scale_y),
        (-scale_x * 0.65, 2, scale_x * 0.72, scale_y * 0.78),
        (scale_x * 0.68, 2, scale_x * 0.70, scale_y * 0.76),
        (-scale_x * 1.15, 4, scale_x * 0.48, scale_y * 0.52),
        (scale_x * 1.15, 4, scale_x * 0.45, scale_y * 0.50),
    ]
    x_min = int(cx - scale_x * 1.7)
    x_max = int(cx + scale_x * 1.7)
    y_min = int(cy - scale_y * 1.2)
    y_max = int(cy + scale_y * 0.85)
    flat_base = int(cy + scale_y * 0.45)

    for y in range(y_min, min(y_max, flat_base + 1)):
        for x in range(x_min, x_max + 1):
            inside = False
            for bx, by, rx, ry in blobs:
                dx = (x - (cx + bx)) / max(1.0, rx)
                dy = (y - (cy + by)) / max(1.0, ry)
                if dx * dx + dy * dy <= 1.0:
                    inside = True
                    break
            if inside:
                if y >= flat_base - 1:
                    col = c_shd
                elif y <= cy - scale_y * 0.25:
                    col = c_hi
                else:
                    col = c_mid
                put(px, x, y, col)


def mountain_height(x: int, base_y: int, amp1: float, f1: float, p1: float, amp2: float, f2: float, p2: float) -> int:
    # Crisp stepped angular mountain ridge (classic 16-bit RPG silhouette)
    v = (
        math.sin(x * f1 + p1) * amp1
        + math.sin(x * f2 + p2) * amp2
        + math.cos(x * f2 * 2.1 + p1) * (amp2 * 0.35)
    )
    return int(round(base_y - v))


def draw_mountain_layer(px, base_y: int, amp1: float, f1: float, p1: float, amp2: float, f2: float, p2: float, c_top, c_body, c_shd, ridge_h: int = 3) -> list[int]:
    heights = []
    for x in range(W):
        hy = mountain_height(x, base_y, amp1, f1, p1, amp2, f2, p2)
        heights.append(hy)
        for y in range(max(0, hy), H):
            if y - hy < ridge_h:
                col = c_top
            elif y - hy < ridge_h + 6 and ((x + y) & 1) == 0:
                col = c_body
            elif y > base_y + 12:
                col = c_shd
            else:
                col = c_body
            px[x, y] = col
    return heights


def draw_pine(px, cx: int, base_y: int, height: int, c_dark, c_mid, c_hi, c_trunk) -> None:
    """Crisp tiered pixel pine tree."""
    # Trunk
    for y in range(base_y - 3, base_y + 1):
        put(px, cx, y, c_trunk)
        if height >= 16:
            put(px, cx + 1, y, c_trunk)
    tiers = max(3, height // 5)
    top_y = base_y - height
    for y in range(top_y, base_y - 2):
        rel = (y - top_y) / max(1, (base_y - 2 - top_y))
        # Sawtooth pine tier flare
        tier_wave = ((y - top_y) % 4) * 0.75
        half_w = int(1 + rel * (height * 0.34) + tier_wave * 0.55)
        for dx in range(-half_w, half_w + 1):
            if dx < -half_w // 2:
                col = c_dark
            elif dx > half_w // 3 and ((y + dx) & 1 == 0):
                col = c_hi
            else:
                col = c_mid
            put(px, cx + dx, y, col)


def draw_cottage(px, x0: int, base_y: int, lit_windows: bool, smoke: bool, night: bool = False) -> None:
    """Cozy Stardew-inspired wooden farmhouse on the left ridge (26x20 native px)."""
    c_out = hx("#2B1218")
    c_roof_hi = hx("#D44B2A") if not night else hx("#4A2538")
    c_roof_md = hx("#A8341E") if not night else hx("#321A2B")
    c_wall = hx("#E8C48E") if not night else hx("#54455E")
    c_wall_sh = hx("#C99E68") if not night else hx("#3D3147")
    c_wood = hx("#853605") if not night else hx("#2B1A24")
    c_chim = hx("#8C8288") if not night else hx("#464258")
    c_win = hx("#FFF0BA") if lit_windows else hx("#63A8FF")
    c_win_g = hx("#FA9305") if lit_windows else hx("#4877BA")

    # Stone chimney
    for y in range(base_y - 20, base_y - 10):
        for x in range(x0 + 18, x0 + 22):
            put(px, x, y, c_out if x in (x0 + 18, x0 + 21) or y == base_y - 20 else c_chim)

    # Gentle puffing smoke
    if smoke:
        c_sm = hx("#FFF8EA") if not night else hx("#9EA8C8")
        for sx, sy in [(x0 + 20, base_y - 22), (x0 + 21, base_y - 23), (x0 + 22, base_y - 25), (x0 + 23, base_y - 26), (x0 + 24, base_y - 28)]:
            put(px, sx, sy, c_sm)
            put(px, sx + 1, sy, c_sm)

    # House body
    for y in range(base_y - 11, base_y + 1):
        for x in range(x0 + 3, x0 + 23):
            if x in (x0 + 3, x0 + 22) or y == base_y:
                col = c_out
            elif x < x0 + 7:
                col = c_wall_sh
            else:
                col = c_wall
            put(px, x, y, col)

    # Sloped triangular roof
    for dy in range(9):
        y = base_y - 11 - dy
        lx = x0 + 1 + dy
        rx = x0 + 24 - dy
        for x in range(lx, rx + 1):
            if x in (lx, rx) or dy == 0 or dy == 8:
                col = c_out
            elif dy >= 5 or ((x + dy) % 3 == 0):
                col = c_roof_hi
            else:
                col = c_roof_md
            put(px, x, y, col)

    # Door
    for y in range(base_y - 6, base_y):
        for x in range(x0 + 11, x0 + 15):
            put(px, x, y, c_out if y == base_y - 6 or x in (x0 + 11, x0 + 14) else c_wood)

    # Cozy windows (glow warmly at dusk/night!)
    for wx in (x0 + 6, x0 + 17):
        for y in range(base_y - 8, base_y - 4):
            for x in range(wx, wx + 4):
                if x in (wx, wx + 3) or y in (base_y - 8, base_y - 5):
                    put(px, x, y, c_out)
                else:
                    put(px, x, y, c_win if y == base_y - 7 else c_win_g)


def draw_observatory(px, x0: int, base_y: int, dusk: bool = False) -> None:
    """Mystic stone observatory / watchtower with warm amber lantern on the right ridge."""
    c_out = hx("#181224")
    c_stone_hi = hx("#8D7A9E") if dusk else hx("#5A6088")
    c_stone_md = hx("#635275") if dusk else hx("#3D4266")
    c_stone_dk = hx("#423654") if dusk else hx("#272B47")
    c_dome = hx("#B14E05") if dusk else hx("#4877BA")
    c_dome_hi = hx("#FA9305") if dusk else hx("#63A8FF")
    c_glow = hx("#FFF0BA")
    c_amber = hx("#FA9305")

    # Tower stone shaft (14x24)
    for y in range(base_y - 22, base_y + 1):
        for x in range(x0, x0 + 14):
            if x in (x0, x0 + 13) or y == base_y:
                col = c_out
            elif x <= x0 + 3:
                col = c_stone_dk
            elif x >= x0 + 10:
                col = c_stone_hi
            else:
                col = c_stone_md if ((x + y) % 5 != 0) else c_stone_dk
            put(px, x, y, col)

    # Battlement lip
    for x in range(x0 - 1, x0 + 15):
        put(px, x, base_y - 22, c_out)
        put(px, x, base_y - 23, c_stone_hi if x % 2 == 0 else c_stone_md)

    # Observatory dome
    for dy in range(7):
        y = base_y - 24 - dy
        inset = [0, 0, 1, 2, 3, 4, 5][dy]
        for x in range(x0 + inset, x0 + 14 - inset):
            if x in (x0 + inset, x0 + 13 - inset) or dy == 6:
                col = c_out
            elif x >= x0 + 7:
                col = c_dome_hi
            else:
                col = c_dome
            put(px, x, y, col)
    # Finial spire
    put(px, x0 + 6, base_y - 31, c_amber)
    put(px, x0 + 7, base_y - 31, c_amber)
    put(px, x0 + 6, base_y - 32, c_glow)

    # Warm arched lantern window
    for y in range(base_y - 16, base_y - 10):
        for x in range(x0 + 5, x0 + 9):
            if x in (x0 + 5, x0 + 8) or y == base_y - 16:
                put(px, x, y, c_out)
            else:
                put(px, x, y, c_glow if y <= base_y - 13 else c_amber)
    # Soft lantern light pixels
    put(px, x0 + 4, base_y - 13, c_amber)
    put(px, x0 + 9, base_y - 13, c_amber)


def generate_day() -> Image.Image:
    im = Image.new("RGBA", (W, H), hx("#59B3E8"))
    px = im.load()
    rng = random.Random(101)

    draw_dither_sky(px, [
        (0, hx("#4A9EE0")),
        (36, hx("#69BCEB")),
        (76, hx("#9ADBF5")),
        (114, hx("#D8F4DE")),
    ])

    # Fluffy pixel clouds across upper sky
    for cx, cy, sx, sy in [(46, 28, 22, 8), (138, 20, 26, 9), (254, 30, 24, 8), (296, 52, 16, 6), (22, 56, 15, 6)]:
        draw_pixel_cloud(px, cx, cy, sx, sy, hx("#FFFFFF"), hx("#EEF8FF"), hx("#BBDDF2"))

    # Tiny distant flying pixel birds
    for bx, by in [(104, 36), (112, 33), (210, 42), (218, 39)]:
        put(px, bx - 1, by, hx("#3B6988"))
        put(px, bx, by + 1, hx("#3B6988"))
        put(px, bx + 1, by, hx("#3B6988"))

    # Distant blue mountain range
    draw_mountain_layer(px, 108, 20, 0.024, 0.7, 9, 0.062, 1.3, hx("#7FAEC8"), hx("#6898B8"), hx("#5582A6"), ridge_h=2)
    # Mid misty pine hills
    draw_mountain_layer(px, 126, 14, 0.022, 2.2, 6, 0.055, 0.5, hx("#5A9B68"), hx("#498556"), hx("#3B7048"), ridge_h=2)
    # Foreground rolling green valley hills (higher on left/right edges, gentle dip in center)
    fg_y = []
    for x in range(W):
        edge_lift = int(((x - W / 2) / (W / 2)) ** 2 * 16)
        hy = 148 - edge_lift + int(math.sin(x * 0.045) * 4)
        fg_y.append(hy)
        for y in range(hy, H):
            if y - hy < 2:
                col = hx("#8AD454")
            elif y - hy < 7:
                col = hx("#69B645") if ((x + y) & 1 == 0) else hx("#59A33D")
            elif y < 164:
                col = hx("#478A36")
            else:
                col = hx("#366E2E")
            px[x, y] = col

    # Sparkling valley pond in lower-right foreground
    for y in range(158, 173):
        for x in range(224, 286):
            dx = (x - 255) / 31.0
            dy = (y - 165) / 7.5
            if dx * dx + dy * dy <= 1.0:
                col = hx("#9ADBF5") if (y == 162 and x % 5 < 2) else (hx("#59B3E8") if y < 166 else hx("#4088C8"))
                px[x, y] = col

    # Cozy rustic cottage on far-left hill
    draw_cottage(px, 16, fg_y[28] + 2, lit_windows=False, smoke=True, night=False)

    # Pine groves framing left & right edges
    for tx, th in [(8, 22), (48, 20), (62, 16), (266, 18), (284, 24), (302, 26), (314, 20)]:
        draw_pine(px, tx, fg_y[min(W - 1, tx)] + 4, th, hx("#224F2A"), hx("#336D36"), hx("#529642"), hx("#6B3B1E"))

    # Wildflower meadow dots along foreground hills
    flower_cols = [hx("#FFF0BA"), hx("#FA9305"), hx("#FF7088"), hx("#FFFFFF")]
    for _ in range(42):
        fx = rng.randint(4, W - 5)
        fy = rng.randint(fg_y[fx] + 3, H - 4)
        if not (222 <= fx <= 288 and 156 <= fy <= 174):
            put(px, fx, fy, rng.choice(flower_cols))

    return im


def generate_dusk() -> Image.Image:
    im = Image.new("RGBA", (W, H), hx("#3E2854"))
    px = im.load()
    rng = random.Random(202)

    draw_dither_sky(px, [
        (0, hx("#2E2149")),
        (30, hx("#5A3268")),
        (62, hx("#A84B6E")),
        (92, hx("#E07A54")),
        (118, hx("#F7B859")),
    ])

    # Setting sun dipping behind mountains (upper-left/center horizon)
    sun_x, sun_y = 84, 96
    for y in range(sun_y - 20, sun_y + 20):
        for x in range(sun_x - 20, sun_x + 20):
            d2 = (x - sun_x) ** 2 + (y - sun_y) ** 2
            if d2 <= 14 ** 2:
                put(px, x, y, hx("#FFF4C8") if d2 <= 10 ** 2 else hx("#FFD278"))
            elif d2 <= 19 ** 2 and ((x + y) & 1 == 0):
                put(px, x, y, hx("#F7B859"))

    # Warm dusk-lit clouds
    for cx, cy, sx, sy in [(48, 34, 22, 7), (176, 26, 28, 8), (270, 42, 22, 7)]:
        draw_pixel_cloud(px, cx, cy, sx, sy, hx("#FFD29B"), hx("#E8886F"), hx("#7D446E"))

    # Early evening twinkling stars high in lavender top sky
    for sx, sy in [(28, 12), (96, 16), (144, 10), (222, 14), (294, 18), (256, 8)]:
        put(px, sx, sy, hx("#FFF0BA"))

    # Layered violet-plum mountain silhouettes
    draw_mountain_layer(px, 110, 20, 0.025, 1.1, 8, 0.06, 2.0, hx("#7D466E"), hx("#5E3459"), hx("#49294B"), ridge_h=2)
    draw_mountain_layer(px, 128, 13, 0.021, 3.0, 6, 0.052, 0.9, hx("#4D2B4D"), hx("#3D2240"), hx("#2E1933"), ridge_h=2)

    fg_y = []
    for x in range(W):
        edge_lift = int(((x - W / 2) / (W / 2)) ** 2 * 16)
        hy = 150 - edge_lift + int(math.sin(x * 0.04 + 0.8) * 4)
        fg_y.append(hy)
        for y in range(hy, H):
            if y - hy < 2:
                col = hx("#7A4448")
            elif y < 164:
                col = hx("#362038") if ((x + y) & 1 == 0) else hx("#2B192E")
            else:
                col = hx("#211226")
            px[x, y] = col

    # Warm-lit farmhouse on left & stone observatory tower on right
    draw_cottage(px, 16, fg_y[28] + 2, lit_windows=True, smoke=True, night=True)
    draw_observatory(px, 272, fg_y[278] + 3, dusk=True)

    # Dark twilight pine silhouettes
    for tx, th in [(6, 22), (48, 21), (64, 16), (254, 18), (298, 25), (312, 20)]:
        draw_pine(px, tx, fg_y[min(W - 1, tx)] + 4, th, hx("#1A0F20"), hx("#281830"), hx("#4A2B48"), hx("#1A0F20"))

    # Warm glowing fireflies along foreground edges
    for _ in range(22):
        fx = rng.choice([rng.randint(8, 92), rng.randint(228, 312)])
        fy = rng.randint(128, H - 6)
        put(px, fx, fy, hx("#FFF0BA"))
        put(px, fx + 1, fy, hx("#FA9305"))

    return im


def generate_night() -> Image.Image:
    im = Image.new("RGBA", (W, H), hx("#10152B"))
    px = im.load()
    rng = random.Random(303)

    draw_dither_sky(px, [
        (0, hx("#0D1226")),
        (45, hx("#151D3B")),
        (92, hx("#212B54")),
        (124, hx("#2E3A6B")),
    ])

    # Glowing golden crescent moon (upper-left)
    mx, my = 52, 34
    for y in range(my - 18, my + 18):
        for x in range(mx - 18, mx + 18):
            d_main = (x - mx) ** 2 + (y - my) ** 2
            d_cut = (x - (mx + 5)) ** 2 + (y - (my - 3)) ** 2
            if d_main <= 11 ** 2 and d_cut > 9.5 ** 2:
                put(px, x, y, hx("#FFF6D2") if d_main <= 9 ** 2 else hx("#F7BA00"))
            elif d_main <= 16 ** 2 and ((x + y) & 3 == 0):
                put(px, x, y, hx("#36457A"))

    # Delicate pixel constellations (numerology / astronomy vibe!)
    constellations = [
        [(196, 22), (214, 16), (232, 26), (250, 20), (264, 34)],
        [(98, 24), (114, 34), (132, 28), (124, 46)],
        [(274, 52), (290, 44), (304, 56)],
    ]
    for pts in constellations:
        for i in range(len(pts) - 1):
            x0, y0 = pts[i]
            x1, y1 = pts[i + 1]
            steps = max(abs(x1 - x0), abs(y1 - y0))
            for s in range(0, steps + 1, 2):
                tx = round(x0 + (x1 - x0) * s / max(1, steps))
                ty = round(y0 + (y1 - y0) * s / max(1, steps))
                put(px, tx, ty, hx("#3F528C"))
        for sx, sy in pts:
            put(px, sx, sy, hx("#FFF0BA"))
            put(px, sx - 1, sy, hx("#63A8FF"))
            put(px, sx + 1, sy, hx("#63A8FF"))

    # Scattered twinkling pixel stars
    for _ in range(75):
        sx = rng.randint(4, W - 5)
        sy = rng.randint(4, 98)
        if (sx - mx) ** 2 + (sy - my) ** 2 < 18 ** 2:
            continue
        col = rng.choice([hx("#FFF0BA"), hx("#CFE8FF"), hx("#63A8FF"), hx("#8FA4D6")])
        put(px, sx, sy, col)
        if rng.random() < 0.14:
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                put(px, sx + dx, sy + dy, hx("#536AA8"))

    # Nocturnal indigo mountain ridges
    draw_mountain_layer(px, 112, 20, 0.024, 1.8, 9, 0.058, 0.4, hx("#36457A"), hx("#253059"), hx("#1B2344"), ridge_h=2)
    draw_mountain_layer(px, 130, 13, 0.022, 0.3, 6, 0.05, 1.9, hx("#242E52"), hx("#1A223E"), hx("#131830"), ridge_h=2)

    fg_y = []
    for x in range(W):
        edge_lift = int(((x - W / 2) / (W / 2)) ** 2 * 16)
        hy = 150 - edge_lift + int(math.sin(x * 0.042 + 1.5) * 4)
        fg_y.append(hy)
        for y in range(hy, H):
            if y - hy < 2:
                col = hx("#304A6E")
            elif y < 164:
                col = hx("#141C33") if ((x + y) & 1 == 0) else hx("#10162B")
            else:
                col = hx("#0B0F1F")
            px[x, y] = col

    # Cozy glowing cottage on left & starlit stone observatory on right
    draw_cottage(px, 16, fg_y[28] + 2, lit_windows=True, smoke=False, night=True)
    draw_observatory(px, 272, fg_y[278] + 3, dusk=False)

    # Midnight pine silhouettes
    for tx, th in [(6, 23), (48, 20), (64, 17), (254, 19), (298, 25), (312, 20)]:
        draw_pine(px, tx, fg_y[min(W - 1, tx)] + 4, th, hx("#0A0E1D"), hx("#121A30"), hx("#26395E"), hx("#0A0E1D"))

    # Glowing fireflies (gold & lime) dancing over midnight grass
    for _ in range(30):
        fx = rng.randint(6, W - 7)
        fy = rng.randint(126, H - 5)
        col_c = rng.choice([hx("#FFF0BA"), hx("#97E44B")])
        col_g = hx("#FA9305") if col_c == hx("#FFF0BA") else hx("#48B221")
        put(px, fx, fy, col_c)
        put(px, fx + 1, fy, col_g)

    return im


def generate_brand_icons() -> None:
    """Perfected symmetrical 16x16 8-bit Magic 8-Ball logo & 14x14 GitHub Octocat icon."""
    T = (0, 0, 0, 0)

    def render_grid(rows: list[str], pal: dict[str, tuple[int, int, int, int]]) -> Image.Image:
        im = Image.new("RGBA", (len(rows[0]), len(rows)), T)
        p = im.load()
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch != ".":
                    p[x, y] = pal[ch]
        return im

    # Perfectly symmetrical 16x16 Magic 8-Ball with crisp white circle window & bold '8'
    m8_rows = [
        ".g...OOOOOO.....",
        "gYg.ObbbbbbO....",
        ".g.ObhBBBBbbO.g.",
        "..ObhhBBBBBBbO..",
        ".ObhBBWWWWBBbO..",
        ".ObBBWWWWWWBBbO.",
        ".ObBWW.OOO.WWbO.",
        ".ObBWW.O.O.WWbO.",
        ".ObBWW.OOO.WWbO.",
        ".ObBWW.O.O.WWbO.",
        ".OdBWW.OOO.WWdO.",
        ".OdBBWWWWWWBBdO.",
        "..OdBBBBBBBBdO..",
        "...OddBBBBddO.g.",
        "....OOddddOO.gYg",
        "......OOOO....g.",
    ]
    # Replace interior dots inside white window with 'W'
    m8_clean = [
        ".g...OOOOOO.....",
        "gYg.ObbbbbbO....",
        ".g.ObhBBBBbbO.g.",
        "..ObhhBBBBBBbO..",
        ".ObhBBWWWWBBbO..",
        ".ObBBWWWWWWBBbO.",
        ".ObBWWWOOOWWWbO.",
        ".ObBWWWOWOWWWbO.",
        ".ObBWWWOOOWWWbO.",
        ".ObBWWWOWOWWWbO.",
        ".OdBWWWOOOWWWdO.",
        ".OdBBWWWWWWBBdO.",
        "..OdBBBBBBBBdO..",
        "...OddBBBBddO.g.",
        "....OOddddOO.gYg",
        "......OOOO....g.",
    ]
    m8_pal = {
        "O": hx("#181020"),
        "b": hx("#424C84"),
        "h": hx("#8CE0FF"),
        "B": hx("#262B54"),
        "d": hx("#181B38"),
        "W": hx("#FFF4D2"),
        "g": hx("#FA9305"),
        "Y": hx("#FFF0BA"),
    }
    m8 = render_grid(m8_clean, m8_pal)
    m8.resize((32, 32), Image.Resampling.NEAREST).save(PUB / "favicon.png")
    m8.resize((64, 64), Image.Resampling.NEAREST).save(PUB / "logo-magic8.png")
    m8.resize((192, 192), Image.Resampling.NEAREST).save(DOCS_IMG / "logo-magic8.png")

    # Classic crisp circular 16x16 8-bit GitHub Octocat badge (instantly recognizable!)
    gh_rows = [
        "....OOOOOOOO....",
        "..OOBBBBBBBBOO..",
        ".OBBBBBBBBBBBBO.",
        ".OBBWWBBBBWWBBO.",
        "OBBBWWWBBWWWBBO.",
        "OBBWWWWWWWWWWBBO",
        "OBBWWWWWWWWWWBBO",
        "OBBWWWWWWWWWWBBO",
        "OBBBWWWWWWWWBBBO",
        "OBBBBWWWWWWBBBBO",
        ".OBWBBWWWWBBBBO.",
        ".OBBWWWWWWBBBBO.",
        "..OBBBWWWWBBBO..",
        "...OOBWWWWBOO...",
        "....OOWBBWOO....",
        ".....OOOOOO.....",
    ]
    # Make rows exact length 16
    gh_rows = [r.ljust(16, ".")[:16] for r in gh_rows]
    gh_pal = {
        "O": hx("#44121C"),
        "B": hx("#44121C"),
        "W": hx("#FFF0BA"),
    }
    gh = render_grid(gh_rows, gh_pal)
    gh.resize((32, 32), Image.Resampling.NEAREST).save(PUB / "icon-github.png")


def main() -> None:
    generate_brand_icons()

    day = generate_day()
    dusk = generate_dusk()
    night = generate_night()

    day.save(PUB / "bg-day.png")
    dusk.save(PUB / "bg-dusk.png")
    night.save(PUB / "bg-night.png")

    # Save crisp 2x upscaled versions + 3-theme preview banner for README.md
    strip = Image.new("RGBA", (320 * 3 + 32, 180 + 24), hx("#181020"))
    strip.paste(day, (8, 12))
    strip.paste(dusk, (320 + 16, 12))
    strip.paste(night, (640 + 24, 12))
    strip.save(DOCS_IMG / "themes-preview.png")

    for name in ["bg-day.png", "bg-dusk.png", "bg-night.png"]:
        p = PUB / name
        print(f"Saved {p.name}: 320x180 ({p.stat().st_size / 1024:.1f} KB)")
    print("Saved README showcase strip:", DOCS_IMG / "themes-preview.png")


if __name__ == "__main__":
    main()
