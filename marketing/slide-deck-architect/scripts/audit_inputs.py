#!/usr/bin/env python3
"""
Source Ingestion, Font Pre-Flight & PPTX Hygiene Auditor for Slide Deck Architect.

Usage:
  python3 audit_inputs.py --source "spec_or_report.docx"
  python3 audit_inputs.py --source "model.xlsx"
  python3 audit_inputs.py --check-fonts path/to/Regular.ttf path/to/Bold.ttf --chars "₦€£×·→"
  python3 audit_inputs.py --check-pptx output_deck.pptx
"""

import argparse
import json
import sys
import zipfile
from pathlib import Path


def inspect_docx(path: Path) -> tuple[str, set[str]]:
    import docx

    doc = docx.Document(str(path))
    non_ascii: set[str] = set()
    lines = [f"=== DOCX PARAGRAPHS ({len(doc.paragraphs)}) ==="]
    for i, p in enumerate(doc.paragraphs):
        txt = p.text.strip()
        if txt:
            lines.append(f"[P{i}] ({p.style.name}) {txt}")
            for ch in txt:
                if ord(ch) > 127:
                    non_ascii.add(ch)

    lines.append(f"\n=== DOCX TABLES ({len(doc.tables)}) ===")
    for ti, tbl in enumerate(doc.tables):
        lines.append(f"\n-- Table {ti} ({len(tbl.rows)} rows x {len(tbl.columns)} cols) --")
        for ri, row in enumerate(tbl.rows):
            cells = [c.text.replace("\n", " | ").strip() for c in row.cells]
            for c in cells:
                for ch in c:
                    if ord(ch) > 127:
                        non_ascii.add(ch)
            lines.append(f"T{ti}R{ri}: {json.dumps(cells, ensure_ascii=False)}")

    return "\n".join(lines), non_ascii


def inspect_xlsx(path: Path) -> tuple[str, set[str]]:
    import openpyxl

    wb_val = openpyxl.load_workbook(str(path), data_only=True)
    wb_frm = openpyxl.load_workbook(str(path), data_only=False)
    non_ascii: set[str] = set()
    lines = [f"=== XLSX SHEETS ({len(wb_val.sheetnames)}) ==="]
    for name in wb_val.sheetnames:
        ws_v = wb_val[name]
        ws_f = wb_frm[name]
        lines.append(f"\n-- Sheet: {name} ({ws_v.max_row}x{ws_v.max_column}) --")
        for r in range(1, ws_v.max_row + 1):
            row_vals = []
            has_val = False
            for c in range(1, ws_v.max_column + 1):
                v = ws_v.cell(r, c).value
                f = ws_f.cell(r, c).value
                if v is not None:
                    has_val = True
                s = str(v) if v is not None else ""
                for ch in s:
                    if ord(ch) > 127:
                        non_ascii.add(ch)
                if isinstance(f, str) and f.startswith("=") and v != f:
                    row_vals.append(f"{v} [{f}]")
                else:
                    row_vals.append(v)
            if has_val:
                lines.append(f"R{r}: {json.dumps(row_vals, ensure_ascii=False, default=str)}")

    return "\n".join(lines), non_ascii


def check_pptx_hygiene(pptx_path: Path) -> int:
    with zipfile.ZipFile(pptx_path, "r") as z:
        names = z.namelist()
        fonts = sorted(n for n in names if n.startswith("ppt/fonts/"))
        charts = sorted(n for n in names if n.startswith("ppt/charts/chart"))
        tables_count = 0
        images = sorted(n for n in names if n.startswith("ppt/media/"))
        xlsx = sorted(n for n in names if n.endswith(".xlsx"))
        slides = sorted(n for n in names if n.startswith("ppt/slides/slide") and n.endswith(".xml"))
        notes = sorted(n for n in names if n.startswith("ppt/notesSlides/notesSlide") and n.endswith(".xml"))
        dash_hits = []
        for n in slides + notes:
            txt = z.read(n).decode("utf-8", "ignore")
            if n.startswith("ppt/slides/slide"):
                tables_count += txt.count("<a:tbl>")
            if "\u2014" in txt or "\u2013" in txt:
                dash_hits.append(n)
    print(json.dumps({
        "pptx": str(pptx_path),
        "slides": len(slides),
        "embedded_fonts": fonts,
        "native_charts": len(charts),
        "native_tables": tables_count,
        "embedded_media": len(images),
        "embedded_workbooks": len(xlsx),
        "em_or_en_dash_files": dash_hits,
    }, indent=2))
    return 1 if dash_hits or not fonts else 0


