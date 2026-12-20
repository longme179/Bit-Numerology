#!/usr/bin/env python3
"""
Deterministic Stardew-Valley-inspired pixel-art generator for Bit-Numerology:
  - 14 Core Numerology Artifacts (0, 1..9, 10, 11, 22, 33):
    24x24 native x 6 frames (144x24 horizontal spritesheets in public/artifacts/)
  - Redesigned GitHub Octocat Emblem (Option 2A):
    14x14 native @2x = 28x28 x 6 frames (168x28 strip in public/icon-github-sheet.png)

Art direction grounded in Stardew Valley `springobjects.png` metrics:
  - Hue-shifted colored outlines (NEVER pure #000000), warm sel-out on lit corners
  - 7..10 cohesive colors per artifact with 4-step material ramps + 1px specular catchlights
  - Strict 1px transparent safe border horizontally (0px horizontal edge bleed)
  - Validated & compiled deterministically via `pixelsrc` (`pxl validate --strict`)
"""

from __future__ import annotations

import json
import math
import shutil
import subprocess
from pathlib import Path
from typing import Iterable

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
ARTIFACTS_DIR = PUBLIC_DIR / "artifacts"
SCRATCH_ROOT = Path("/home/kimhoanglong/.gemini/antigravity/brain/bb162b1e-afe1-41f0-9313-63ab0a831092")
PXL_WORK_DIR = SCRATCH_ROOT / "scratch" / "pxl_revamp"
CONTACT_SHEET_PATH = SCRATCH_ROOT / "artifacts_contact_sheet.png"


def find_pxl_binary() -> str:
    found = shutil.which("pxl")
    if found:
        return found
    local_bin = SCRATCH_ROOT / "scratch" / "bin" / "pxl"
    if local_bin.exists():
        return str(local_bin)
    raise FileNotFoundError("Could not find `pxl` (pixelsrc) binary in PATH or scratch/bin/pxl")


# Shared Stardew-inspired material color tokens
PALETTE: dict[str, str] = {
    # Hue-shifted outlines (never pure black)
    "out_warm": "#44121C",    # deep espresso-mahogany outline (gold/wood/fire/parchment)
    "out_warm_hi": "#6E2B14", # sel-out softened warm outline on top-left lit edges
    "out_cool": "#1E2046",    # midnight indigo outline (moon/crystal/sea/blueprint)
    "out_cool_hi": "#344C8A", # sel-out softened cool outline
    "out_leaf": "#1B3B24",    # deep pine outline (sprout/moss)
    "out_stone": "#362A3E",   # warm plum-charcoal outline (stone/iron/rock)
    "out_parch": "#5B2B2A",   # standard Stardew parchment ink outline
    "gh_dark": "#2D1318",     # rich deep warm espresso for standalone Octocat silhouette
    "gh_rim": "#5C2B2C",      # subtle warm mahogany top-left rim bevel on Octocat
    "gh_eye_dim": "#E4C593",  # soft cream blink dash for Octocat

    # Gold / Brass ramp
    "g0": "#6B2E08",
    "g1": "#9E470A",
    "g2": "#D47408",
    "g3": "#F7BA00",
    "g4": "#FFE670",
    "g5": "#FFF6C4",

    # Wood / Mahogany ramp
    "w0": "#5E2719",
    "w1": "#853816",
    "w2": "#B55B1E",
    "w3": "#DE863C",
    "w4": "#F5B971",

    # Flame / Crimson / Ruby ramp
    "f0": "#8F1B0C",
    "f1": "#D93212",
    "f2": "#FA7D05",
    "f3": "#FFC81F",
    "f4": "#FFF4B8",
    "r1": "#B82218",
    "r2": "#E8432E",
    "r3": "#FF7A5C",

    # Sky / Moon / Glass / Sapphire / Blueprint ramp
    "b0": "#1F3770",
    "b1": "#2E56A3",
    "b2": "#4B86DB",
    "b3": "#82C6FF",
    "b4": "#CEF0FF",
    "bp0": "#1B336B",
    "bp1": "#294F99",
    "bp2": "#3E72C4",
    "bp3": "#6CA4EA",

    # Silver / Slate / Stone / Iron ramp
    "s0": "#4F465E",
    "s1": "#746B84",
    "s2": "#9E96AD",
    "s3": "#C8C1D1",
    "s4": "#EBE5EC",
    "st0": "#594D61",
    "st1": "#7B6E82",
    "st2": "#A396A8",
    "st3": "#C9BFC8",
    "st4": "#E6DDD6",

    # Foliage / Emerald Sprout & Earthy Moss ramp
    "m0": "#2A4F2B",
    "m1": "#457534",
    "m2": "#6B9C42",
    "e0": "#235927",
    "e1": "#368526",
    "e2": "#54BA25",
    "e3": "#92E344",
    "e4": "#DCFA8E",

    # Parchment / Ivory / Cream ramp
    "p0": "#B67038",
    "p1": "#DCA15D",
    "p2": "#FAD28B",
    "p3": "#FFEAC2",
    "p4": "#FFF8E4",

    # Pure white specular
    "wht": "#FFFFFF",
}


class PixelCanvas:
    """Crisp integer-grid canvas storing semantic palette token names."""

    def __init__(self, w: int = 24, h: int = 24) -> None:
        self.w = w
        self.h = h
        self.grid: list[list[str | None]] = [[None for _ in range(w)] for _ in range(h)]

    def get(self, x: int, y: int) -> str | None:
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.grid[y][x]
        return None

    def set(self, x: int, y: int, tok: str | None) -> None:
        if 0 <= x < self.w and 0 <= y < self.h:
            self.grid[y][x] = tok

    def px(self, x: int, y: int, tok: str) -> None:
        self.set(x, y, tok)

    def hline(self, x0: int, x1: int, y: int, tok: str) -> None:
        for x in range(min(x0, x1), max(x0, x1) + 1):
            self.set(x, y, tok)

    def vline(self, x: int, y0: int, y1: int, tok: str) -> None:
        for y in range(min(y0, y1), max(y0, y1) + 1):
            self.set(x, y, tok)

    def rect(self, x0: int, y0: int, x1: int, y1: int, tok: str) -> None:
        for y in range(min(y0, y1), max(y0, y1) + 1):
            for x in range(min(x0, x1), max(x0, x1) + 1):
                self.set(x, y, tok)

    def line(self, x0: int, y0: int, x1: int, y1: int, tok: str) -> None:
        dx = abs(x1 - x0)
        dy = -abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx + dy
        x, y = x0, y0
        while True:
            self.set(x, y, tok)
            if x == x1 and y == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x += sx
            if e2 <= dx:
                err += dx
                y += sy

    def ellipse(self, cx: float, cy: float, rx: float, ry: float, tok: str) -> None:
        for y in range(self.h):
            for x in range(self.w):
                nx = (x - cx) / rx
                ny = (y - cy) / ry
                if nx * nx + ny * ny <= 1.0:
                    self.set(x, y, tok)

    def outline(self, dark_tok: str, lit_tok: str | None = None, skip_tokens: set[str] | None = None) -> None:
        """Apply crisp 4-connected Stardew hue-shifted outline with optional top-left sel-out."""
        skip = skip_tokens or set()
        src = [row[:] for row in self.grid]
        for y in range(self.h):
            for x in range(self.w):
                if src[y][x] is not None:
                    continue
                neighbors = []
                for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < self.w and 0 <= ny < self.h:
                        t = src[ny][nx]
                        if t is not None and t not in skip:
                            neighbors.append((dx, dy))
                if not neighbors:
                    continue
                is_top_left = all(dx >= 0 and dy >= 0 for dx, dy in neighbors)
                if lit_tok and is_top_left and (x + y) < (self.w + self.h) // 2:
                    self.set(x, y, lit_tok)
                else:
                    self.set(x, y, dark_tok)

    def apply_glint_band(self, diag_pos: int, allowed: set[str], bright_tok: str = "wht", soft_tok: str = "g5") -> None:
        """Sweep a crisp diagonal 2px specular reflection masked strictly inside allowed tokens."""
        for y in range(self.h):
            for x in range(self.w):
                tok = self.get(x, y)
                if tok not in allowed:
                    continue
                d = x + y
                if d == diag_pos:
                    self.set(x, y, bright_tok)
                elif d == diag_pos - 1:
                    self.set(x, y, soft_tok)

    def sparkle_plus(self, cx: int, cy: int, stage: int, core: str = "wht", arm: str = "g4") -> None:
        if stage <= 0:
            return
        if stage == 1:
            if 1 <= cx <= self.w - 2 and 1 <= cy <= self.h - 2:
                self.set(cx, cy, arm)
            return
        if 2 <= cx <= self.w - 3 and 2 <= cy <= self.h - 3:
            self.set(cx, cy, core)
            self.set(cx - 1, cy, arm)
            self.set(cx + 1, cy, arm)
            self.set(cx, cy - 1, arm)
            self.set(cx, cy + 1, arm)

    def stamp_rows(self, rows: list[str], cmap: dict[str, str], ox: int = 0, oy: int = 0) -> None:
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in cmap:
                    self.set(ox + x, oy + y, cmap[ch])

    def to_regions(self) -> dict[str, dict[str, list[list[int]]]]:
        pts: dict[str, list[list[int]]] = {}
        for y in range(self.h):
            for x in range(self.w):
                tok = self.grid[y][x]
                if tok is not None:
                    pts.setdefault(tok, []).append([x, y])
        return {tok: {"points": coords} for tok, coords in pts.items()}

    def used_tokens(self) -> set[str]:
        return {tok for row in self.grid for tok in row if tok is not None}


