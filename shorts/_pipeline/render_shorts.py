"""
Hanok Magazine Vertical Shorts Renderer (1080x1920, 30fps, H.264 + AAC)
Optimized for both YouTube Shorts & Naver Clip safe zones.
Brand identity: 삼호건축기와 (먹색 #14120f · 금빛 #d9b37a · 한지색 #f5efe4 · 단청 #a8362a).
"""
import glob
import json
import math
import os
import subprocess
import sys
import wave
import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SHORTS_DIR = os.path.dirname(BASE_DIR)
REPO_DIR = os.path.dirname(SHORTS_DIR)
RAW_IMG_DIR = os.path.join(REPO_DIR, "public", "gallery_images")
FULL_IMG_DIR = os.path.join(REPO_DIR, "public", "img", "full")
TTS_DIR = os.path.join(BASE_DIR, "tts")
BGM_DIR = os.path.join(BASE_DIR, "bgm")
THUMB_DIR = os.path.join(SHORTS_DIR, "thumbnails")
CONFIG_PATH = os.path.join(BASE_DIR, "shorts_config.json")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

W, H = 1080, 1920
FPS = 30

# Brand Palette (RGB)
INK = (20, 18, 15)
INK_2 = (30, 27, 23)
PAPER = (245, 239, 228)
CLAY = (184, 135, 79)
GOLD = (217, 179, 122)
GOLD_BRIGHT = (242, 202, 133)
DAN = (168, 54, 42)
DAN_BRIGHT = (196, 69, 54)
MUTED = (205, 188, 162)

# Font paths
FONT_DIR = r"C:\Windows\Fonts"


def pick_font(candidates, size):
    for name in candidates:
        p = os.path.join(FONT_DIR, name)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.truetype(os.path.join(FONT_DIR, "malgunbd.ttf"), size)


FONTS = {
    "serif_title": pick_font(["NanumMyeongjoExtraBold.otf", "KoPubBatangBold.ttf"], 56),
    "serif_outro_brand": pick_font(["NanumMyeongjoExtraBold.otf", "KoPubBatangBold.ttf"], 66),
    "serif_outro_tag": pick_font(["NanumMyeongjoExtraBold.otf", "KoPubBatangBold.ttf"], 48),
    "serif_thumb": pick_font(["NanumMyeongjoExtraBold.otf", "KoPubBatangBold.ttf"], 72),
    "sans_bold_44": pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-dEb.ttf", "malgunbd.ttf"], 43),
    "sans_bold_32": pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-dEb.ttf", "malgunbd.ttf"], 32),
    "sans_bold_28": pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-cBd.ttf", "malgunbd.ttf"], 28),
    "sans_bold_25": pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-cBd.ttf", "malgunbd.ttf"], 25),
    "sans_bold_23": pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-cBd.ttf", "malgunbd.ttf"], 23),
    "sans_reg_26": pick_font(["Pretendard-Regular.ttf", "NanumSquareNeo-bRg.ttf", "malgun.ttf"], 26),
    "sans_reg_22": pick_font(["Pretendard-Regular.ttf", "NanumSquareNeo-bRg.ttf", "malgun.ttf"], 22),
    "num_phone": pick_font(["GmarketSansTTFBold.ttf", "Pretendard-Bold.ttf"], 66),
    "num_pill": pick_font(["GmarketSansTTFBold.ttf", "Pretendard-Bold.ttf"], 23),
}


def ease_in_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def ease_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def load_source_image(img_id: str) -> Image.Image:
    """Loads highest-resolution original JPG if available, else full webp (capped cleanly to 2400px wide for fast crisp warps)."""
    matches = glob.glob(os.path.join(RAW_IMG_DIR, f"{img_id}*"))
    path = matches[0] if matches else os.path.join(FULL_IMG_DIR, f"{img_id}.webp")
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if im.width > 2400:
        nh = int(round(im.height * (2400.0 / im.width)))
        im = im.resize((2400, nh), Image.LANCZOS)
    return im


