#!/usr/bin/env python3
"""Build teach/bropulse-school.pptx from slide titles + bullets."""

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "bropulse-school.pptx"

SLIDES = [
    (
        "BroPulse",
        [
            "PulseChain suite face: majors, coin boards, bag check",
            "Old GoPulse-era job — not Liberty’s current site",
            "Not financial advice",
        ],
    ),
    (
        "Home board",
        [
            "PLS strip → PLSX · INC · HEX · ProveX",
            "Timeframe pills change the percent window",
            "Scroll categories: popular · bridged · stables · memes · forked",
        ],
    ),
    (
        "Portfolio",
        [
            "Paste a Pulse address",
            "Read PLS + PRC-20 bags from scan data",
            "Board quotes fill USD when available — never invent balances",
        ],
    ),
    (
        "Custom RPC + limits",
        [
            "Menu → Custom RPC (stays in this browser)",
            "Buy → bridge · Swap → PulseX",
            "No in-app swap executor · local Vite until Pages is live",
        ],
    ),
    (
        "Drill",
        [
            "Start the app",
            "Find HEX on majors",
            "Portfolio → paste one address",
            "Open Custom RPC once",
            "Stop when they can do it without coaching",
        ],
    ),
]


def paint_slide(prs: Presentation, title: str, bullets: list[str]) -> None:
    layout = prs.slide_layouts[6]  # blank
    slide = prs.slides.add_slide(layout)
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(0x00, 0x00, 0x00)

    box = slide.shapes.add_textbox(Inches(0.6), Inches(0.45), Inches(8.8), Inches(1.1))
    tf = box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    p.alignment = PP_ALIGN.LEFT

    body = slide.shapes.add_textbox(Inches(0.7), Inches(1.7), Inches(8.6), Inches(5.0))
    tf = body.text_frame
    tf.word_wrap = True
    for i, line in enumerate(bullets):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.text = line
        para.level = 0
        para.font.size = Pt(22)
        para.font.color.rgb = RGBColor(0xDD, 0xDD, 0xDD)
        para.space_after = Pt(14)


def main() -> None:
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)
    for title, bullets in SLIDES:
        paint_slide(prs, title, bullets)
    prs.save(OUT)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