# ==============================================================================
# 14 STARDEW-INSPIRED NUMEROLOGY ARTIFACTS (24x24 native x 6 frames)
# ==============================================================================

def make_artifact_1_torch() -> list[PixelCanvas]:
    """#1 Ngọn Đuốc Bình Minh — Carved wood & iron-banded torch with sleek flickering flame & rising embers."""
    frames: list[PixelCanvas] = []
    # Continuous smooth ember trajectories (left rises f0..f3, right rises f3..f5->f0)
    # Sleek curved flame tips: (tip_x, tip_y, lean_mid, emb_list)
    flame_specs = [
        (11, 2, -0.4, [(7, 7, "f3"), (17, 3, "f1")]),
        (12, 3, 0.3,  [(7, 5, "f2"), (16, 8, "f4")]),
        (13, 2, 0.7,  [(6, 3, "f1"), (17, 6, "f3")]),
        (12, 3, 0.2,  [(8, 8, "f4"), (17, 4, "f2")]),
        (11, 2, -0.5, [(7, 6, "f3"), (18, 2, "f1")]),
        (10, 3, -0.7, [(7, 4, "f2"), (16, 7, "f3")]),
    ]
    for f, (tip_x, tip_y, lean_mid, embers) in enumerate(flame_specs):
        c = PixelCanvas(24, 24)
        # Tapered carved hardwood torch shaft (y=13..21)
        for y in range(13, 21):
            if y <= 14:
                xs = (10, 11, 12, 13)
            elif y <= 17:
                xs = (10, 11, 12, 13)
            else:
                xs = (11, 12)
            for x in xs:
                if x == 10:
                    c.px(x, y, "w3")
                elif x == 11:
                    c.px(x, y, "w3" if y >= 18 else "w2")
                elif x == 12:
                    c.px(x, y, "w1")
                else:
                    c.px(x, y, "w0")
        # Iron grip collar bands + carved brass pommel
        c.hline(10, 13, 14, "s1")
        c.px(10, 14, "s3")
        c.px(13, 14, "s0")
        c.hline(10, 13, 17, "s1")
        c.px(10, 17, "s3")
        c.px(13, 17, "s0")
        # Flared golden pommel cap at bottom (y=20..21)
        c.hline(10, 13, 20, "g2")
        c.px(10, 20, "g4")
        c.px(13, 20, "g0")
        c.hline(11, 12, 21, "g1")
        c.px(11, 21, "g3")

        # Ornate flared brass brazier sconce cup (y=10..13)
        c.hline(8, 15, 10, "g3")
        c.hline(9, 14, 11, "g2")
        c.hline(9, 14, 12, "g1")
        c.hline(10, 13, 13, "g0")
        c.hline(9, 12, 10, "g5" if f % 2 == 0 else "g4")
        c.px(15, 10, "g1")
        c.px(9, 11, "g3")
        c.px(14, 11, "g0")

        # Sleek teardrop flame (strictly contained above sconce width, sharp tapering lick)
        for y in range(tip_y + 1, 10):
            t = (y - tip_y) / max(1.0, 10.0 - tip_y)  # 0 at tip -> 1 at cup
            # Taper sharply near tip, fuller near base (t^0.65 * (1.18 - 0.25*t))
            rad = 0.45 + 2.9 * (t ** 0.72) * (1.12 - 0.16 * t)
            cx = 11.5 + (tip_x - 11.5) * ((1.0 - t) ** 1.35) + lean_mid * math.sin(t * math.pi)
            for x in range(8, 16):
                dx = abs(x - cx)
                if dx <= rad:
                    if dx <= rad * 0.36 and y >= 6:
                        c.px(x, y, "wht" if (y >= 7 and f % 2 == 1) else "f4")
                    elif dx <= rad * 0.65 and y >= tip_y + 2:
                        c.px(x, y, "f3")
                    elif dx <= rad * 0.88:
                        c.px(x, y, "f2")
                    else:
                        c.px(x, y, "f1")
        # Sharp flickering 1px flame tongue tip
        c.px(tip_x, tip_y, "f2" if f % 2 == 0 else "f3")
        c.px(int(round((tip_x + 11.5) / 2)), tip_y + 1, "f3")

        c.outline("out_warm", "out_warm_hi")
        for ex, ey, et in embers:
            if c.get(ex, ey) is None:
                c.px(ex, ey, et)
        frames.append(c)
    return frames


def make_artifact_2_moon_mirror() -> list[PixelCanvas]:
    """#2 Gương Trăng Yên Bình — Graceful silver-gold hand mirror with centered glowing moon & soft sheen."""
    frames: list[PixelCanvas] = []
    # Soft pale-blue glass shimmer stays strictly on twilight glass, NEVER erasing the crescent!
    glint_pos = [-99, 13, 15, 17, 19, -99]
    star_stages = [0, 1, 2, 2, 1, 0]
    for f in range(6):
        c = PixelCanvas(24, 24)
        # Graceful slender carved silver & gold hand-mirror handle (y=14..21)
        c.hline(10, 13, 14, "g3")
        c.px(10, 14, "g5")
        c.px(13, 14, "g1")
        # Slender curved handle neck (2px wide)
        c.vline(11, 15, 19, "s3")
        c.vline(12, 15, 19, "s1")
        c.px(11, 16, "s4")
        # Ornate flared pommel with tiny sapphire gem (y=19..21)
        c.hline(10, 13, 19, "g3")
        c.px(10, 19, "g4")
        c.px(13, 19, "g1")
        c.hline(10, 13, 20, "g2")
        c.px(11, 20, "b3")
        c.px(12, 20, "b2")
        c.hline(11, 12, 21, "g1")

        # Refined oval ornate silver mirror frame (cx=11.5, cy=8.2, rx=6.6, ry=6.1)
        cx, cy = 11.5, 8.2
        c.ellipse(cx, cy, 6.6, 6.1, "s2")
        for y in range(2, 15):
            for x in range(4, 20):
                if c.get(x, y) == "s2":
                    d = (x - cx) + (y - cy)
                    if d < -3.0:
                        c.px(x, y, "s4")
                    elif d < 1.2:
                        c.px(x, y, "s3")
                    elif d > 4.2:
                        c.px(x, y, "s0")
                    else:
                        c.px(x, y, "s1")

        # Golden filigree crown & side ornaments
        for sx, sy in ((11, 2), (12, 2), (5, 8), (18, 8)):
            c.px(sx, sy, "g3")
        c.px(11, 2, "g5")
        c.px(5, 8, "g4")

        # Recessed inner gold bevel ring + deep twilight mirror glass
        c.ellipse(cx, cy, 5.2, 4.8, "g2")
        c.ellipse(cx, cy, 4.6, 4.2, "b1")
        for y in range(4, 13):
            for x in range(6, 17):
                if c.get(x, y) == "b1":
                    if y <= 6:
                        c.px(x, y, "b0")
                    elif y >= 11:
                        c.px(x, y, "b2")

        # Soft diagonal sheen on glass ONLY (drawn BEFORE moon so moon silhouette is never damaged!)
        if glint_pos[f] > 0:
            c.apply_glint_band(glint_pos[f], {"b0", "b1", "b2"}, bright_tok="b4", soft_tok="b3")

        # Warm pale-ivory crescent moon shifted 1px inward right (clear midnight-blue separation from bezel!)
        moon_hi = "wht" if f in (2, 3) else "p4"
        moon_mid = "p4" if f in (2, 3) else "p3"
        for y in range(5, 12):
            for x in range(8, 15):
                d_main = math.hypot(x - 11.4, y - 8.2)
                d_cut = math.hypot(x - 13.0, y - 7.7)
                if d_main <= 2.9 and d_cut >= 2.35:
                    c.px(x, y, moon_hi if x <= 10 else moon_mid)

        # Delicate reflected tiny star inside right half of glass
        c.px(14, 7, "wht" if f in (2, 3) else "b4")

        c.outline("out_cool", "out_cool_hi")
        c.sparkle_plus(19, 3, star_stages[f], core="wht", arm="b4")
        frames.append(c)
    return frames