def decode_audio_to_float(path: str, sr: int = 48000) -> np.ndarray:
    """Decodes MP3/WAV via ffmpeg into stereo float64 array [-1, 1]."""
    cmd = [
        FFMPEG, "-y", "-i", path,
        "-f", "s16le", "-acodec", "pcm_s16le", "-ac", "2", "-ar", str(sr),
        "pipe:1"
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    pcm = np.frombuffer(res.stdout, dtype=np.int16).astype(np.float64) / 32768.0
    return pcm.reshape(-1, 2)


def trim_silence(audio: np.ndarray, sr: int = 48000, thresh: float = 0.008, pad_s: float = 0.04) -> np.ndarray:
    """Trims excessive leading/trailing silence from TTS clips for snappy Shorts pacing."""
    mono = np.max(np.abs(audio), axis=1)
    idx = np.where(mono > thresh)[0]
    if len(idx) == 0:
        return audio
    pad = int(pad_s * sr)
    start = max(0, idx[0] - pad)
    end = min(len(audio), idx[-1] + pad)
    return audio[start:end]


def draw_sumaksae_logo(size: int, color=GOLD, center_color=CLAY) -> Image.Image:
    """Draws the exact 수막새 lotus tile mark from Logo.tsx with 4x supersampling."""
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx = cy = s / 2.0
    scale = s / 40.0

    # Outer ring r=18
    r1 = 18 * scale
    w1 = max(2, int(round(2.2 * scale)))
    d.ellipse((cx - r1, cy - r1, cx + r1, cy + r1), outline=(*color, 255), width=w1)

    # Inner dotted ring r=12.5 (16 crisp dots around circle)
    r2 = 12.5 * scale
    dot_r = 1.0 * scale
    for k in range(20):
        ang = 2 * math.pi * k / 20.0
        px = cx + r2 * math.cos(ang)
        py = cy + r2 * math.sin(ang)
        d.ellipse((px - dot_r, py - dot_r, px + dot_r, py + dot_r), fill=(*color, 210))

    # 4-petal lotus cross (vertical & horizontal pointed ovals matching SVG cubic paths)
    def petal_pts(vertical: bool):
        pts = []
        steps = 28
        for i in range(steps):
            u = i / float(steps) * 2 * math.pi
            # Lens shape: x = a*sin(u), y = b*cos(u) pinched at poles
            px = 2.6 * math.sin(u) * abs(math.sin(u)) ** 0.25
            py = 9.0 * math.cos(u)
            if not vertical:
                px, py = py, px
            pts.append((cx + px * scale, cy + py * scale))
        return pts

    d.polygon(petal_pts(True), fill=(*color, 255))
    d.polygon(petal_pts(False), fill=(*color, 255))

    # Center clay dot r=2.8
    r3 = 2.8 * scale
    d.ellipse((cx - r3, cy - r3, cx + r3, cy + r3), fill=(*center_color, 255))

    return img.resize((size, size), Image.LANCZOS)


def make_blurred_bg(im: Image.Image) -> np.ndarray:
    """Creates a lush dark ink-tinted bokeh background (1080x1920 RGB uint8)."""
    iw, ih = im.size
    target_ratio = W / H
    src_ratio = iw / ih
    if src_ratio > target_ratio:
        new_w = int(ih * target_ratio)
        left = (iw - new_w) // 2
        cropped = im.crop((left, 0, left + new_w, ih))
    else:
        new_h = int(iw / target_ratio)
        top = (ih - new_h) // 2
        cropped = im.crop((0, top, iw, top + new_h))

    # Fast ultra-creamy bokeh via 1/6 scale Gaussian blur + smooth upscale
    small = np.array(cropped.resize((180, 320), Image.BILINEAR), dtype=np.uint8)
    small = cv2.GaussianBlur(small, (0, 0), sigmaX=9.5, sigmaY=9.5)
    bg = cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)

    # Warm dark ink wash + top/bottom luxury vignette
    ink_arr = np.array(INK, dtype=np.float32)[None, None, :]
    y_norm = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    # Stronger ink at top (header) and bottom (subtitles/safe zone), slightly brighter behind card
    alpha = 0.62 + 0.24 * np.clip((0.26 - y_norm) / 0.26, 0.0, 1.0) + 0.24 * np.clip((y_norm - 0.60) / 0.40, 0.0, 1.0)
    alpha = np.clip(alpha, 0.56, 0.88)[:, :, None]
    out = bg * (1.0 - alpha) + ink_arr * alpha

    # Subtle side vignette
    x_norm = np.abs(np.linspace(-1.0, 1.0, W, dtype=np.float32))[None, :, None]
    out *= (1.0 - 0.14 * (x_norm ** 2))
    return np.clip(out, 0, 255).astype(np.uint8)


