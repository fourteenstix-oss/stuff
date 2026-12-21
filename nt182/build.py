#!/usr/bin/env python3
"""Validate every lesson in lessons/ and bundle them into dist/index.html.

Usage:
  python3 build.py            validate existing lessons, build dist/index.html
  python3 build.py --strict   also fail if any of the 182 lessons is missing
  python3 build.py --check    validate only, do not write dist/
  python3 build.py --days 1-24   validate only these days (still builds everything)

Days without a lesson file are bundled as the ASV text alone with a "commentary
not written yet" note, so the app is usable while lessons are being written.
"""
import argparse
import base64
import html
import json
import re
import sys
from pathlib import Path

import ntlib

ROOT = ntlib.ROOT
APP = ROOT / "app"
DIST = ROOT / "dist"


# ---------------------------------------------------------------- markdown -> html
def smart_quotes(s):
    s = re.sub(r'(^|[\s(\[—–-])"', "\\1\u201c", s)
    s = s.replace('"', "\u201d")
    s = re.sub(r"(^|[\s(\[—–-])'", "\\1\u2018", s)
    return s.replace("'", "\u2019")


def inline(s):
    s = html.escape(smart_quotes(s), quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
    s = re.sub(r"\[(\d+)\] ?", r'<sup class="v">\1</sup>', s)
    return s


def md_to_html(md):
    out = []
    lines = md.split("\n")
    i = 0
    para = []

    def flush():
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()

    while i < len(lines):
        l = lines[i]
        if not l.strip():
            flush()
            i += 1
            continue
        if l.startswith("# "):
            flush()
            out.append("<h1>" + inline(l[2:]) + "</h1>")
        elif l.startswith("## "):
            flush()
            out.append("<h2>" + inline(l[3:]) + "</h2>")
        elif l.startswith("### "):
            flush()
            out.append("<h3>" + inline(l[4:]) + "</h3>")
        elif l.strip() == "---":
            flush()
            out.append("<hr>")
        elif l.startswith("> "):
            flush()
            q = []
            while i < len(lines) and lines[i].startswith("> "):
                q.append('<span class="ql">' + inline(lines[i][2:]) + "</span>")
                i += 1
            out.append("<blockquote>" + "".join(q) + "</blockquote>")
            continue
        elif l.startswith("- "):
            flush()
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append("<li>" + inline(lines[i][2:]) + "</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue
        elif re.match(r"^\*\*[^*]+\*\*$", l.strip()) and not para:
            # a label line on its own, e.g. **Text (ASV)** or **ASV vs. ESV**
            out.append('<p class="label">' + inline(l.strip()) + "</p>")
        elif l.startswith("**") and para:
            flush()
            para.append(l)
        else:
            para.append(l)
        i += 1
    flush()
    return "\n".join(out)


def lesson_html(md):
    """Split into scripture / commentary sections for styling."""
    head, sep, comm = md.partition("\n---\n")
    h = md_to_html(head)
    h = h.replace('<p class="label"><strong>Text (ASV)</strong></p>', '<p class="label">Text (ASV)</p>', 1)
    h1_end = h.find("</h1>") + 5
    body = h[:h1_end] + '\n<section class="scripture">' + h[h1_end:] + "</section>"
    if sep:
        c = md_to_html(comm)
        c = re.sub(r"<p><strong>Big idea:</strong>", '<p class="bigidea"><strong>Big idea:</strong>', c)
        c = re.sub(r"<p><strong>Takeaway:</strong>", '<p class="takeaway"><strong>Takeaway:</strong>', c)
        c = re.sub(r"<p><strong>Reflect:</strong>", '<p class="reflect"><strong>Reflect:</strong>', c)
        body += '\n<section class="commentary">' + c + "</section>"
    return body


# ---------------------------------------------------------------- fonts
RANGES = {
    "LATIN": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    "LATINEXT": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
}


def font_css():
    css = []

    def face(family, path, weight, style, rng):
        b64 = base64.b64encode((APP / "fonts" / path).read_bytes()).decode()
        css.append(f"@font-face{{font-family:'{family}';font-style:{style};font-weight:{weight};font-display:swap;"
                   f"src:url(data:font/woff2;base64,{b64}) format('woff2');unicode-range:{RANGES[rng]}}}")

    for w in (400, 600):
        for s in ("normal", "italic"):
            face("Spectral", f"spectral-latin-{w}-{s}.woff2", w, s, "LATIN")
            face("Spectral", f"spectral-latin-ext-{w}-{s}.woff2", w, s, "LATINEXT")
        face("Inter", f"inter-latin-{w}-normal.woff2", w, "normal", "LATIN")
    return "\n".join(css)


# ---------------------------------------------------------------- main
def parse_days(spec):
    out = set()
    for part in spec.split(","):
        a, _, b = part.partition("-")
        out.update(range(int(a), int(b or a) + 1))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--days")
    a = ap.parse_args()
    only = parse_days(a.days) if a.days else None

    plan = ntlib.plan()
    errors, warnings, missing = [], [], []
    days_out = []
    for d in plan:
        n = d["day"]
        p = ntlib.lesson_path(n)
        if p.exists():
            src = p.read_text("utf-8")
            if only is None or n in only:
                errs, warns, stats = ntlib.validate_lesson(d, src)
                errors += [f"d{n:03d}: {e}" for e in errs]
                warnings += [f"d{n:03d}: {w}" for w in warns]
            written = True
        else:
            missing.append(n)
            src = (ntlib.lesson_header(d) + ntlib.render_day_text(d)
                   + "\n\n---\n\n### Commentary\n\n*The commentary for this day has not been written yet.*\n")
            written = False
        w = ntlib.words(src)
        days_out.append({
            "n": n, "short": d["short"], "full": d["full"], "book": d["book"],
            "mins": max(1, round(w / 230)), "written": written,
            "html": lesson_html(src),
        })

    books = []
    for code, name, abbr, _ in ntlib.BOOKS:
        ds = [x["n"] for x in days_out if x["book"] == code]
        if ds:
            books.append({"code": code, "name": name, "days": ds})

    written = ntlib.TOTAL_DAYS - len(missing)
    print(f"lessons written: {written}/{ntlib.TOTAL_DAYS}")
    for w in warnings:
        print("  warn:", w)
    for e in errors:
        print("  ERROR:", e)
    if a.strict and missing:
        errors.append(f"missing lessons: {missing[:10]}{'…' if len(missing) > 10 else ''}")
        print("  ERROR: missing", len(missing), "lessons")
    if errors:
        print(f"FAILED with {len(errors)} error(s)")
        sys.exit(1)
    print("validation OK")
    if a.check:
        return

    data = json.dumps({"total": ntlib.TOTAL_DAYS, "start": "2026-12-11", "books": books, "days": days_out},
                      ensure_ascii=False, separators=(",", ":"))
    data = data.replace("</", "<\\/")
    tpl = (APP / "template.html").read_text("utf-8")
    out = tpl.replace("/*__FONTS__*/", font_css()).replace("/*__DATA__*/null", data)
    assert "__DATA__" not in out and "__FONTS__" not in out
    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(out, "utf-8")
    print(f"wrote dist/index.html ({len(out.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