def make_artifact_3_golden_quill() -> list[PixelCanvas]:
    """
    #3 Cây Bút Lông Vũ Vàng — Artisanal 24x24 Stardew Golden Phoenix Quill
    with slender S-curved tip, true outer-silhouette barb V-notches, ivory rachis,
    ruby-jeweled gold collar, razor-sharp calligraphy nib, and faceted sapphire inkwell.
    """
    cmap = {
        # Feather gold ramp
        "5": "g5",   # #FFF6C4 sunlit crown highlight
        "4": "g4",   # #FFE670 bright lemon-gold
        "3": "g3",   # #F7BA00 rich honey-gold midtone
        "2": "g2",   # #D47408 warm burnished amber shade
        "1": "g1",   # #9E470A deep golden-copper underside
        # Ivory central shaft (rachis)
        "I": "p4",   # #FFF8E4 luminous ivory feather shaft
        "W": "wht",  # #FFFFFF crisp catchlight
        # 2px jeweled ruby ferrule band & sleek steel nib
        "R": "r3",   # #FF7A5C bright lit ruby facet
        "r": "r1",   # #B82218 deep ruby shadow facet
        "s": "s4",   # #EBE5EC steel nib highlight
        "m": "s2",   # #9E96AD steel nib mid
        "d": "s0",   # #4F465E steel nib shadow
        # Sapphire inkwell & ink-dipped nib tip
        "C": "b4",   # #CEF0FF glass rim specular
        "L": "b3",   # #82C6FF lit sapphire glass
        "B": "b2",   # #4B86DB mid sapphire ink
        "D": "b1",   # #2E56A3 deep sapphire ink
        "N": "b0",   # #1F3770 midnight ink base
    }
    # Strictly inside x=2..21, y=2..21 so 1px outline NEVER touches x=0, x=23, y=0, or y=23!
    base_rows = [
        "........................",  # 0  100% transparent breathing margin!
        "........................",  # 1  outline peak only
        ".................5544...",  # 2  slender graceful curved feather tip (x=17..20)
        "..............55544332..",  # 3  arching phoenix crown
        ".............544433I32..",  # 4  smooth upper contour + ivory shaft
        "...........5544333I32...",  # 5  steps out smoothly diagonally
        "............44233I332...",  # 6  TRUE outer silhouette V-notch at x=11 + warm amber barb crease!
        ".........5544333I3321...",  # 7  lush plume curves cleanly out
        "........5443333I3321....",  # 8  45-deg diagonal left curve (NO stiff vertical wall!)
        "........443333I322......",  # 9  TRUE lower-right outer V-notch at x=18!
        ".......44333I33221......",  # 10 belly curves back out
        "........3333I3321.......",  # 11 smooth diagonal taper into barrel
        ".........33I321.........",  # 12 wispy tapered plume base
        "........44I22...........",  # 13 golden collar top lip
        ".......4Rr2.............",  # 14 2px diagonal ruby-crimson jewel band flanked by gold!
        "......4sm2......432.....",  # 15 tapered steel nib shoulder | brass inkpot lip (x=16..18)
        ".....4sm........CLB.....",  # 16 sleek narrowing nib        | glass inkpot neck
        "....4sd........CLBBD....",  # 17 sharp steel point          | crystal inkwell shoulder
        "....Bd........CWBBDD....",  # 18 sapphire-dipped tip        | bright white glass catchlight
        "...N..........CLBDDD....",  # 19 razor-sharp 1px point!     | deep sapphire ink body
        "..............DLDDDN....",  # 20 inkwell lower body
        "...............NNNN.....",  # 21 inkwell base
        "........................",  # 22 outline bottom only
        "........................",  # 23 100% transparent margin!
    ]
    # Subtle breeze tip-curl on f2..f3: upper tip arches 1px further right & lifts softly while keeping y=0 transparent!
    flutter_rows = [
        "........................",  # 0  STILL 100% transparent!
        "........................",  # 1  outline peak only
        "..................554...",  # 2  slender tip curls gracefully 1px right (x=18..20)
        "...............5554433..",  # 3
        ".............554433I32..",  # 4
        "...........5544333I32...",  # 5
        "............44233I332...",  # 6
        ".........5544333I3321...",  # 7
        "........5443333I3321....",  # 8
        "........443333I322......",  # 9
        ".......44333I33221......",  # 10
        "........3333I3321.......",  # 11
        ".........33I321.........",  # 12
        "........44I22...........",  # 13
        ".......4Rr2.............",  # 14
        "......4sm2......432.....",  # 15
        ".....4sm........CLB.....",  # 16
        "....4sd........CLBBD....",  # 17
        "....Bd........CWBBDD....",  # 18
        "...N..........CLBDDD....",  # 19
        "..............DLDDDN....",  # 20
        "...............NNNN.....",  # 21
        "........................",  # 22
        "........................",  # 23
    ]

    # Smooth diagonal sunlight sheen gliding plume tip -> collar across f1..f4
    glint_diag = [-99, 23, 21, 19, 17, -99]
    star_top_stage = [0, 1, 2, 2, 1, 0]
    frames: list[PixelCanvas] = []

    for f in range(6):
        c = PixelCanvas(24, 24)
        rows = flutter_rows if f in (2, 3) else base_rows
        assert len(rows) == 24 and all(len(r) == 24 for r in rows)
        c.stamp_rows(rows, cmap)

        # Diagonal sunlit golden sheen gliding cleanly down the feather vanes (f1..f4)
        if glint_diag[f] > 0:
            c.apply_glint_band(glint_diag[f], {"g2", "g3", "g4", "g5"}, bright_tok="wht", soft_tok="g5")

        # Ruby jewel collar gleam & synced cyan-white specular shimmer on sapphire inkwell belly
        if f in (2, 3):
            c.px(8, 14, "wht" if f == 2 else "r3")
            c.px(16, 17, "wht")
            c.px(15, 18, "b4")
            c.px(16, 18, "wht")
        if f in (3, 4):
            c.px(3, 19, "b3")
            c.px(4, 18, "wht")

        # Hue-shifted Stardew outlines: warm espresso on quill, midnight indigo on sapphire inkwell
        c.outline("out_warm", "out_warm_hi")
        for y in range(14, 23):
            for x in range(13, 22):
                if c.get(x, y) in ("out_warm", "out_warm_hi"):
                    c.px(x, y, "out_cool")

        # Delicate floating golden magic star above plume
        c.sparkle_plus(7, 4, star_top_stage[f], core="wht", arm="g4")

        # Tight graceful pale-gold/cream calligraphic flourish curving off the razor nib (zero muddy orange!)
        if f == 3:
            c.px(5, 20, "wht")
            c.px(6, 21, "g5")
            c.px(7, 21, "g4")
        elif f == 4:
            c.px(6, 21, "wht")
            c.px(7, 21, "g5")
            c.px(8, 20, "g4")
        elif f == 5:
            c.px(8, 20, "g5")

        frames.append(c)
    return frames


def make_artifact_4_cornerstone() -> list[PixelCanvas]:
    """#4 Tảng Đá Nền Vững — True 3/4 isometric Stardew carved rune monolith with earthy moss."""
    frames: list[PixelCanvas] = []
    # Smooth 6-frame golden rune pulse
    rune_rim = ["g1", "g2", "g3", "g4", "g3", "g2"]
    rune_core = ["g3", "g4", "g5", "wht", "g5", "g4"]
    for f in range(6):
        c = PixelCanvas(24, 24)
        # True 3/4 isometric diamond-top & angled-bottom stone monolith (x=3..20, y=3..21)
        # 1) Isometric diamond top plane: apex (11.5, 3), left (3, 8), right (20, 8), front corner (11.5, 12)
        for y in range(3, 13):
            if y <= 7:
                span = (y - 3) * 1.9 + 1.2
            else:
                span = (12 - y) * 1.85 + 1.0
            x0 = max(3, int(round(11.5 - span)))
            x1 = min(20, int(round(11.5 + span)))
            for x in range(x0, x1 + 1):
                # Textured warm limestone top (NEVER blinding white)
                c.px(x, y, "st4" if (x + y) % 5 == 0 else "st3")
        # Crisp chiseled stone ridge along top-front edges
        c.line(4, 8, 11, 12, "st4")
        c.line(12, 12, 19, 8, "st2")

        # 2) Isometric LEFT lit face (x=3..11, slanting down from y=8..12 to y=16..20)
        for x in range(3, 12):
            t = (x - 3) / 8.0
            y_top = int(round(8 + t * 4))
            y_bot = int(round(16 + t * 4))
            for y in range(y_top, y_bot + 1):
                if y == y_top:
                    c.px(x, y, "st3")
                elif x == 3:
                    c.px(x, y, "st3")
                elif y == y_bot:
                    c.px(x, y, "st1")
                else:
                    c.px(x, y, "st2")

        # 3) Isometric RIGHT shaded face (x=12..20, slanting up from y=12..8 to y=20..16)
        for x in range(12, 21):
            t = (x - 12) / 8.0
            y_top = int(round(12 - t * 4))
            y_bot = int(round(20 - t * 4))
            for y in range(y_top, y_bot + 1):
                if x >= 19 or y == y_bot:
                    c.px(x, y, "st0")
                else:
                    c.px(x, y, "st1")

        # Chiseled masonry cracks & grain texture for authentic carved rock look
        c.px(5, 14, "st1")
        c.px(6, 15, "st1")
        c.px(16, 12, "st0")
        c.px(17, 13, "st0")
        c.px(14, 6, "st2")
        c.px(15, 7, "st2")

        # Carved geometric golden keystone/square rune recessed on RIGHT-FRONT & LEFT-FRONT bevels
        # Crisp right-angle + diamond builder's foundation rune on left face (x=5..10, y=11..17)
        rt = rune_rim[f]
        rc = rune_core[f]
        # Recessed dark stone groove around rune
        for gx, gy in ((6, 12), (7, 12), (8, 13), (9, 13), (6, 13), (9, 14), (6, 14), (7, 15), (8, 16), (9, 16), (9, 15)):
            c.px(gx, gy, "st0")
        # Glowing inlaid golden keystone glyph
        for rx, ry in ((6, 13), (7, 13), (8, 14), (9, 14), (7, 14), (8, 15), (7, 15), (8, 16)):
            c.px(rx, ry, rt)
        c.px(7, 14, rc)
        c.px(8, 15, rc)
        # Companion golden inlaid keystone bracket on shaded right face (adds 3D wraparound!)
        for rx, ry in ((14, 14), (15, 13), (16, 13), (14, 15), (15, 15), (16, 14)):
            c.px(rx, ry, rt)
        c.px(15, 14, rc)

        # Earthy organic Stardew forest moss draping over upper-left stone corner (NO neon sticker!)
        moss = [
            (7, 5, "m1"), (8, 5, "m2"), (9, 5, "m1"),
            (5, 6, "m1"), (6, 6, "m2"), (7, 6, "m2"), (8, 6, "m1"), (9, 6, "m0"),
            (4, 7, "m0"), (5, 7, "m1"), (6, 7, "m2"), (7, 7, "m1"),
            (4, 8, "m0"), (5, 8, "m1"), (6, 8, "m0"),
            (4, 9, "m0"), (5, 9, "m0"),
        ]
        for mx, my, mt in moss:
            c.px(mx, my, mt)

        # Subtle top chisel gleam on f2..f3
        if f in (2, 3):
            c.px(11, 4, "wht")
            c.px(12, 4, "st4")

        c.outline("out_stone")
        c.sparkle_plus(18, 4, 2 if f == 3 else (1 if f in (2, 4) else 0), core="wht", arm="g4")
        frames.append(c)
    return frames


