"""메모리 콜라주용 플레이스홀더 이미지 생성.

사용자가 나중에 실제 사진으로 교체할 슬롯용. src/assets/placeholders/ 에 저장.
    python scripts/make-placeholders.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "placeholders"

FONT_KO = r"C:\Windows\Fonts\malgun.ttf"
FONT_BOLD = r"C:\Windows\Fonts\malgunbd.ttf"

SLOTS = [(f"memory-{i:02d}", f"기억 사진 {i:02d}") for i in range(16, 24)]


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    for p in ([FONT_BOLD] if bold else []) + [FONT_KO, r"C:\Windows\Fonts\arial.ttf"]:
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            continue
    return ImageFont.load_default()


def make(slot_id: str, label: str) -> None:
    w, h = 900, 1200
    im = Image.new("RGB", (w, h), "#080d1c")
    px = im.load()
    for y in range(h):
        for x in range(w):
            # 은은한 남색 글로우 (무대 커튼 팔레트)
            dx = (x - w * 0.5) / w
            dy = (y - h * 0.42) / h
            d = (dx * dx + dy * dy) ** 0.5
            glow = max(0.0, 1.0 - d * 1.9)
            base = 9 + int(26 * glow)
            r = base + int(10 * glow)
            g = base + int(20 * glow)
            b = base + int(52 * glow)
            px[x, y] = (min(255, r), min(255, g), min(255, b))

    d = ImageDraw.Draw(im)
    # 점선 테두리
    m = 34
    dash, gap = 16, 12
    for x in range(m, w - m, dash + gap):
        d.line([(x, m), (min(x + dash, w - m), m)], fill=(78, 108, 196), width=2)
        d.line([(x, h - m), (min(x + dash, w - m), h - m)], fill=(78, 108, 196), width=2)
    for y in range(m, h - m, dash + gap):
        d.line([(m, y), (m, min(y + dash, h - m))], fill=(78, 108, 196), width=2)
        d.line([(w - m, y), (w - m, min(y + dash, h - m))], fill=(78, 108, 196), width=2)

    f_brand = load_font(96, bold=True)
    f_label = load_font(42)
    f_small = load_font(28)
    brand = "ARTE"
    bb = d.textbbox((0, 0), brand, font=f_brand)
    d.text(((w - (bb[2] - bb[0])) / 2, h * 0.38), brand, font=f_brand, fill=(232, 238, 255))
    lb = d.textbbox((0, 0), label, font=f_label)
    d.text(((w - (lb[2] - lb[0])) / 2, h * 0.51), label, font=f_label, fill=(170, 190, 245))
    sub = "PHOTO COMING SOON"
    sb = d.textbbox((0, 0), sub, font=f_small)
    d.text(((w - (sb[2] - sb[0])) / 2, h * 0.58), sub, font=f_small, fill=(160, 178, 225))

    im.save(OUT / f"{slot_id}.webp", "WEBP", quality=80, method=6)
    print("wrote", slot_id, slot_id)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for slot_id, label in SLOTS:
        make(slot_id, label)


if __name__ == "__main__":
    main()
