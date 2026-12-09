#!/usr/bin/env python3
"""
Embed static TrueType fonts into a .pptx archive as OOXML .fntdata entries.

Usage:
  python3 embed_fonts.py raw.pptx final.pptx
  python3 embed_fonts.py raw.pptx final.pptx --font "Family Name|/path/Regular.ttf|/path/Bold.ttf"
"""

import argparse
import sys
import zipfile
from pathlib import Path
from lxml import etree

NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_CT = "http://schemas.openxmlformats.org/package/2006/content-types"
NS_RELS = "http://schemas.openxmlformats.org/package/2006/relationships"

PRESENTATION_CHILD_ORDER = [
    "sldMasterIdLst", "notesMasterIdLst", "handoutMasterIdLst",
    "sldIdLst", "sldSz", "notesSz", "smartTags",
    "embeddedFontLst", "custShowLst", "photoAlbum", "custDataLst",
    "kinsoku", "defaultTextStyle", "modifyVerifier", "extLst",
]


def parse_font_arg(spec: str) -> dict:
    parts = [p.strip() for p in spec.split("|")]
    if len(parts) < 2:
        raise ValueError(f"Invalid --font spec {spec!r}; expected 'Family|regular.ttf[|bold.ttf|italic.ttf|boldItalic.ttf]'")
    slot_names = ["regular", "bold", "italic", "boldItalic"]
    slots = {}
    for slot, fpath in zip(slot_names, parts[1:]):
        if fpath:
            p = Path(fpath).expanduser().resolve()
            if not p.exists():
                raise FileNotFoundError(f"Font file not found: {p}")
            slots[slot] = str(p)
    return {"typeface": parts[0], "charset": "0", "pitchFamily": "34", "slots": slots}


def default_font_plans() -> list[dict]:
    candidates = [
        Path(__file__).resolve().parent.parent / "assets" / "fonts",
        Path.home() / ".fonts",
    ]
    for folder in candidates:
        reg = folder / "PlusJakartaSans-Regular.ttf"
        bold = folder / "PlusJakartaSans-Bold.ttf"
        if reg.exists() and bold.exists():
            return [{
                "typeface": "Plus Jakarta Sans",
                "charset": "0",
                "pitchFamily": "34",
                "slots": {"regular": str(reg), "bold": str(bold)},
            }]
    raise FileNotFoundError(
        "PlusJakartaSans Regular/Bold TTFs not found in assets/fonts/ or ~/.fonts/. Pass --font explicitly."
    )


def embed_fonts(in_pptx: Path, out_pptx: Path, font_plans: list[dict]) -> None:
    with zipfile.ZipFile(in_pptx, "r") as zin:
        entries = {n: zin.read(n) for n in zin.namelist()}

    file_to_rid = {}
    idx = 1
    for plan in font_plans:
        for _slot, fpath in plan["slots"].items():
            if fpath not in file_to_rid:
                entries[f"ppt/fonts/font{idx}.fntdata"] = Path(fpath).read_bytes()
                file_to_rid[fpath] = (f"rIdFont{idx}", f"fonts/font{idx}.fntdata")
                idx += 1

    rels = etree.fromstring(entries["ppt/_rels/presentation.xml.rels"])
    for old in rels.findall(f"{{{NS_RELS}}}Relationship"):
        if old.get("Type", "").endswith("/font"):
            rels.remove(old)
    for _fpath, (rid, target) in file_to_rid.items():
        rel = etree.SubElement(rels, f"{{{NS_RELS}}}Relationship")
        rel.set("Id", rid)
        rel.set("Type", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/font")
        rel.set("Target", target)
    entries["ppt/_rels/presentation.xml.rels"] = etree.tostring(
        rels, xml_declaration=True, encoding="UTF-8", standalone=True
    )

    pres = etree.fromstring(entries["ppt/presentation.xml"])
    for old in pres.findall(f"{{{NS_P}}}embeddedFontLst"):
        pres.remove(old)
    pres.set("embedTrueTypeFonts", "1")
    pres.set("saveSubsetFonts", "0")

    emb_list = etree.SubElement(pres, f"{{{NS_P}}}embeddedFontLst")
    for plan in font_plans:
        emb = etree.SubElement(emb_list, f"{{{NS_P}}}embeddedFont")
        font_el = etree.SubElement(emb, f"{{{NS_P}}}font")
        font_el.set("typeface", plan["typeface"])
        font_el.set("charset", plan["charset"])
        font_el.set("pitchFamily", plan["pitchFamily"])
        for slot, fpath in plan["slots"].items():
            rid, _ = file_to_rid[fpath]
            slot_el = etree.SubElement(emb, f"{{{NS_P}}}{slot}")
            slot_el.set(f"{{{NS_R}}}id", rid)

    rank = {name: i for i, name in enumerate(PRESENTATION_CHILD_ORDER)}
    children = sorted(list(pres), key=lambda el: rank.get(etree.QName(el.tag).localname, len(PRESENTATION_CHILD_ORDER)))
    for el in list(pres):
        pres.remove(el)
    for el in children:
        pres.append(el)
    entries["ppt/presentation.xml"] = etree.tostring(
        pres, xml_declaration=True, encoding="UTF-8", standalone=True
    )

    ct = etree.fromstring(entries["[Content_Types].xml"])
    if not any(d.get("Extension") == "fntdata" for d in ct.findall(f"{{{NS_CT}}}Default")):
        d = etree.Element(f"{{{NS_CT}}}Default")
        d.set("Extension", "fntdata")
        d.set("ContentType", "application/x-fontdata")
        ct.insert(0, d)
    entries["[Content_Types].xml"] = etree.tostring(
        ct, xml_declaration=True, encoding="UTF-8", standalone=True
    )

    out_pptx.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_pptx, "w", zipfile.ZIP_DEFLATED) as zout:
        for name, data in entries.items():
            zout.writestr(name, data)

    print(f"Embedded {idx - 1} font faces into {out_pptx} ({out_pptx.stat().st_size:,} bytes)")


def main() -> int:
    ap = argparse.ArgumentParser(description="Embed static TTF fonts cleanly into a .pptx file.")
    ap.add_argument("input_pptx", type=Path)
    ap.add_argument("output_pptx", type=Path)
    ap.add_argument("--font", action="append", help="Font spec: 'Family|regular.ttf[|bold.ttf|italic.ttf|boldItalic.ttf]'")
    args = ap.parse_args()

    plans = [parse_font_arg(s) for s in args.font] if args.font else default_font_plans()
    embed_fonts(args.input_pptx, args.output_pptx, plans)
    return 0


if __name__ == "__main__":
    sys.exit(main())