def make_artifact_5_compass() -> list[PixelCanvas]:
    """#5 La Bàn Gió Mới — Brass explorer's pocket compass with fixed center pivot & wide smooth swing."""
    frames: list[PixelCanvas] = []
    # Symmetric eased 6-frame sine pendulum (slow at extremes, zero loop-seam snap between f5 -> f0!)
    angles = [-0.88, -0.44, 0.44, 0.88, 0.44, -0.44]
    for f, ang in enumerate(angles):
        c = PixelCanvas(24, 24)
        # Top brass suspension bail + crown stem (y=2..5)
        c.hline(10, 13, 2, "g3")
        c.px(10, 2, "g5")
        c.px(9, 3, "g3")
        c.px(14, 3, "g1")
        c.hline(10, 13, 4, "g2")
        c.hline(10, 13, 5, "g1")
        c.px(11, 4, "g4")

        # Round beveled brass casing (cx=11.5, cy=13.5, r=7.6)
        cx, cy = 11.5, 13.5
        c.ellipse(cx, cy, 7.6, 7.6, "g2")
        for y in range(6, 22):
            for x in range(3, 21):
                if c.get(x, y) == "g2":
                    d = (x - cx) + (y - cy)
                    if d < -4.2:
                        c.px(x, y, "g5")
                    elif d < -0.8:
                        c.px(x, y, "g4")
                    elif d < 3.0:
                        c.px(x, y, "g3")
                    elif d < 6.0:
                        c.px(x, y, "g1")
                    else:
                        c.px(x, y, "g0")

        # Subtle traveling specular highlight along upper-left brass bezel
        bezel_glints = [(7, 8), (8, 7), (10, 6), (8, 7), (7, 8), (6, 10)]
        gx, gy = bezel_glints[f]
        c.px(gx, gy, "wht")

        # Inner dark bronze bezel groove + warm ivory dial
        c.ellipse(cx, cy, 5.9, 5.9, "g0")
        c.ellipse(cx, cy, 5.2, 5.2, "p3")
        for y in range(8, 19):
            for x in range(6, 18):
                if c.get(x, y) == "p3":
                    if y >= 16 or x >= 15:
                        c.px(x, y, "p2")
                    elif y <= 10 and x <= 11:
                        c.px(x, y, "p4")

        # Cardinal N/S/E/W ticks
        c.px(11, 8, "r1")
        c.px(12, 8, "r1")
        c.px(11, 18, "b0")
        c.px(12, 18, "b0")
        c.px(6, 13, "p0")
        c.px(17, 13, "p0")

        # Smooth wide-swing crimson-North & cobalt-South magnetic needle using Bresenham lines from fixed pivot
        px0, py0 = 11, 13
        tip_nx = int(round(px0 + math.sin(ang) * 4.2))
        tip_ny = int(round(py0 - math.cos(ang) * 4.2))
        tip_sx = int(round(px0 - math.sin(ang) * 3.8))
        tip_sy = int(round(py0 + math.cos(ang) * 3.8))
        c.line(px0, py0, tip_nx, tip_ny, "r2")
        c.px(tip_nx, tip_ny, "r3")
        c.line(px0, py0, tip_sx, tip_sy, "b1")
        c.px(tip_sx, tip_sy, "b2")

        # Fixed dead-center dark-bronze & gold pivot anchor (zero kink!)
        c.px(11, 13, "g0")
        c.px(12, 13, "g3")
        c.px(11, 14, "g2")
        c.px(12, 14, "g0")

        # Curved glass catchlight top-left
        c.px(8, 10, "wht")
        c.outline("out_warm", "out_warm_hi")
        frames.append(c)
    return frames


def make_artifact_6_hearth_lantern() -> list[PixelCanvas]:
    """#6 Ngọn Đèn Bếp Ấm — PASS (9.5/10) + smooth mote fade & inner hood glow micro-polish."""
    frames: list[PixelCanvas] = []
    pulse_specs = [
        (1, 0, False),
        (2, 1, True),
        (2, 0, True),
        (1, -1, False),
        (0, 0, False),
        (1, 0, False),
    ]
    for f, (glow, lean, bright_motes) in enumerate(pulse_specs):
        c = PixelCanvas(24, 24)
        c.hline(10, 13, 2, "g3")
        c.px(10, 2, "g5")
        c.px(9, 3, "g2")
        c.px(14, 3, "g0")
        c.hline(10, 13, 4, "w1")

        # Peaked cottage lantern roof cap
        c.hline(8, 15, 5, "w2")
        c.hline(8, 11, 5, "w3")
        c.hline(6, 17, 6, "w1")
        c.hline(6, 11, 6, "w2")
        c.hline(5, 18, 7, "w0")
        c.hline(5, 11, 7, "w1")
        c.px(6, 6, "g3")
        # Warm reflected underside highlight on hood at peak bloom
        if glow == 2:
            c.hline(9, 14, 7, "g2")

        outer_g = "f2" if glow == 2 else ("g2" if glow == 1 else "g1")
        mid_g = "f3" if glow >= 1 else "g3"
        inner_g = "f4" if glow == 2 else "g4"
        c.rect(7, 8, 16, 17, outer_g)
        c.rect(8, 9, 15, 16, mid_g)
        if glow >= 1:
            c.rect(9, 10, 14, 15, inner_g)

        c.rect(11, 14, 12, 17, "p3")
        c.px(12, 15, "p1")
        c.px(12, 16, "p1")
        c.px(11, 14, "p4")
        fx = 11 + lean
        c.px(fx, 10, "f3")
        c.hline(11, 12, 11, "f4")
        c.hline(11, 12, 12, "wht")
        c.hline(11, 12, 13, "f3")
        if glow == 2:
            c.px(10, 12, "f4")
            c.px(13, 12, "f4")

        c.vline(6, 8, 17, "w1")
        c.vline(7, 8, 17, "w2")
        c.vline(16, 8, 17, "w1")
        c.vline(17, 8, 17, "w0")
        c.vline(7, 10, 14, "g3" if glow == 2 else "w3")

        c.hline(6, 17, 18, "w2")
        c.hline(13, 17, 18, "w0")
        c.hline(5, 18, 19, "w1")
        c.hline(5, 11, 19, "w2")
        c.hline(5, 18, 20, "w0")
        c.hline(6, 11, 20, "w1")
        c.hline(6, 17, 21, "g0")

        c.outline("out_warm", "out_warm_hi")
        if bright_motes:
            c.px(3, 11 if f == 1 else 13, "g4")
            c.px(20, 13 if f == 1 else 11, "g4")
        elif f == 3:
            # Soft warm orange fade-out instead of abrupt pop-off
            c.px(3, 12, "f2")
            c.px(20, 12, "f2")
        frames.append(c)
    return frames


def make_artifact_7_lens() -> list[PixelCanvas]:
    """#7 Kính Lúp Tri Thức — PASS (9/10) + animated twinkling knowledge star & smoother rim."""
    frames: list[PixelCanvas] = []
    glint_pos = [-99, 13, 15, 17, 19, 21]
    for f in range(6):
        c = PixelCanvas(24, 24)
        for i in range(7):
            hx = 14 + i
            hy = 14 + i
            if i <= 1:
                c.px(hx, hy, "g3")
                c.px(hx + 1, hy, "g2")
                c.px(hx, hy + 1, "g1")
            elif i == 6:
                c.px(hx, hy, "g3")
                c.px(hx, hy - 1, "g4")
                c.px(hx - 1, hy, "g1")
            else:
                c.px(hx, hy, "w2")
                c.px(hx + 1, hy, "w3")
                c.px(hx, hy + 1, "w0")
                c.px(hx + 1, hy - 1, "w3" if i < 5 else "w2")

        cx, cy = 9.5, 9.5
        c.ellipse(cx, cy, 6.5, 6.5, "g2")
        for y in range(2, 17):
            for x in range(2, 17):
                if c.get(x, y) == "g2":
                    d = (x - cx) + (y - cy)
                    if d < -3.5:
                        c.px(x, y, "g5")
                    elif d < -0.5:
                        c.px(x, y, "g4")
                    elif d < 2.5:
                        c.px(x, y, "g3")
                    elif d < 5.0:
                        c.px(x, y, "g1")
                    else:
                        c.px(x, y, "g0")

        c.ellipse(cx, cy, 4.9, 4.9, "b1")
        c.ellipse(cx, cy, 4.4, 4.4, "b2")
        for y in range(5, 15):
            for x in range(5, 15):
                if c.get(x, y) == "b2":
                    if (x - cx) + (y - cy) < -1.5:
                        c.px(x, y, "b3")
                    elif (x - cx) + (y - cy) > 2.8:
                        c.px(x, y, "b1")

        # Animated magnified knowledge star reacts dynamically as glass sheen passes over!
        if f in (0, 5):
            c.px(10, 10, "g4")
        elif f in (1, 4):
            c.px(10, 10, "g5")
            for sx, sy in ((9, 10), (11, 10), (10, 9), (10, 11)):
                c.px(sx, sy, "g3")
        else:
            c.px(10, 10, "wht")
            for sx, sy in ((9, 10), (11, 10), (10, 9), (10, 11)):
                c.px(sx, sy, "g4")

        c.px(7, 7, "wht")
        c.px(8, 6, "b4")
        c.px(6, 8, "b4")
        if glint_pos[f] > 0:
            c.apply_glint_band(glint_pos[f], {"b1", "b2", "b3"}, bright_tok="wht", soft_tok="b4")

        c.outline("out_warm", "out_warm_hi")
        frames.append(c)
    return frames