def check_font_file(font_path: Path, required_chars: set[str]) -> dict:
    from fontTools.ttLib import TTFont

    tt = TTFont(str(font_path))
    has_fvar = "fvar" in tt
    fs_type = tt["OS/2"].fsType if "OS/2" in tt else None
    cmap = tt.getBestCmap() or {}
    missing = sorted(
        [{"char": ch, "codepoint": f"U+{ord(ch):04X}"} for ch in required_chars if ord(ch) not in cmap],
        key=lambda x: x["codepoint"],
    )
    name_rec = ""
    if "name" in tt:
        for rec in tt["name"].names:
            if rec.nameID == 4 and rec.platformID == 3:
                try:
                    name_rec = rec.toUnicode()
                    break
                except Exception:
                    pass
    return {
        "file": str(font_path),
        "full_name": name_rec or font_path.name,
        "static_ribbi": not has_fvar,
        "has_fvar_variable_table": has_fvar,
        "fsType": fs_type,
        "installable_embedding_ok": fs_type == 0,
        "missing_glyphs": missing,
        "pass": (not has_fvar) and (fs_type == 0) and (len(missing) == 0),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Inspect report/project sources & verify static TTF fonts.")
    ap.add_argument("--source", type=Path, help="Source .docx, .xlsx, .md, or text file to dump")
    ap.add_argument("--out-dump", type=Path, help="Optional file path to save extracted dump text")
    ap.add_argument("--check-fonts", nargs="+", type=Path, help="TTF files to verify (static, fsType=0, glyphs)")
    ap.add_argument("--chars", default="₦€£×·", help="Extra characters/currency symbols that must be covered")
    ap.add_argument("--check-pptx", type=Path, help="Run ZIP/XML hygiene check on a finished .pptx")
    args = ap.parse_args()

    if args.check_pptx:
        return check_pptx_hygiene(args.check_pptx)

    required_chars = set(args.chars)

    if args.source:
        ext = args.source.suffix.lower()
        if ext == ".docx":
            dump_text, src_chars = inspect_docx(args.source)
        elif ext in (".xlsx", ".xlsm"):
            dump_text, src_chars = inspect_xlsx(args.source)
        else:
            dump_text = args.source.read_text(encoding="utf-8", errors="replace")
            src_chars = {c for c in dump_text if ord(c) > 127}

        ignore = {"\u2018", "\u2019", "\u201c", "\u201d", "\u2014", "\u2013", "\u2022", "\u00a0"}
        required_chars |= (src_chars - ignore)

        if args.out_dump:
            args.out_dump.write_text(dump_text, encoding="utf-8")
            print(f"Wrote source dump ({len(dump_text):,} chars) to {args.out_dump}")
        else:
            print(dump_text)
        print("\n=== NON-ASCII CHARACTERS IN SOURCE ===")
        print(sorted([f"{c} (U+{ord(c):04X})" for c in src_chars]))

    if args.check_fonts:
        results = [check_font_file(fp, required_chars) for fp in args.check_fonts]
        print("\n=== FONT PRE-FLIGHT REPORT ===")
        print(json.dumps(results, indent=2, ensure_ascii=False))
        if not all(r["pass"] for r in results):
            return 2

    return 0


if __name__ == "__main__":
    sys.exit(main())
