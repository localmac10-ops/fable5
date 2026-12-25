"""Builds the app's text fonts: Mukta (Devanagari and Roman) with the Gurmukhi letters of its sister Mukta Mahee.

Both are by Ek Type, share one design and one set of measurements, and are under the SIL Open Font
License with no reserved name. One file for all scripts means that a Punjabi sentence with a Sanskrit
word in it never changes font half-way.

    npm pack @expo-google-fonts/mukta@0.4.1 @expo-google-fonts/mukta-mahee@0.4.1   # unpack each
    pip install fonttools
    python tools/fonts.py <mukta folder> <mukta-mahee folder>
"""

import os
import sys
import tempfile

from fontTools import merge, subset
from fontTools.ttLib import TTFont

OUT = os.path.join(os.path.dirname(__file__), "..", "app", "assets", "fonts")
GURMUKHI = [*range(0x0A00, 0x0A80), 0x25CC, 0x0964, 0x0965, 0x200C, 0x200D]


def build(mukta: str, mahee: str, folder: str, style: str) -> None:
    options = subset.Options(layout_features=["*"], glyph_names=False, notdef_outline=True)
    font = TTFont(os.path.join(mahee, folder, f"MuktaMahee_{folder}.ttf"))
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=GURMUKHI)
    subsetter.subset(font)
    with tempfile.TemporaryDirectory() as tmp:
        part = os.path.join(tmp, "gurmukhi.ttf")
        font.save(part)
        merged = merge.Merger().merge([os.path.join(mukta, folder, f"Mukta_{folder}.ttf"), part])
    for record in merged["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = {1: "Shuka Text", 16: "Shuka Text", 6: f"ShukaText-{style}"}.get(record.nameID, f"Shuka Text {style}")
    merged.save(os.path.join(OUT, f"ShukaText-{style}.ttf"))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    build(sys.argv[1], sys.argv[2], "400Regular", "Regular")
    build(sys.argv[1], sys.argv[2], "700Bold", "Bold")