def make_artifact_8_scales() -> list[PixelCanvas]:
    """#8 Chiếc Cân Hoàng Kim — PASS (9.5/10 Stardew-grade showpiece)."""
    frames: list[PixelCanvas] = []
    tilts = [(0, 0), (1, -1), (1, -1), (0, 0), (-1, 1), (-1, 1)]
    for f, (dy_l, dy_r) in enumerate(tilts):
        c = PixelCanvas(24, 24)
        c.hline(7, 16, 21, "g1")
        c.hline(7, 11, 21, "g2")
        c.hline(8, 15, 20, "g3")
        c.hline(8, 11, 20, "g4")
        c.hline(13, 15, 20, "g1")
        c.hline(9, 14, 19, "g2")
        c.px(10, 19, "g4")

        c.vline(11, 5, 18, "g4")
        c.vline(12, 5, 18, "g2")
        c.px(12, 17, "g1")
        c.px(12, 18, "g1")
        c.hline(10, 13, 10, "g3")
        c.px(10, 10, "g5")
        c.px(13, 10, "g1")
        c.hline(10, 13, 16, "g3")
        c.px(10, 16, "g5")
        c.px(13, 16, "g1")

        c.px(11, 2, "g5")
        c.px(12, 2, "g3")
        c.hline(10, 13, 3, "g3")
        c.px(11, 3, "wht" if f == 3 else "r3")
        c.px(12, 3, "r2")
        c.hline(10, 13, 4, "g2")
        c.px(10, 4, "g4")

        y_left = 6 + dy_l
        y_right = 6 + dy_r
        for x in range(4, 20):
            t = (x - 4) / 15.0
            by = int(round(y_left + (y_right - y_left) * t))
            c.px(x, by, "g4" if x <= 11 else "g3")
            c.px(x, by + 1, "g2" if x <= 11 else "g1")
        c.px(4, y_left, "g5")
        c.px(19, y_right, "g4")

        def draw_pan(cx_pan: int, top_y: int, sparkle: bool) -> None:
            pan_y = top_y + 6
            c.line(cx_pan, top_y + 1, cx_pan - 2, pan_y - 1, "g3")
            c.line(cx_pan, top_y + 1, cx_pan + 2, pan_y - 1, "g2")
            c.hline(cx_pan - 2, cx_pan + 2, pan_y, "g4")
            c.hline(cx_pan - 2, cx_pan + 2, pan_y + 1, "g3")
            c.hline(cx_pan - 1, cx_pan + 1, pan_y + 2, "g1")
            c.px(cx_pan + 2, pan_y + 1, "g1")
            c.px(cx_pan - 2, pan_y, "g5")
            if sparkle:
                c.px(cx_pan - 1, pan_y, "wht")
                c.px(cx_pan, pan_y, "g5")

        draw_pan(5, y_left, sparkle=(f == 5))
        draw_pan(18, y_right, sparkle=(f == 2))

        c.outline("out_warm", "out_warm_hi")
        frames.append(c)
    return frames