def make_rounded_mask(w: int, h: int, radius: int) -> np.ndarray:
    """Returns float32 anti-aliased rounded mask [0..1] of shape (h, w, 1)."""
    scale = 4
    m = Image.new("L", (w * scale, h * scale), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((0, 0, w * scale - 1, h * scale - 1), radius=radius * scale, fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    return (np.array(m, dtype=np.float32) / 255.0)[:, :, None]


def draw_text_with_accent(draw: ImageDraw.ImageDraw, text: str, cx: int, y: int, font, base_color, accent: str, accent_color, shadow=True):
    """Draws centered single line of text, highlighting `accent` substring in `accent_color`."""
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    x = cx - tw // 2

    if accent and accent in text:
        idx = text.index(accent)
        parts = [
            (text[:idx], base_color),
            (accent, accent_color),
            (text[idx + len(accent):], base_color),
        ]
    else:
        parts = [(text, base_color)]

    cur_x = x
    for seg, col in parts:
        if not seg:
            continue
        if shadow:
            draw.text((cur_x + 2, y + 3), seg, font=font, fill=(0, 0, 0, 175))
        draw.text((cur_x, y), seg, font=font, fill=(*col, 255))
        seg_w = draw.textlength(seg, font=font)
        cur_x += seg_w


def build_static_header_footer_overlay(ep: dict, brand: dict, card_box: tuple) -> Image.Image:
    """Pre-renders static crisp RGBA editorial header, card shadow/frame border, and bottom brand anchor."""
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)

    # Subtle vertical editorial framing hairlines on edges
    d.line([(28, 128), (28, 1595)], fill=(*GOLD, 32), width=1)
    d.line([(W - 28, 128), (W - 28, 1595)], fill=(*GOLD, 32), width=1)

    # 1. Eyebrow Row (y = 148)
    logo_sm = draw_sumaksae_logo(34)
    p1 = f"  {brand['name']}"
    p2 = f"  ·  {ep['eyebrow']}"
    eb_font = FONTS["sans_bold_25"]
    eb_w = int(d.textlength(p1 + p2, font=eb_font))
    total_eb_w = 34 + eb_w
    ex = (W - total_eb_w) // 2
    overlay.alpha_composite(logo_sm, (ex, 146))
    tx = ex + 34
    d.text((tx + 1, 150 + 2), p1 + p2, font=eb_font, fill=(0, 0, 0, 160))
    d.text((tx, 150), p1, font=eb_font, fill=(*GOLD_BRIGHT, 255))
    tx += d.textlength(p1, font=eb_font)
    d.text((tx, 150), p2, font=eb_font, fill=(*PAPER, 225))

    # 2. Main 2-Line Hook Title (y = 204, 276)
    draw_text_with_accent(
        d, ep["title_line1"], W // 2, 204, FONTS["serif_title"],
        PAPER, ep.get("title_accent", ""), GOLD_BRIGHT, shadow=True
    )
    draw_text_with_accent(
        d, ep["title_line2"], W // 2, 274, FONTS["serif_title"],
        PAPER, ep.get("title_accent", ""), GOLD_BRIGHT, shadow=True
    )

    # 3. Gold Hairline + Meta (y = 356)
    meta_font = FONTS["sans_reg_22"]
    meta_txt = ep["meta"]
    mw = int(d.textlength(meta_txt, font=meta_font))
    mx = (W - mw) // 2
    d.text((mx, 355), meta_txt, font=meta_font, fill=(*MUTED, 235))
    line_y = 368
    d.line([(mx - 62, line_y), (mx - 18, line_y)], fill=(*GOLD, 165), width=2)
    d.line([(mx + mw + 18, line_y), (mx + mw + 62, line_y)], fill=(*GOLD, 165), width=2)

    # 4. Card drop shadow (rendered on separate layer and blurred)
    cx, cy, cw, ch = card_box
    shadow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow_layer)
    sd.rounded_rectangle((cx - 4, cy + 12, cx + cw + 4, cy + ch + 18), radius=28, fill=(0, 0, 0, 165))
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(18))
    overlay = Image.alpha_composite(shadow_layer, overlay)

    # 5. Bottom Brand Anchor (y = 1528 — safely above 320px Shorts/Clip bottom UI)
    d = ImageDraw.Draw(overlay)
    anchor_font = FONTS["sans_bold_25"]
    atxt = brand["anchor"]
    aw = int(d.textlength(atxt, font=anchor_font))
    ax = (W - aw) // 2
    # Subtle thin divider line above anchor
    d.line([(W // 2 - 220, 1514), (W // 2 + 220, 1514)], fill=(*GOLD, 85), width=1)
    d.text((ax + 1, 1530 + 2), atxt, font=anchor_font, fill=(0, 0, 0, 175))
    d.text((ax, 1530), atxt, font=anchor_font, fill=(*GOLD, 238))

    return overlay


def build_card_border_overlay(card_box: tuple) -> Image.Image:
    """Crisp thin gold border drawn OVER the pasted photo card."""
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    cx, cy, cw, ch = card_box
    d.rounded_rectangle((cx, cy, cx + cw, cy + ch), radius=26, outline=(*GOLD, 175), width=3)
    d.rounded_rectangle((cx + 3, cy + 3, cx + cw - 3, cy + ch - 3), radius=23, outline=(255, 255, 255, 40), width=1)
    return overlay


def build_scene_hud_overlay(badge: str, idx: int, total: int, caption: str, accent: str, card_box: tuple) -> Image.Image:
    """Pre-renders per-scene badge pill, step counter, and glass subtitle card (RGBA)."""
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    cx, cy, cw, ch = card_box

    # A. Top-left scene step badge inside photo card
    b_font = FONTS["sans_bold_25"]
    bw = int(d.textlength(badge, font=b_font))
    px1, py1 = cx + 22, cy + 22
    pill_w = bw + 54
    pill_h = 46
    d.rounded_rectangle((px1, py1, px1 + pill_w, py1 + pill_h), radius=23, fill=(18, 16, 13, 205), outline=(*GOLD, 180), width=2)
    # Dancheong red accent dot
    d.ellipse((px1 + 16, py1 + 17, px1 + 28, py1 + 29), fill=(*DAN_BRIGHT, 255))
    d.text((px1 + 38, py1 + 9), badge, font=b_font, fill=(*PAPER, 255))

    # B. Top-right step counter pill inside photo card (e.g. 01 / 07)
    cnt_txt = f"{idx:02d} / {total:02d}"
    c_font = FONTS["num_pill"]
    cw_txt = int(d.textlength(cnt_txt, font=c_font))
    cpw = cw_txt + 32
    cpx1 = cx + cw - cpw - 22
    d.rounded_rectangle((cpx1, py1, cpx1 + cpw, py1 + pill_h), radius=23, fill=(18, 16, 13, 190), outline=(*GOLD, 130), width=1)
    d.text((cpx1 + 16, py1 + 12), cnt_txt, font=c_font, fill=(*GOLD_BRIGHT, 255))

    # C. Synchronized Subtitle Glass Card (Safe zone: y = 1230..1460, horizontally clear of right-side icons!)
    lines = caption.split("\n")
    s_size = 43
    s_font = FONTS["sans_bold_44"]
    max_lw = max(int(d.textlength(ln, font=s_font)) for ln in lines)
    while max_lw > 776 and s_size > 34:
        s_size -= 2
        s_font = pick_font(["Pretendard-Bold.ttf", "NanumSquareNeo-dEb.ttf", "malgunbd.ttf"], s_size)
        max_lw = max(int(d.textlength(ln, font=s_font)) for ln in lines)
    line_h = int(round(s_size * 1.40))
    # Center symmetrically at W//2, shifting slightly left only if a wide caption would enter Shorts/Clip right icons (x > 936)
    sub_cx = W // 2
    box_w = min(856, max(540, max_lw + 76))
    box_h = len(lines) * line_h + 52
    # Place vertically centered in the space between progress bar (cy+ch+45) and anchor (1505)
    zone_top = cy + ch + 46
    zone_bot = 1495
    box_y = zone_top + (zone_bot - zone_top - box_h) // 2
    box_x = sub_cx - box_w // 2
    if box_x + box_w > 936:
        box_x = 936 - box_w
        sub_cx = box_x + box_w // 2

    # Soft shadow for subtitle box
    d.rounded_rectangle((box_x + 3, box_y + 8, box_x + box_w + 3, box_y + box_h + 8), radius=22, fill=(0, 0, 0, 120))
    # Main dark ink glass card
    d.rounded_rectangle((box_x, box_y, box_x + box_w, box_y + box_h), radius=22, fill=(18, 16, 13, 212), outline=(*GOLD, 125), width=2)
    # Thin gold accent bar centered along top edge of subtitle card
    bar_w = 110
    d.rounded_rectangle((sub_cx - bar_w // 2, box_y - 2, sub_cx + bar_w // 2, box_y + 4), radius=3, fill=(*GOLD_BRIGHT, 255))

    ty = box_y + 26
    for ln in lines:
        draw_text_with_accent(d, ln, sub_cx, ty, s_font, PAPER, accent, GOLD_BRIGHT, shadow=True)
        ty += line_h

    return overlay


def build_outro_frame(outro_bg_im: Image.Image, brand: dict) -> np.ndarray:
    """Builds the high-impact luxury Outro CTA frame (1080x1920 RGB uint8)."""
    bg = make_blurred_bg(outro_bg_im).astype(np.float32)
    # Extra deep ink wash for calm elegance
    ink_arr = np.array(INK, dtype=np.float32)[None, None, :]
    bg = bg * 0.62 + ink_arr * 0.38

    # Subtle radial warm golden glow behind center emblem
    yy, xx = np.mgrid[0:H, 0:W]
    dist = np.sqrt(((xx - W / 2.0) / 480.0) ** 2 + ((yy - 760.0) / 560.0) ** 2)
    glow = np.clip(1.0 - dist, 0.0, 1.0) ** 2.2
    gold_glow = np.array([217, 179, 122], dtype=np.float32)[None, None, :]
    bg = np.clip(bg + glow[:, :, None] * gold_glow * 0.14, 0, 255).astype(np.uint8)

    canvas = Image.fromarray(bg).convert("RGBA")
    d = ImageDraw.Draw(canvas)

    # Decorative thin frame inside safe zone
    d.rounded_rectangle((56, 220, W - 56, 1575), radius=34, outline=(*GOLD, 90), width=2)
    d.rounded_rectangle((70, 234, W - 70, 1561), radius=26, outline=(*GOLD, 42), width=1)

    # Large 수막새 lotus emblem
    logo_lg = draw_sumaksae_logo(136)
    canvas.alpha_composite(logo_lg, (W // 2 - 68, 355))

    # Vertical gold hairline
    d.line([(W // 2, 520), (W // 2, 578)], fill=(*GOLD, 180), width=2)

    # Poetic Tagline
    draw_text_with_accent(d, brand["tagline_1"], W // 2, 608, FONTS["serif_outro_tag"], PAPER, "", GOLD_BRIGHT)
    draw_text_with_accent(d, brand["tagline_2"], W // 2, 678, FONTS["serif_outro_tag"], PAPER, "백 년의 지붕", GOLD_BRIGHT)

    # Brand Name + English sub
    draw_text_with_accent(d, brand["name"], W // 2, 810, FONTS["serif_outro_brand"], PAPER, "", GOLD_BRIGHT)
    en_txt = "S A M H O   R O O F   T I L E"
    en_font = FONTS["sans_reg_22"]
    en_w = int(d.textlength(en_txt, font=en_font))
    d.text(((W - en_w) // 2, 898), en_txt, font=en_font, fill=(*GOLD, 230))

    # Horizontal divider
    d.line([(W // 2 - 180, 962), (W // 2 + 180, 962)], fill=(*GOLD, 110), width=2)

    # Red Dancheong CTA Pill
    cta_txt = brand["cta_pill"]
    cta_font = FONTS["sans_bold_32"]
    cw = int(d.textlength(cta_txt, font=cta_font))
    pw = cw + 88
    ph = 76
    px = (W - pw) // 2
    py = 1020
    d.rounded_rectangle((px, py + 6, px + pw, py + ph + 6), radius=38, fill=(0, 0, 0, 120))
    d.rounded_rectangle((px, py, px + pw, py + ph), radius=38, fill=(*DAN, 255), outline=(*GOLD, 190), width=2)
    d.text((px + 44, py + 20), cta_txt, font=cta_font, fill=(*PAPER, 255))

    # Huge ultra-crisp Phone Number
    ph_txt = brand["phone"]
    ph_font = FONTS["num_phone"]
    phw = int(d.textlength(ph_txt, font=ph_font))
    phx = (W - phw) // 2
    d.text((phx + 2, 1152 + 3), ph_txt, font=ph_font, fill=(0, 0, 0, 170))
    d.text((phx, 1152), ph_txt, font=ph_font, fill=(*GOLD_BRIGHT, 255))

    # Sub prompt
    sub_txt = brand["cta_sub"]
    sub_font = FONTS["sans_reg_26"]
    sw = int(d.textlength(sub_txt, font=sub_font))
    d.text(((W - sw) // 2, 1272), sub_txt, font=sub_font, fill=(*PAPER, 215))

    # Service tags row
    tags = "한식그을림기와 · 건식기와 · 청기와 · 지붕누수 보수"
    t_font = FONTS["sans_reg_22"]
    tw = int(d.textlength(tags, font=t_font))
    d.text(((W - tw) // 2, 1360), tags, font=t_font, fill=(*MUTED, 215))

    return np.array(canvas.convert("RGB"), dtype=np.uint8)


def render_ken_burns_crop(im_np: np.ndarray, card_w: int, card_h: int, progress: float, motion: str, scene: dict) -> np.ndarray:
    """
    Computes smooth sub-pixel Ken Burns crop of source photo (H, W, 3) into (card_h, card_w, 3)
    while preserving nearly 100% of the landscape frame (or custom detail focus crop for 2-photo posts).
    """
    ih, iw = im_np.shape[:2]
    t = ease_in_out(progress)
    card_ratio = card_w / float(card_h)

    if motion == "custom_crop":
        cs = scene["crop_start"]  # [x1, y1, x2, y2] normalized
        ce = scene["crop_end"]
        x1 = (cs[0] + (ce[0] - cs[0]) * t) * iw
        y1 = (cs[1] + (ce[1] - cs[1]) * t) * ih
        x2 = (cs[2] + (ce[2] - cs[2]) * t) * iw
        y2 = (cs[3] + (ce[3] - cs[3]) * t) * ih
        # Adjust box to exact card aspect ratio around its center
        bcx = 0.5 * (x1 + x2)
        bcy = 0.5 * (y1 + y2)
        bw = x2 - x1
        bh = y2 - y1
        if bw / bh > card_ratio:
            bh = bw / card_ratio
        else:
            bw = bh * card_ratio
        bw = min(bw, iw)
        bh = min(bh, ih)
        x1 = np.clip(bcx - bw / 2.0, 0, iw - bw)
        y1 = np.clip(bcy - bh / 2.0, 0, ih - bh)
        x2 = x1 + bw
        y2 = y1 + bh
    else:
        # Base maximal crop fitting card_ratio inside source image
        if (iw / float(ih)) >= card_ratio:
            base_h = float(ih)
            base_w = base_h * card_ratio
        else:
            base_w = float(iw)
            base_h = base_w / card_ratio

        if motion == "zoom_in":
            scale = 1.00 - 0.065 * t  # window shrinks -> image zooms IN gently 1.00x -> 1.07x
            cw = base_w * scale
            ch = base_h * scale
            cx = iw * 0.5
            cy = ih * 0.5
        elif motion == "zoom_out":
            scale = 0.935 + 0.065 * t  # zooms OUT gently 1.07x -> 1.00x
            cw = base_w * scale
            ch = base_h * scale
            cx = iw * 0.5
            cy = ih * 0.5
        elif motion == "pan_right":
            scale = 0.93
            cw = base_w * scale
            ch = base_h * scale
            margin_x = (iw - cw) * 0.5
            cx = iw * 0.5 - margin_x * 0.85 + (margin_x * 1.70) * t
            cy = ih * 0.5
        elif motion == "pan_left":
            scale = 0.93
            cw = base_w * scale
            ch = base_h * scale
            margin_x = (iw - cw) * 0.5
            cx = iw * 0.5 + margin_x * 0.85 - (margin_x * 1.70) * t
            cy = ih * 0.5
        else:
            cw, ch = base_w, base_h
            cx, cy = iw * 0.5, ih * 0.5

        x1 = np.clip(cx - cw / 2.0, 0, iw - cw)
        y1 = np.clip(cy - ch / 2.0, 0, ih - ch)
        x2 = x1 + cw
        y2 = y1 + ch

    # Sub-pixel affine warp directly to (card_w, card_h) — silky smooth, zero integer jitter!
    sx = card_w / (x2 - x1)
    sy = card_h / (y2 - y1)
    M = np.array([
        [sx, 0.0, -x1 * sx],
        [0.0, sy, -y1 * sy]
    ], dtype=np.float32)
    return cv2.warpAffine(im_np, M, (card_w, card_h), flags=cv2.INTER_AREA if sx < 1.0 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def composite_rgba(base_rgb: np.ndarray, overlay_rgba: np.ndarray, alpha_scale: float = 1.0, y_offset: int = 0) -> np.ndarray:
    """Fast vectorized RGBA alpha-compositing onto uint8 RGB image."""
    if alpha_scale <= 0.001:
        return base_rgb
    h, w = base_rgb.shape[:2]
    if y_offset == 0:
        ov_rgb = overlay_rgba[:, :, :3].astype(np.float32)
        a = (overlay_rgba[:, :, 3:4].astype(np.float32) / 255.0) * alpha_scale
        out = base_rgb.astype(np.float32) * (1.0 - a) + ov_rgb * a
        return np.clip(out, 0, 255).astype(np.uint8)
    else:
        out = base_rgb.copy()
        src_y0 = max(0, -y_offset)
        src_y1 = min(h, h - y_offset)
        dst_y0 = max(0, y_offset)
        dst_y1 = min(h, h + y_offset)
        if dst_y1 <= dst_y0:
            return out
        ov_rgb = overlay_rgba[src_y0:src_y1, :, :3].astype(np.float32)
        a = (overlay_rgba[src_y0:src_y1, :, 3:4].astype(np.float32) / 255.0) * alpha_scale
        blended = out[dst_y0:dst_y1].astype(np.float32) * (1.0 - a) + ov_rgb * a
        out[dst_y0:dst_y1] = np.clip(blended, 0, 255).astype(np.uint8)
        return out


def draw_segmented_progress(frame: np.ndarray, card_box: tuple, n_scenes: int, cur_idx: int, scene_progress: float):
    """Draws sleek editorial segmented progress bar directly below the photo card."""
    cx, cy, cw, ch = card_box
    bar_y = cy + ch + 20
    bar_h = 6
    gap = 10
    seg_w = (cw - gap * (n_scenes - 1)) / float(n_scenes)

    for i in range(n_scenes):
        x0 = int(round(cx + i * (seg_w + gap)))
        x1 = int(round(x0 + seg_w))
        # Track background
        cv2.rectangle(frame, (x0, bar_y), (x1, bar_y + bar_h), (68, 60, 50), -1)
        if i < cur_idx:
            cv2.rectangle(frame, (x0, bar_y), (x1, bar_y + bar_h), GOLD, -1)
        elif i == cur_idx:
            fill_x = int(round(x0 + seg_w * max(0.0, min(1.0, scene_progress))))
            if fill_x > x0:
                cv2.rectangle(frame, (x0, bar_y), (fill_x, bar_y + bar_h), GOLD_BRIGHT, -1)


def save_cover_thumbnail(ep: dict, brand: dict, thumb_im: Image.Image, out_path: str):
    """Generates a magazine-grade 1080x1920 cover thumbnail for Naver Clip & YouTube Shorts."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bg = make_blurred_bg(thumb_im)
    canvas = Image.fromarray(bg).convert("RGBA")
    d = ImageDraw.Draw(canvas)

    # Full-width hero photo in center
    card_w, card_h = 1004, 753
    cx = (W - card_w) // 2
    cy = 480
    im_np = np.array(thumb_im, dtype=np.uint8)
    crop = render_ken_burns_crop(im_np, card_w, card_h, 0.5, "zoom_in", {})
    mask = make_rounded_mask(card_w, card_h, 28)

    # Drop shadow
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((cx - 4, cy + 14, cx + card_w + 4, cy + card_h + 22), radius=30, fill=(0, 0, 0, 175))
    sh = sh.filter(ImageFilter.GaussianBlur(20))
    canvas = Image.alpha_composite(canvas, sh)

    # Paste rounded photo
    base_np = np.array(canvas.convert("RGB"), dtype=np.uint8)
    roi = base_np[cy:cy + card_h, cx:cx + card_w].astype(np.float32)
    base_np[cy:cy + card_h, cx:cx + card_w] = np.clip(roi * (1.0 - mask) + crop.astype(np.float32) * mask, 0, 255).astype(np.uint8)
    canvas = Image.fromarray(base_np).convert("RGBA")
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((cx, cy, cx + card_w, cy + card_h), radius=28, outline=(*GOLD_BRIGHT, 210), width=4)

    # Top brand mark + badge
    logo = draw_sumaksae_logo(50)
    canvas.alpha_composite(logo, (W // 2 - 25, 165))
    eb = f"{brand['name']}  ·  {ep['eyebrow']}"
    ebw = int(d.textlength(eb, font=FONTS["sans_bold_28"]))
    d.text(((W - ebw) // 2, 232), eb, font=FONTS["sans_bold_28"], fill=(*GOLD_BRIGHT, 255))

    # Big cover hook headline
    hook_lines = ep["thumb_hook"].split("\n")
    hy = 290
    for idx_l, hl in enumerate(hook_lines):
        col = GOLD_BRIGHT if idx_l == len(hook_lines) - 1 else PAPER
        draw_text_with_accent(d, hl, W // 2, hy, FONTS["serif_thumb"], col, "", GOLD_BRIGHT, shadow=True)
        hy += 86

    # Bottom bold tagline strip
    d.rounded_rectangle((170, 1300, W - 170, 1384), radius=42, fill=(*DAN, 245), outline=(*GOLD, 195), width=2)
    bt = "기와 한길 장인 한식기와 시공 기록"
    btw = int(d.textlength(bt, font=FONTS["sans_bold_32"]))
    d.text(((W - btw) // 2, 1323), bt, font=FONTS["sans_bold_32"], fill=(*PAPER, 255))

    # Phone line
    pt = f"무료 견적  {brand['phone']}"
    ptw = int(d.textlength(pt, font=FONTS["sans_bold_32"]))
    d.text(((W - ptw) // 2, 1425), pt, font=FONTS["sans_bold_32"], fill=(*GOLD_BRIGHT, 255))

    canvas.convert("RGB").save(out_path, quality=94)


def build_master_audio(ep: dict, tts_ep_dir: str, out_wav: str):
    """
    Assembles exact frame-synced voice track + gently ducked BGM track into 48kHz stereo WAV.
    Returns scene_timings: list of (start_s, end_s) for each scene, plus (outro_start_s, total_s).
    """
    sr = 48000
    lead_in = 0.22
    inter_pause = 0.28
    pre_outro_pause = 0.32
    outro_tail = 0.85

    voice_segments = []
    scene_timings = []
    cursor = lead_in

    for idx, _sc in enumerate(ep["scenes"], start=1):
        mp3_path = os.path.join(tts_ep_dir, f"scene_{idx:02d}.mp3")
        raw = decode_audio_to_float(mp3_path, sr=sr)
        trimmed = trim_silence(raw, sr=sr, thresh=0.008, pad_s=0.05)
        dur = len(trimmed) / float(sr)
        # Ensure minimum visual readability of 2.6s per scene
        slot_dur = max(dur + inter_pause, 2.75)
        scene_start = cursor - (lead_in if idx == 1 else inter_pause * 0.4)
        scene_end = cursor + slot_dur - (inter_pause * 0.4)
        voice_segments.append((cursor, trimmed))
        scene_timings.append((max(0.0, scene_start), scene_end))
        cursor += slot_dur

    # Outro
    outro_mp3 = os.path.join(tts_ep_dir, "outro.mp3")
    outro_raw = decode_audio_to_float(outro_mp3, sr=sr)
    outro_trimmed = trim_silence(outro_raw, sr=sr, thresh=0.008, pad_s=0.05)
    outro_dur = len(outro_trimmed) / float(sr)

    outro_start = scene_timings[-1][1]
    voice_outro_start = outro_start + pre_outro_pause
    voice_segments.append((voice_outro_start, outro_trimmed))
    total_s = max(voice_outro_start + outro_dur + outro_tail, outro_start + 3.6)

    n_total = int(math.ceil(total_s * sr))
    voice_track = np.zeros((n_total, 2), dtype=np.float64)
    speech_env = np.zeros(n_total, dtype=np.float64)

    for st, seg in voice_segments:
        i0 = int(round(st * sr))
        i1 = min(n_total, i0 + len(seg))
        if i1 > i0:
            voice_track[i0:i1] += seg[:i1 - i0]
            speech_env[i0:i1] = 1.0

    # Normalize voice track gently so peak ~0.82 (-1.7 dBFS), clear broadcast presence
    v_rms = np.sqrt(np.mean(voice_track[speech_env > 0.5] ** 2)) + 1e-9
    target_voice_rms = 0.19  # ~ -14.4 dBFS RMS while speaking
    v_gain = min(2.2, target_voice_rms / v_rms)
    voice_track = np.tanh(voice_track * v_gain * 1.05) / 1.05

    # Load matching BGM track and tile/trim to n_total
    bgm_path = os.path.join(BGM_DIR, f"bgm_{ep['bgm_style']}.wav")
    bgm = decode_audio_to_float(bgm_path, sr=sr)
    if len(bgm) < n_total:
        reps = int(math.ceil(n_total / float(len(bgm))))
        bgm = np.tile(bgm, (reps, 1))[:n_total]
    else:
        bgm = bgm[:n_total]

    # Normalize BGM base RMS, then smooth sidechain duck under speech
    b_rms = np.sqrt(np.mean(bgm ** 2)) + 1e-9
    bgm = bgm * (0.085 / b_rms)

    # Smooth speech envelope (0.35s box filter in O(N) via cumsum — 10,000x faster than np.convolve!)
    win = int(0.35 * sr)
    pad_l = win // 2
    pad_r = win - pad_l
    padded = np.pad(speech_env, (pad_l, pad_r), mode="edge")
    cs = np.cumsum(np.insert(padded, 0, 0.0))
    smooth_speech = (cs[win:] - cs[:-win]) / float(win)
    smooth_speech = smooth_speech[:n_total]
    # Duck to 0.42x (~ -29 dBFS) during narration, swell gently to 0.85x on pauses & outro tail
    duck_gain = 0.85 - 0.43 * np.clip(smooth_speech, 0.0, 1.0)
    bgm *= duck_gain[:, None]

    # Gentle intro fade-in (0.5s) and graceful outro fade-out (2.0s)
    fi = min(int(0.5 * sr), n_total // 4)
    fo = min(int(2.0 * sr), n_total // 3)
    bgm[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    bgm[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    mixed = voice_track + bgm
    # Final safety peak ceiling (-1.0 dBFS)
    peak = np.max(np.abs(mixed)) + 1e-9
    if peak > 0.89:
        mixed = mixed * (0.89 / peak)

    pcm = np.clip(mixed * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

    return scene_timings, outro_start, total_s


def render_episode(ep: dict, brand: dict):
    ep_id = ep["id"]
    print(f"\n=== Rendering EP.{ep_id}: {ep['filename']} ===")
    tts_ep_dir = os.path.join(TTS_DIR, f"ep{ep_id}")
    tmp_audio = os.path.join(BASE_DIR, f"_tmp_audio_ep{ep_id}.wav")
    out_mp4 = os.path.join(SHORTS_DIR, ep["filename"])
    thumb_path = os.path.join(THUMB_DIR, ep["filename"].replace(".mp4", "_thumb.jpg"))

    # 1. Master audio & exact scene timings
    scene_timings, outro_start, total_s = build_master_audio(ep, tts_ep_dir, tmp_audio)
    total_frames = int(math.ceil(total_s * FPS))
    print(f"  Duration: {total_s:.2f}s ({total_frames} frames, {len(ep['scenes'])} scenes + outro)")

    # 2. Load images & pick optimal card box preserving full landscape ratio
    loaded_ims = {}
    for sc in ep["scenes"]:
        if sc["img"] not in loaded_ims:
            loaded_ims[sc["img"]] = load_source_image(sc["img"])
    for extra_id in (ep["outro_bg"], ep["thumb_img"]):
        if extra_id not in loaded_ims:
            loaded_ims[extra_id] = load_source_image(extra_id)

    # Generate high-res Cover Thumbnail
    save_cover_thumbnail(ep, brand, loaded_ims[ep["thumb_img"]], thumb_path)
    print(f"  [OK] Cover thumbnail saved: {os.path.basename(thumb_path)}")

    # Check primary aspect ratio of episode photos (16:9 drone vs 4:3 standard)
    first_im = loaded_ims[ep["scenes"][0]["img"]]
    aspect = first_im.width / float(first_im.height)
    card_w = 1004
    if aspect > 1.65:
        # 16:9 drone shots -> 1004 x 596 (preserves >95% width, dramatic wide showcase)
        card_h = 596
        card_y = 468
    else:
        # 4:3 shots -> exact 1004 x 753 (100% full landscape preserved!)
        card_h = 753
        card_y = 424
    card_x = (W - card_w) // 2
    card_box = (card_x, card_y, card_w, card_h)

    # Precompute static assets
    static_overlay = np.array(build_static_header_footer_overlay(ep, brand, card_box), dtype=np.uint8)
    border_rgba = np.array(build_card_border_overlay(card_box), dtype=np.uint8)
    # Crop border overlay strictly to card region for speed
    bx0, by0 = max(0, card_x - 4), max(0, card_y - 4)
    bx1, by1 = min(W, card_x + card_w + 4), min(H, card_y + card_h + 4)
    border_roi_rgb = border_rgba[by0:by1, bx0:bx1, :3].astype(np.float32)
    border_roi_a = border_rgba[by0:by1, bx0:bx1, 3:4].astype(np.float32) / 255.0

    card_mask = make_rounded_mask(card_w, card_h, 26)
    outro_frame = build_outro_frame(loaded_ims[ep["outro_bg"]], brand)

    # Precompute per-scene blurred backgrounds (with static header/footer baked!), numpy arrays, and HUD overlays
    scene_assets = []
    n_scenes = len(ep["scenes"])
    for idx, sc in enumerate(ep["scenes"], start=1):
        im = loaded_ims[sc["img"]]
        im_np = np.array(im, dtype=np.uint8)
        bg_baked = composite_rgba(make_blurred_bg(im), static_overlay)
        hud_rgba = np.array(build_scene_hud_overlay(sc["badge"], idx, n_scenes, sc["caption"], sc.get("accent", ""), card_box), dtype=np.uint8)
        # Split HUD into 2 tight vertical ROIs (top badge pills + bottom subtitle card) so compositing is super fast
        mid_y = card_y + card_h
        hud_rois = []
        for r0, r1 in [(card_y, card_y + 100), (mid_y + 25, 1515)]:
            sub_a = hud_rgba[r0:r1, :, 3]
            nz = np.where(sub_a.max(axis=1) > 0)[0]
            if len(nz) > 0:
                y0 = r0 + int(nz[0])
                y1 = r0 + int(nz[-1]) + 1
                hud_rois.append((y0, y1, hud_rgba[y0:y1, :, :3].astype(np.float32), hud_rgba[y0:y1, :, 3:4].astype(np.float32) / 255.0))
        scene_assets.append({
            "scene": sc,
            "im_np": im_np,
            "bg_baked": bg_baked,
            "hud_rois": hud_rois,
            "start": scene_timings[idx - 1][0],
            "end": scene_timings[idx - 1][1],
        })

    # Helper to render a single scene frame at time t_s
    def render_scene_frame(s_idx: int, t_s: float) -> np.ndarray:
        sa = scene_assets[s_idx]
        dur = max(0.1, sa["end"] - sa["start"])
        prog = np.clip((t_s - sa["start"]) / dur, 0.0, 1.0)

        frame = sa["bg_baked"].copy()

        # Render Ken Burns landscape photo inside rounded card
        crop = render_ken_burns_crop(sa["im_np"], card_w, card_h, prog, sa["scene"]["motion"], sa["scene"])
        roi = frame[card_y:card_y + card_h, card_x:card_x + card_w].astype(np.float32)
        blended = roi * (1.0 - card_mask) + crop.astype(np.float32) * card_mask
        frame[card_y:card_y + card_h, card_x:card_x + card_w] = np.clip(blended, 0, 255).astype(np.uint8)

        # Crisp gold card frame border (ROI only)
        broi = frame[by0:by1, bx0:bx1].astype(np.float32)
        frame[by0:by1, bx0:bx1] = np.clip(broi * (1.0 - border_roi_a) + border_roi_rgb * border_roi_a, 0, 255).astype(np.uint8)

        # Segmented progress bar under photo
        draw_segmented_progress(frame, card_box, n_scenes, s_idx, prog)

        # Smooth HUD / Subtitle entrance (0.22s slide-up + fade) on 2 tight ROIs
        local_t = max(0.0, t_s - sa["start"])
        hud_t = ease_out_cubic(min(1.0, local_t / 0.24))
        if hud_t > 0.005:
            y_off = int(round((1.0 - hud_t) * 16.0))
            for y0, y1, hrgb, ha_base in sa["hud_rois"]:
                dst_y0 = y0 + y_off
                dst_y1 = y1 + y_off
                if dst_y1 <= H and dst_y0 >= 0:
                    hroi = frame[dst_y0:dst_y1].astype(np.float32)
                    ha = ha_base * hud_t
                    frame[dst_y0:dst_y1] = np.clip(hroi * (1.0 - ha) + hrgb * ha, 0, 255).astype(np.uint8)
        return frame

    # 3. Spawn ffmpeg encoder receiving raw RGB24 frames via stdin + WAV audio
    tmp_log = os.path.join(BASE_DIR, f"_tmp_ffmpeg_ep{ep_id}.log")
    cmd = [
        FFMPEG, "-y", "-loglevel", "warning",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "pipe:0",
        "-i", tmp_audio,
        "-c:v", "libx264", "-preset", "fast", "-crf", "20",
        "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        out_mp4
    ]
    log_fh = open(tmp_log, "wb")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=log_fh)

    xfade_s = 0.36
    fade_in_s = 0.30
    fade_out_s = 0.40

    try:
        for f_idx in range(total_frames):
            t_s = f_idx / float(FPS)

            if t_s >= outro_start:
                # Outro section with smooth crossfade from final scene
                dt = t_s - outro_start
                if dt < xfade_s:
                    a = ease_in_out(dt / xfade_s)
                    prev_fr = render_scene_frame(n_scenes - 1, t_s)
                    frame = cv2.addWeighted(prev_fr, 1.0 - a, outro_frame, a, 0.0)
                else:
                    frame = outro_frame.copy()
            else:
                # Find active scene index
                cur_idx = n_scenes - 1
                for idx_s, sa in enumerate(scene_assets):
                    if t_s < sa["end"]:
                        cur_idx = idx_s
                        break
                frame = render_scene_frame(cur_idx, t_s)

                # Smooth crossfade at start of scenes 1..N-1
                if cur_idx > 0:
                    dt = t_s - scene_assets[cur_idx]["start"]
                    if 0.0 <= dt < xfade_s:
                        a = ease_in_out(dt / xfade_s)
                        prev_fr = render_scene_frame(cur_idx - 1, t_s)
                        frame = cv2.addWeighted(prev_fr, 1.0 - a, frame, a, 0.0)

            # Opening fade-in from ink & ending fade-out to ink
            if t_s < fade_in_s:
                k = ease_out_cubic(t_s / fade_in_s)
                frame = np.clip(frame.astype(np.float32) * k + np.array(INK, dtype=np.float32) * (1.0 - k), 0, 255).astype(np.uint8)
            elif total_s - t_s < fade_out_s:
                k = ease_in_out(max(0.0, (total_s - t_s) / fade_out_s))
                frame = np.clip(frame.astype(np.float32) * k + np.array(INK, dtype=np.float32) * (1.0 - k), 0, 255).astype(np.uint8)

            proc.stdin.write(frame.tobytes())
            if f_idx % 200 == 0 and f_idx > 0:
                print(f"    frame {f_idx}/{total_frames}", flush=True)

        proc.stdin.close()
        ret = proc.wait()
        log_fh.close()
        if ret != 0:
            with open(tmp_log, "r", encoding="utf-8", errors="ignore") as lf:
                print("FFMPEG ERROR:\n", lf.read()[-2000:], flush=True)
            raise RuntimeError(f"ffmpeg failed with code {ret}")
    finally:
        if not log_fh.closed:
            log_fh.close()
        for p in (tmp_audio, tmp_log):
            if os.path.exists(p):
                os.remove(p)

    size_mb = os.path.getsize(out_mp4) / (1024 * 1024)
    print(f"  [DONE] {out_mp4} ({size_mb:.2f} MB)", flush=True)


def main():
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    brand = cfg["brand"]
    only_ids = sys.argv[1:] if len(sys.argv) > 1 else None

    for ep in cfg["episodes"]:
        if only_ids and ep["id"] not in only_ids:
            continue
        render_episode(ep, brand)

    print("\nAll requested Shorts rendered successfully!")


if __name__ == "__main__":
    main()