def make_artifact_9_lighthouse() -> list[PixelCanvas]:
    """#9 Ngọn Hải Đăng Biển Đêm — 360-deg beacon rotation with feathered volumetric light cones."""
    frames: list[PixelCanvas] = []
    phases = ["left", "front-left", "front", "front-right", "right", "back"]
    for f, phase in enumerate(phases):
        c = PixelCanvas(24, 24)
        c.hline(3, 20, 21, "b0")
        c.hline(4, 19, 20, "b1")
        c.hline(6, 17, 18, "st1")
        c.hline(5, 18, 19, "st0")
        c.hline(6, 11, 18, "st2")
        c.hline(7, 16, 20, "st0")
        foam_shift = f % 3
        for wx in (3, 4, 19, 20):
            c.px(wx, 20, "b2" if (wx + foam_shift) % 2 == 0 else "b1")
        c.px(4 + foam_shift, 21, "b3")
        c.px(19 - foam_shift, 21, "b3")

        for y in range(9, 18):
            half = 3 if y >= 14 else 2
            is_red = y in (9, 10, 13, 14, 17)
            for x in range(11 - half, 12 + half + 1):
                if is_red:
                    c.px(x, y, "r3" if x <= 10 else ("r2" if x <= 12 else "r1"))
                else:
                    c.px(x, y, "p4" if x <= 10 else ("p3" if x <= 12 else "p1"))
        c.px(11, 12, "g4")
        c.px(12, 12, "g3")
        c.px(11, 16, "w0")
        c.px(12, 16, "w0")

        c.hline(8, 15, 8, "s0")
        c.hline(8, 11, 8, "s2")

        c.rect(9, 5, 14, 7, "b0")
        c.vline(9, 5, 7, "s1")
        c.vline(14, 5, 7, "s0")
        core_bright = phase in ("front", "front-left", "front-right")
        c.rect(10, 5, 13, 7, "f3" if core_bright else "g3")
        c.rect(11, 5, 12, 7, "wht" if core_bright else "f4")

        c.hline(8, 15, 4, "r1")
        c.hline(9, 14, 4, "r2")
        c.hline(9, 11, 4, "r3")
        c.hline(10, 13, 3, "r2")
        c.px(10, 3, "r3")
        c.px(11, 2, "g4")
        c.px(12, 2, "g3")

        c.outline("out_cool", "out_cool_hi")

        # Soft feathered volumetric lighthouse beacon rays (no rigid bar stubs, no hard vertical wall!)
        if phase == "left":
            for bx in range(2, 9):
                spread = max(1, (9 - bx) // 2)
                for by in range(6 - spread, 7 + spread):
                    if 3 <= by <= 9 and c.get(bx, by) is None:
                        # Taper & feather outer edge at bx=2..3 cleanly
                        if bx == 2 and (by < 5 or by > 7 or by % 2 == 0):
                            continue
                        if bx == 3 and (by == 3 or by == 9):
                            continue
                        c.px(bx, by, "f4" if bx >= 6 else ("g4" if (bx + by) % 2 == 0 else "g3"))
        elif phase == "front-left":
            # Soft angled fan puff (bright core touching glass + gentle flared glow)
            for bx, by, t in (
                (8, 6, "wht"), (7, 6, "f4"), (8, 5, "f4"), (8, 7, "f4"),
                (6, 5, "g4"), (6, 6, "f4"), (6, 7, "g4"),
                (5, 4, "g3"), (5, 6, "g4"), (5, 8, "g3"),
                (7, 4, "g4"), (7, 8, "g4"),
            ):
                if c.get(bx, by) is None:
                    c.px(bx, by, t)
        elif phase == "front":
            for bx, by, t in (
                (11, 6, "wht"), (12, 6, "wht"), (10, 6, "wht"), (13, 6, "wht"),
                (8, 6, "f4"), (7, 6, "g4"), (15, 6, "f4"), (16, 6, "g4"),
                (11, 4, "f4"), (12, 8, "f4"), (9, 5, "f4"), (14, 7, "f4"),
            ):
                c.px(bx, by, t)
        elif phase == "front-right":
            for bx, by, t in (
                (15, 6, "wht"), (16, 6, "f4"), (15, 5, "f4"), (15, 7, "f4"),
                (17, 5, "g4"), (17, 6, "f4"), (17, 7, "g4"),
                (18, 4, "g3"), (18, 6, "g4"), (18, 8, "g3"),
                (16, 4, "g4"), (16, 8, "g4"),
            ):
                if c.get(bx, by) is None:
                    c.px(bx, by, t)
        elif phase == "right":
            for bx in range(15, 22):
                spread = max(1, (bx - 14) // 2)
                for by in range(6 - spread, 7 + spread):
                    if 3 <= by <= 9 and c.get(bx, by) is None:
                        if bx == 21 and (by < 5 or by > 7 or by % 2 == 0):
                            continue
                        if bx == 20 and (by == 3 or by == 9):
                            continue
                        c.px(bx, by, "f4" if bx <= 17 else ("g4" if (bx + by) % 2 == 0 else "g3"))
        else:
            for bx, by in ((8, 5), (8, 6), (15, 5), (15, 6)):
                if c.get(bx, by) is None:
                    c.px(bx, by, "g4")
        frames.append(c)
    return frames


def make_artifact_10_sun_wheel() -> list[PixelCanvas]:
    """#10 Bánh Xe Mặt Trời — Clean radiant golden sun medallion with smooth rotating sunbeams (ZERO interior dark noise!)."""
    frames: list[PixelCanvas] = []
    cx, cy = 11.5, 11.5
    for f in range(6):
        c = PixelCanvas(24, 24)
        # Continuous 60-deg clockwise solar rotation across 6 frames -> 12-spoke symmetry feels silky!
        base_ang = (f / 6.0) * (math.pi / 2.0)  # rotates 90 deg across 6 frames (loops cleanly on 4-fold rays!)

        # Draw 8 radiant tapered golden sun rays at rotated angles (clean outer margin inside y=2..21, x=2..21)
        for ray_i in range(8):
            ang = base_ang + ray_i * (math.pi / 4.0)
            is_major = ray_i % 2 == 0
            max_r = 8.6 if is_major else 7.2
            dx, dy = math.cos(ang), math.sin(ang)
            px_p, py_p = -dy, dx
            steps = int(max_r * 2)
            for s in range(6, steps + 1):
                r = s / 2.0
                t = (r - 3.0) / max(1.0, max_r - 3.0)
                w_ray = 1.45 * (1.0 - t * 0.85) if is_major else 1.0 * (1.0 - t * 0.85)
                rx = cx + dx * r
                ry = cy + dy * r
                for off in (-1.0, -0.5, 0.0, 0.5, 1.0):
                    if abs(off) <= w_ray:
                        ix = int(round(rx + px_p * off))
                        iy = int(round(ry + py_p * off))
                        if 2 <= ix <= 21 and 2 <= iy <= 21:
                            if is_major and t > 0.72:
                                tok = "g5"
                            elif is_major:
                                tok = "g4" if off <= 0 else "g3"
                            else:
                                tok = "g3" if off <= 0 else "g2"
                            c.px(ix, iy, tok)

        # Clean smooth sculpted golden wheel rim (r=5.4) — NO dark brown interior pixels!
        c.ellipse(cx, cy, 5.4, 5.4, "g3")
        for y in range(6, 18):
            for x in range(6, 18):
                if c.get(x, y) == "g3":
                    d = (x - cx) + (y - cy)
                    if d < -2.4:
                        c.px(x, y, "g5")
                    elif d < 0.8:
                        c.px(x, y, "g4")
                    elif d > 3.2:
                        c.px(x, y, "g2")

        # Warm amber engraved inner groove (g1/g2, NEVER dark brown!) + glowing radiant solar core
        c.ellipse(cx, cy, 4.1, 4.1, "g1")
        c.ellipse(cx, cy, 3.5, 3.5, "f2")
        c.ellipse(cx, cy, 2.5, 2.5, "f3")
        c.ellipse(cx, cy, 1.4, 1.4, "wht" if f % 2 == 0 else "f4")

        # 4 subtle rotating golden wheel spokes across the warm amber groove
        for sp_i in range(4):
            sa = base_ang + sp_i * (math.pi / 2.0)
            sx = int(round(cx + math.cos(sa) * 3.8))
            sy = int(round(cy + math.sin(sa) * 3.8))
            c.px(sx, sy, "g4")

        # Outer silhouette outline ONLY
        c.outline("out_warm", "out_warm_hi")
        frames.append(c)
    return frames


def make_artifact_11_crystal() -> list[PixelCanvas]:
    """#11 Tinh Thể Ánh Sáng — 9.5/10 Stardew quartz cluster + diagonal facet shimmer (ZERO horizontal pink scanline!)."""
    frames: list[PixelCanvas] = []
    # Diagonal light sweep across crystal facets (x + y diagonal index)
    glint_diag = [-99, 17, 20, 23, 26, 29]
    for f in range(6):
        c = PixelCanvas(24, 24)

        # Left angled side shard
        for y in range(10, 19):
            t = (y - 10) / 8.0
            x_l = int(round(5 - t * 1.0))
            x_r = int(round(6 + t * 3.0))
            mid = (x_l + x_r) // 2
            for x in range(x_l, x_r + 1):
                c.px(x, y, "b3" if x <= mid else "b1")
        c.px(5, 10, "wht" if f == 1 else "b4")

        # Right angled side shard
        for y in range(9, 19):
            t = (y - 9) / 9.0
            x_l = int(round(17 - t * 3.0))
            x_r = int(round(18 + t * 1.2))
            mid = (x_l + x_r) // 2
            for x in range(x_l, x_r + 1):
                c.px(x, y, "b3" if x < mid else ("b2" if x == mid else "b1"))
        c.px(18, 9, "wht" if f == 4 else "b4")

        # Tall central hexagonal crystal spire
        for y in range(3, 19):
            half = (y - 2) if y <= 6 else 3
            for x in range(11 - half, 12 + half + 1):
                if x <= 10:
                    c.px(x, y, "b4" if y <= 9 else "b3")
                elif x <= 12:
                    c.px(x, y, "b3" if y <= 11 else "b2")
                else:
                    c.px(x, y, "b1" if y >= 8 else "b2")
        # Crisp bright left facet ridge
        c.vline(10, 5, 15, "wht")
        c.px(11, 4, "wht")
        c.px(11, 3, "wht")

        # Clean DIAGONAL ice-white/pale-cyan crystal facet shimmer (respecting 3D planes, zero pink!)
        if glint_diag[f] > 0:
            c.apply_glint_band(glint_diag[f], {"b1", "b2", "b3"}, bright_tok="wht", soft_tok="b4")

        # Stepped natural mineral base (rounded corners inward 1px — not flat-cut!)
        c.hline(6, 17, 18, "s1")
        c.hline(6, 11, 18, "s2")
        c.hline(6, 17, 19, "s0")
        c.px(7, 19, "s1")
        c.hline(7, 16, 20, "b0")
        c.hline(9, 14, 21, "b0")

        c.outline("out_cool", "out_cool_hi")
        # Two delicate twinkling starlight sparkles beside crystal tips
        c.sparkle_plus(6, 5, 2 if f in (2, 3) else (1 if f in (1, 4) else 0), core="wht", arm="b4")
        c.sparkle_plus(18, 5, 2 if f in (4, 5) else (1 if f == 3 else 0), core="wht", arm="b4")
        frames.append(c)
    return frames


def make_artifact_22_blueprint() -> list[PixelCanvas]:
    """#22 Bản Thiết Kế Hoàng Gia — Royal cobalt blueprint scroll with clear drafting pulse & separated red seal."""
    frames: list[PixelCanvas] = []
    for f in range(6):
        c = PixelCanvas(24, 24)
        # Top & bottom turned mahogany rollers with golden finials
        for ry in (3, 18):
            c.hline(5, 18, ry, "w3")
            c.hline(5, 18, ry + 1, "w2")
            c.hline(5, 18, ry + 2, "w0")
            for ex in (3, 19):
                c.hline(ex, ex + 1, ry, "g4")
                c.hline(ex, ex + 1, ry + 1, "g3")
                c.hline(ex, ex + 1, ry + 2, "g1")
            c.px(3, ry, "g5")

        # Unrolled royal cobalt blueprint paper (x=4..19, y=6..17)
        c.rect(4, 6, 19, 17, "bp1")
        c.hline(4, 19, 6, "bp0")
        c.hline(4, 19, 17, "bp0")
        c.vline(4, 6, 17, "bp2")
        c.vline(19, 6, 17, "bp0")
        for gy in (9, 12, 15):
            for gx in (6, 9, 12, 15, 18):
                c.px(gx, gy, "bp2")

        # Subtle diagonal cyan blueprint paper sheen on f4
        if f == 4:
            c.apply_glint_band(22, {"bp1", "bp2"}, bright_tok="bp3", soft_tok="bp2")

        # Architectural golden pyramid diagram cleanly shifted left (x=6..14, y=8..15) so wax seal never touches it!
        left_slope = [(6, 15), (7, 14), (7, 13), (8, 12), (9, 11), (9, 10), (10, 9)]
        apex = [(10, 8), (11, 8), (10, 9), (11, 9)]
        right_slope = [(11, 9), (12, 10), (12, 11), (13, 12), (14, 13), (14, 14), (14, 15)]
        base_bar = [(6, 15), (7, 15), (8, 15), (9, 15), (10, 15), (11, 15), (12, 15), (13, 15), (14, 15)]
        inner_bar = [(8, 13), (9, 13), (10, 13), (11, 13), (12, 13)]

        # Base golden linework
        for pt in left_slope + right_slope + base_bar + inner_bar + apex:
            c.px(pt[0], pt[1], "g3")

        # Clearly legible 6-frame luminous cyan-white drafting trace!
        if f == 1:
            for pt in left_slope:
                c.px(pt[0], pt[1], "wht" if pt[1] <= 12 else "b4")
        elif f == 2:
            for pt in apex:
                c.px(pt[0], pt[1], "wht")
            c.px(9, 8, "b4")
            c.px(12, 8, "b4")
            c.px(10, 7, "b4")
        elif f == 3:
            for pt in right_slope:
                c.px(pt[0], pt[1], "wht" if pt[1] <= 12 else "b4")
        elif f == 4:
            for pt in base_bar + inner_bar:
                c.px(pt[0], pt[1], "g5" if pt[0] % 2 == 0 else "wht")
        elif f == 5:
            for pt in apex + inner_bar:
                c.px(pt[0], pt[1], "g5")

        # Margin blueprint measurement lines top-right (above seal)
        c.hline(15, 17, 8, "bp3")
        c.hline(16, 17, 10, "bp3")

        # Crimson royal wax seal cleanly separated by >=1px royal blue at bottom-right (x=16..18, y=14..16)
        c.rect(16, 14, 18, 16, "r2")
        c.px(16, 14, "wht" if f == 4 else "r3")
        c.px(18, 16, "r1")
        c.px(17, 15, "g4" if f in (3, 4) else "r3")

        c.outline("out_cool", "out_warm_hi")
        frames.append(c)
    return frames


def make_artifact_33_sprout() -> list[PixelCanvas]:
    """#33 Hạt Giống Hy Vọng — PASS (9.5/10 straight out of springobjects.png)."""
    frames: list[PixelCanvas] = []
    sways = [
        (0, (12, 4), 1),
        (1, (13, 3), 2),
        (1, (13, 2), 1),
        (0, (11, 5), 0),
        (-1, (10, 4), 1),
        (-1, (10, 3), 2),
    ]
    for f, (sway, mote, dew_bright) in enumerate(sways):
        c = PixelCanvas(24, 24)
        c.hline(5, 18, 21, "w0")
        c.hline(4, 19, 20, "w1")
        c.hline(5, 18, 19, "w2")
        c.hline(6, 17, 18, "w2")
        c.hline(6, 11, 18, "w3")
        c.hline(14, 19, 20, "w0")
        c.px(7, 20, "w0")
        c.px(15, 19, "w0")

        c.ellipse(11.5, 17.0, 2.8, 2.2, "g2")
        c.hline(10, 12, 16, "g4")
        c.px(10, 16, "g5")
        c.hline(10, 13, 18, "g1")
        c.px(11, 15, "e1")
        c.px(12, 15, "e0")

        for y in range(11, 16):
            sx = 11 + (sway if y <= 12 else 0)
            c.px(sx, y, "e2")
            c.px(sx + 1, y, "e1")

        lx_off = sway
        ly_off = 1 if sway == -1 else 0
        for y in range(7, 13):
            for x in range(4, 12):
                nx = (x - 7.5) / 3.8
                ny = (y - (9.8 + (x - 4) * 0.22)) / 2.2
                if nx * nx + ny * ny <= 1.0:
                    tx, ty = x + lx_off, y + ly_off
                    if y <= 8 and x <= 9:
                        c.px(tx, ty, "e4")
                    elif y <= 10:
                        c.px(tx, ty, "e3")
                    elif y == 11:
                        c.px(tx, ty, "e2")
                    else:
                        c.px(tx, ty, "e1")
        c.line(6 + lx_off, 9 + ly_off, 10 + lx_off, 11 + ly_off, "e1")

        rx_off = sway
        ry_off = 1 if sway == 1 else 0
        for y in range(5, 12):
            for x in range(12, 20):
                nx = (x - 15.8) / 3.8
                ny = (y - (8.8 - (x - 12) * 0.28)) / 2.3
                if nx * nx + ny * ny <= 1.0:
                    tx, ty = x + rx_off, y + ry_off
                    if y <= 7 and x >= 14:
                        c.px(tx, ty, "e4")
                    elif y <= 9:
                        c.px(tx, ty, "e3")
                    elif y == 10:
                        c.px(tx, ty, "e2")
                    else:
                        c.px(tx, ty, "e1")
        c.line(13 + rx_off, 10 + ry_off, 17 + rx_off, 7 + ry_off, "e1")

        c.px(11 + sway, 11, "g4")
        c.px(12 + sway, 10, "g5" if f % 2 == 0 else "g3")
        if dew_bright >= 1:
            c.px(16 + rx_off, 7 + ry_off, "wht" if dew_bright == 2 else "b4")

        c.outline("out_leaf", "e0")
        mx, my = mote
        if c.get(mx, my) is None:
            c.px(mx, my, "g5" if f % 2 == 1 else "g4")
        frames.append(c)
    return frames


def make_artifact_0_blank_page() -> list[PixelCanvas]:
    """#0 Trang Giấy Trắng — PASS (9/10) + subtle rustic Stardew deckle notch & warm lower fold."""
    frames: list[PixelCanvas] = []
    glint_pos = [-99, 14, 18, 22, 26, -99]
    for f in range(6):
        c = PixelCanvas(24, 24)
        for y in range(3, 21):
            for x in range(5, 19):
                if (x - 14) + (7 - y) > 4:
                    continue
                # Subtle rustic Stardew parchment deckle notch on left margin
                if x == 5 and y == 13:
                    continue
                if x == 5 or y == 3:
                    c.px(x, y, "p4")
                elif x == 18 or y == 20:
                    c.px(x, y, "p1")
                elif y >= 18 or x >= 17:
                    c.px(x, y, "p2")
                else:
                    c.px(x, y, "p3")

        for y in range(3, 8):
            for x in range(14, 19):
                if (x - 14) + (7 - y) == 4:
                    c.px(x, y, "p2")
                elif (x - 14) + (7 - y) < 4 and x >= 14 and y <= 7:
                    if x == 14 or y == 7:
                        c.px(x, y, "p1")
                    else:
                        c.px(x, y, "p4" if f in (2, 3) else "p2")
        c.hline(14, 17, 8, "p1")
        for ly in (9, 12, 15, 17):
            c.hline(8, 15 if ly != 17 else 12, ly, "p2")

        if glint_pos[f] > 0:
            c.apply_glint_band(glint_pos[f], {"p3", "p4"}, bright_tok="wht", soft_tok="p4")

        c.outline("out_parch", "p0")
        c.sparkle_plus(19, 4, 2 if f == 2 else (1 if f == 3 else 0), core="wht", arm="g5")
        frames.append(c)
    return frames


# ==============================================================================
# REDESIGNED GITHUB OCTOCAT LOGO (14x14 native @2x = 28x28, 6 frames — Option 2A)
# Standalone dark Stardew espresso Octocat silhouette on #FFD284 wood button!
# ==============================================================================

def make_github_14_octocat() -> list[PixelCanvas]:
    """
    6-frame 14x14 Standalone Stardew Espresso Octocat Silhouette (Option 2A — Redesigned):
      - Drops enclosing circle to reclaim +4px resolution for crisp GitHub proportions!
      - Protruding pointy cat ears (cols 3-4 & 9-10), wide chubby 10px head (cols 2-11),
        adorable warm-cream eyes that softly blink, and an unmistakable dark S-curved
        tentacle extending out left (cols 1-4) waving smoothly up & down!
      - Crisp pure-white sparkle floating cleanly in open top-right space (pops on #FFD284!).
      - Cols 0 & 13 strictly '.' -> ZERO horizontal edge bleed!
    """
    cmap = {
        "O": "gh_dark",    # #2D1318 deep warm espresso silhouette
        "R": "gh_rim",     # #5C2B2C subtle top-left Stardew wood-mahogany rim highlight
        "E": "p4",         # #FFF8E4 adorable bright cream eyes
        "e": "gh_eye_dim", # #E4C593 cute soft blink dash
        "W": "wht",        # #FFFFFF crisp floating star sparkle (pops clearly off #FFD284!)
    }
    raw_frames = [
        # f0: Rest — Iconic wide chubby-cheeked GitHub Octocat (12px head / 6px torso) + curled S-hook tentacle
        [
            "..............",
            "...RO....OR...",
            "...ROO..OOR...",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOEOOEOOOR.",
            ".ROOOEOOEOOOR.",
            "..ROOOOOOOOR..",
            "...OOOOOOOO...",
            ".O..OOOOOO....",
            "..OOOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
        # f1: Tentacle lifts in S-hook wave + tiny white sparkle dot appears top-right
        [
            "............W.",
            "...RO....OR...",
            "...ROO..OOR...",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOEOOEOOOR.",
            ".ROOOEOOEOOOR.",
            "..ROOOOOOOOR..",
            ".O.OOOOOOOO...",
            ".O.OOOOOOO....",
            "..OOOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
        # f2: Peak cheerful wave UP + crisp white 3x3 '+' star blooms cleanly top-right
        [
            "...........W..",
            "...RO....OWWW.",
            "...ROO..OORW..",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOEOOEOOOR.",
            ".ROOOEOOEOOOR.",
            ".O.ROOOOOOOR..",
            ".OOOOOOOOOO...",
            "...OOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
        # f3: Adorable friendly blink + tentacle mid-wave + white sparkle dot
        [
            "............W.",
            "...RO....OR...",
            "...ROO..OOR...",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOOOOOOOOR.",
            ".ROOOeOOeOOOR.",
            "..ROOOOOOOOR..",
            ".O.OOOOOOOO...",
            "..OOOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
        # f4: Eyes open cheerful + tentacle swings playfully DOWN in S-curve
        [
            "..............",
            "...RO....OR...",
            "...ROO..OOR...",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOEOOEOOOR.",
            ".ROOOEOOEOOOR.",
            "..ROOOOOOOOR..",
            "...OOOOOOOO...",
            "..O.OOOOOO....",
            ".OOOOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
        # f5: Tentacle curls smoothly back to iconic S-hook rest
        [
            "..............",
            "...RO....OR...",
            "...ROO..OOR...",
            "..RROOOOOOOR..",
            ".RROOOOOOOOOR.",
            ".ROOOEOOEOOOR.",
            ".ROOOEOOEOOOR.",
            "..ROOOOOOOOR..",
            "...OOOOOOOO...",
            ".OO.OOOOOO....",
            "..OOOOOOOO....",
            "....OOOOOO....",
            "....OOOOOO....",
            "..............",
        ],
    ]
    frames: list[PixelCanvas] = []
    for rows in raw_frames:
        assert len(rows) == 14 and all(len(r) == 14 for r in rows)
        assert all(r[0] == "." and r[-1] == "." for r in rows), "Horizontal edge touch in GH Octocat!"
        c = PixelCanvas(14, 14)
        c.stamp_rows(rows, cmap)
        frames.append(c)
    return frames


# ==============================================================================
# PIXELSRC COMPILATION, ZERO-BLEED VERIFICATION & 4x CONTACT SHEET
# ==============================================================================

def compile_pxl_animation(
    pxl_bin: str,
    name: str,
    frames: list[PixelCanvas],
    out_sheet: Path,
    scale: int = 1,
    static_out: Path | None = None,
) -> None:
    PXL_WORK_DIR.mkdir(parents=True, exist_ok=True)
    out_sheet.parent.mkdir(parents=True, exist_ok=True)

    used: set[str] = set()
    for fr in frames:
        used |= fr.used_tokens()
    pal_dict = {tok: PALETTE[tok] for tok in sorted(used)}

    objs: list[dict] = [{"type": "palette", "name": f"{name}_pal", "colors": pal_dict}]
    sprite_names: list[str] = []
    for i, fr in enumerate(frames):
        sname = f"{name}_f{i}"
        sprite_names.append(sname)
        objs.append(
            {
                "type": "sprite",
                "name": sname,
                "size": [fr.w, fr.h],
                "palette": f"{name}_pal",
                "regions": fr.to_regions(),
            }
        )
    objs.append(
        {
            "type": "animation",
            "name": f"{name}_anim",
            "frames": sprite_names,
            "duration": 220,
            "loop": True,
        }
    )

    pxl_path = PXL_WORK_DIR / f"{name}.pxl"
    pxl_path.write_text("\n".join(json.dumps(o, separators=(",", ":")) for o in objs) + "\n", encoding="utf-8")

    for cmd in (
        [pxl_bin, "validate", "--strict", str(pxl_path)],
        [pxl_bin, "render", str(pxl_path), "--animation", f"{name}_anim", "--spritesheet", "--scale", str(scale), "-o", str(out_sheet)],
    ):
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stdout}\n{res.stderr}")

    if static_out is not None:
        res = subprocess.run(
            [pxl_bin, "render", str(pxl_path), "--sprite", sprite_names[0], "--scale", str(scale), "-o", str(static_out)],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            raise RuntimeError(f"Static render failed for {name}: {res.stdout}\n{res.stderr}")


def verify_sheet(path: Path, expected_frames: int, expected_size: tuple[int, int]) -> tuple[int, int]:
    arr = np.array(Image.open(path).convert("RGBA"))
    h, w = arr.shape[:2]
    assert (w, h) == expected_size, f"{path.name}: expected {expected_size}, got {(w, h)}"
    fw = w // expected_frames
    bad = []
    uniq_colors: set[tuple[int, int, int]] = set()
    for i in range(expected_frames):
        sub = arr[:, i * fw : (i + 1) * fw, :]
        l_touch = int(np.sum(sub[:, 0, 3] > 0))
        r_touch = int(np.sum(sub[:, -1, 3] > 0))
        if l_touch or r_touch:
            bad.append(f"f{i}(L={l_touch},R={r_touch})")
        vis = sub[sub[:, :, 3] > 0][:, :3]
        for rgb in np.unique(vis, axis=0):
            uniq_colors.add((int(rgb[0]), int(rgb[1]), int(rgb[2])))
    assert not bad, f"Horizontal edge bleed in {path.name}: {bad}"
    assert (0, 0, 0) not in uniq_colors, f"Pure black pixel detected in {path.name}"
    return len(uniq_colors), fw


def render_contact_sheet(artifact_entries: list[tuple[str, str, Path]], github_sheet: Path) -> None:
    scale = 4
    cell = 24 * scale  # 96px
    pad = 10
    label_w = 185
    cols = 6
    rows = len(artifact_entries) + 1
    board_w = label_w + cols * (cell + pad) + pad * 2
    board_h = 44 + rows * (cell + pad) + pad * 2

    board = Image.new("RGBA", (board_w, board_h), (46, 25, 29, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 14), "BIT-NUMEROLOGY REVAMP v2 — 4x CONTACT SHEET (14 ARTIFACTS 24x24x6 + GITHUB 14x14x6)", fill=(255, 240, 186, 255))

    for r, (key, title, spath) in enumerate(artifact_entries):
        y = 44 + r * (cell + pad)
        draw.text((14, y + 36), f"#{key:>2s}  {title}", fill=(255, 229, 186, 255))
        sheet = Image.open(spath).convert("RGBA")
        for f in range(6):
            x = label_w + f * (cell + pad)
            draw.rectangle([x - 2, y - 2, x + cell + 1, y + cell + 1], fill=(214, 143, 84, 255), outline=(68, 18, 28, 255), width=2)
            crop = sheet.crop((f * 24, 0, (f + 1) * 24, 24)).resize((cell, cell), Image.Resampling.NEAREST)
            board.alpha_composite(crop, (x, y))

    ry = 44 + len(artifact_entries) * (cell + pad)
    draw.text((14, ry + 36), "GH   Octocat 14x14", fill=(255, 240, 186, 255))
    gh_sheet = Image.open(github_sheet).convert("RGBA")
    for f in range(6):
        x = label_w + f * (cell + pad)
        draw.rectangle([x - 2, ry - 2, x + cell + 1, ry + cell + 1], fill=(255, 210, 132, 255), outline=(68, 18, 28, 255), width=2)
        crop = gh_sheet.crop((f * 28, 0, (f + 1) * 28, 28)).resize((56, 56), Image.Resampling.NEAREST)
        board.alpha_composite(crop, (x + 20, ry + 20))

    CONTACT_SHEET_PATH.parent.mkdir(parents=True, exist_ok=True)
    board.convert("RGB").save(CONTACT_SHEET_PATH, "PNG")
    print(f"\nSaved polished 4x visual QA contact sheet -> {CONTACT_SHEET_PATH} ({board_w}x{board_h})")


def main() -> None:
    pxl_bin = find_pxl_binary()
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    artifact_builders: list[tuple[str, str, Iterable[PixelCanvas]]] = [
        ("1", "Dawn Torch", make_artifact_1_torch()),
        ("2", "Moon Mirror", make_artifact_2_moon_mirror()),
        ("3", "Golden Quill", make_artifact_3_golden_quill()),
        ("4", "Cornerstone", make_artifact_4_cornerstone()),
        ("5", "Wind Compass", make_artifact_5_compass()),
        ("6", "Hearth Lantern", make_artifact_6_hearth_lantern()),
        ("7", "Knowledge Lens", make_artifact_7_lens()),
        ("8", "Golden Scales", make_artifact_8_scales()),
        ("9", "Night Lighthouse", make_artifact_9_lighthouse()),
        ("10", "Sun Wheel", make_artifact_10_sun_wheel()),
        ("11", "Light Crystal", make_artifact_11_crystal()),
        ("22", "Royal Blueprint", make_artifact_22_blueprint()),
        ("33", "Hope Sprout", make_artifact_33_sprout()),
        ("0", "Blank Parchment", make_artifact_0_blank_page()),
    ]

    entries: list[tuple[str, str, Path]] = []
    print("Compiling polished 14 Stardew-style 24x24 x 6f artifacts via pixelsrc:")
    for key, title, frames_iter in artifact_builders:
        frames = list(frames_iter)
        out_path = ARTIFACTS_DIR / f"artifact-{key}-sheet.png"
        compile_pxl_animation(pxl_bin, f"artifact_{key}", frames, out_path, scale=1)
        n_colors, _ = verify_sheet(out_path, expected_frames=6, expected_size=(144, 24))
        size_kb = out_path.stat().st_size / 1024
        print(f"  #{key:>2s} {title:<18s} -> {out_path.name:<24s} 144x24 ({n_colors:2d} colors, {size_kb:4.2f} KB) bleed=ZERO")
        entries.append((key, title, out_path))

    print("\nCompiling redesigned 14x14 @2x x 6f GitHub Octocat via pixelsrc:")
    gh_frames = make_github_14_octocat()
    gh_sheet = PUBLIC_DIR / "icon-github-sheet.png"
    gh_static = PUBLIC_DIR / "icon-github.png"
    compile_pxl_animation(pxl_bin, "github_octocat_14", gh_frames, gh_sheet, scale=2, static_out=gh_static)
    n_gh_colors, _ = verify_sheet(gh_sheet, expected_frames=6, expected_size=(168, 28))
    print(f"  GH  Octocat 14x14      -> {gh_sheet.name:<24s} 168x28 ({n_gh_colors:2d} colors, {gh_sheet.stat().st_size / 1024:4.2f} KB) bleed=ZERO")

    render_contact_sheet(entries, gh_sheet)


if __name__ == "__main__":
    main()
