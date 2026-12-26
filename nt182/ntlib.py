"""Shared library: reading plan, ASV chapter store, lesson text rendering, validation.

Nothing in here contains scripture. All verse text comes from asv/<BOOK>/<ccc>.json,
which tools/fetch_asv.py builds from the ebible.org eng-asv USFM download.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ASV_DIR = ROOT / "asv"
LESSON_DIR = ROOT / "lessons"
TOTAL_DAYS = 182
WORD_LIMIT = 3600          # self-paced: whole lesson incl. text
COMMENTARY_MIN, COMMENTARY_MAX = 800, 1800

# (USFM code, full name, plan abbreviation, chapter count)
BOOKS = [
    ("MAT", "Matthew", "Matt", 28), ("MRK", "Mark", "Mark", 16),
    ("LUK", "Luke", "Luke", 24), ("JHN", "John", "John", 21),
    ("ACT", "Acts", "Acts", 28), ("ROM", "Romans", "Rom", 16),
    ("1CO", "1 Corinthians", "1 Cor", 16), ("2CO", "2 Corinthians", "2 Cor", 13),
    ("GAL", "Galatians", "Gal", 6), ("EPH", "Ephesians", "Eph", 6),
    ("PHP", "Philippians", "Phil", 4), ("COL", "Colossians", "Col", 4),
    ("1TH", "1 Thessalonians", "1 Thess", 5), ("2TH", "2 Thessalonians", "2 Thess", 3),
    ("1TI", "1 Timothy", "1 Tim", 6), ("2TI", "2 Timothy", "2 Tim", 4),
    ("TIT", "Titus", "Titus", 3), ("PHM", "Philemon", "Philemon", 1),
    ("HEB", "Hebrews", "Heb", 13), ("JAS", "James", "James", 5),
    ("1PE", "1 Peter", "1 Pet", 5), ("2PE", "2 Peter", "2 Pet", 3),
    ("1JN", "1 John", "1 John", 5), ("2JN", "2 John", "2 John", 1),
    ("3JN", "3 John", "3 John", 1), ("JUD", "Jude", "Jude", 1),
    ("REV", "Revelation", "Rev", 22),
]
BY_ABBR = {b[2]: b for b in BOOKS}
BY_CODE = {b[0]: b for b in BOOKS}

PLAN_TEXT = """1 Matt 1–2 | 2 Matt 3–4 | 3 Matt 5 | 4 Matt 6–7 | 5 Matt 8 | 6 Matt 9 | 7 Matt 10 | 8 Matt 11:1–12:21 | 9 Matt 12:22–13:23 | 10 Matt 13:24–58 | 11 Matt 14 | 12 Matt 15 | 13 Matt 16–17 | 14 Matt 18 | 15 Matt 19–20 | 16 Matt 21 | 17 Matt 22 | 18 Matt 23 | 19 Matt 24 | 20 Matt 25 | 21 Matt 26:1–35 | 22 Matt 26:36–75 | 23 Matt 27:1–31 | 24 Matt 27:32–28:20 | 25 Mark 1 | 26 Mark 2–3 | 27 Mark 4 | 28 Mark 5 | 29 Mark 6 | 30 Mark 7 | 31 Mark 8 | 32 Mark 9 | 33 Mark 10 | 34 Mark 11 | 35 Mark 12 | 36 Mark 13:1–14:31 | 37 Mark 14:32–72 | 38 Mark 15–16 | 39 Luke 1:1–38 | 40 Luke 1:39–80 | 41 Luke 2 | 42 Luke 3 | 43 Luke 4 | 44 Luke 5 | 45 Luke 6 | 46 Luke 7 | 47 Luke 8 | 48 Luke 9 | 49 Luke 10 | 50 Luke 11 | 51 Luke 12 | 52 Luke 13 | 53 Luke 14 | 54 Luke 15–16 | 55 Luke 17 | 56 Luke 18 | 57 Luke 19 | 58 Luke 20 | 59 Luke 21 | 60 Luke 22:1–38 | 61 Luke 22:39–71 | 62 Luke 23 | 63 Luke 24 | 64 John 1 | 65 John 2–3 | 66 John 4 | 67 John 5 | 68 John 6:1–40 | 69 John 6:41–71 | 70 John 7 | 71 John 8 | 72 John 9 | 73 John 10 | 74 John 11 | 75 John 12 | 76 John 13 | 77 John 14–15 | 78 John 16–17 | 79 John 18 | 80 John 19 | 81 John 20–21 | 82 Acts 1 | 83 Acts 2 | 84 Acts 3–4 | 85 Acts 5 | 86 Acts 6:1–7:29 | 87 Acts 7:30–60 | 88 Acts 8 | 89 Acts 9 | 90 Acts 10 | 91 Acts 11 | 92 Acts 12:1–13:25 | 93 Acts 13:26–14:28 | 94 Acts 15 | 95 Acts 16 | 96 Acts 17–18 | 97 Acts 19 | 98 Acts 20 | 99 Acts 21 | 100 Acts 22 | 101 Acts 23 | 102 Acts 24–25 | 103 Acts 26 | 104 Acts 27 | 105 Acts 28 | 106 Rom 1 | 107 Rom 2 | 108 Rom 3 | 109 Rom 4–5 | 110 Rom 6–7 | 111 Rom 8 | 112 Rom 9–10 | 113 Rom 11 | 114 Rom 12–13 | 115 Rom 14–15 | 116 Rom 16 | 117 1 Cor 1–2 | 118 1 Cor 3–4 | 119 1 Cor 5–6 | 120 1 Cor 7 | 121 1 Cor 8–9 | 122 1 Cor 10 | 123 1 Cor 11 | 124 1 Cor 12–13 | 125 1 Cor 14 | 126 1 Cor 15:1–34 | 127 1 Cor 15:35–16:24 | 128 2 Cor 1–2 | 129 2 Cor 3–4 | 130 2 Cor 5–6 | 131 2 Cor 7–8 | 132 2 Cor 9–10 | 133 2 Cor 11 | 134 2 Cor 12–13 | 135 Gal 1–2 | 136 Gal 3 | 137 Gal 4 | 138 Gal 5–6 | 139 Eph 1–2 | 140 Eph 3–4 | 141 Eph 5 | 142 Eph 6 | 143 Phil 1 | 144 Phil 2 | 145 Phil 3–4 | 146 Col 1–2 | 147 Col 3–4 | 148 1 Thess 1–3 | 149 1 Thess 4–5 | 150 2 Thess 1–3 | 151 1 Tim 1–2 | 152 1 Tim 3–4 | 153 1 Tim 5–6 | 154 2 Tim 1–2 | 155 2 Tim 3–4 | 156 Titus 1–2 | 157 Titus 3 + Philemon | 158 Heb 1–2 | 159 Heb 3–5 | 160 Heb 6–7 | 161 Heb 8–9 | 162 Heb 10 | 163 Heb 11 | 164 Heb 12–13 | 165 James 1–2 | 166 James 3–5 | 167 1 Pet 1–2 | 168 1 Pet 3–5 | 169 2 Pet 1 | 170 2 Pet 2–3 | 171 1 John 1–3 | 172 1 John 4–5 | 173 2 John + 3 John | 174 Jude | 175 Rev 1–2 | 176 Rev 3–5 | 177 Rev 6–8 | 178 Rev 9–11 | 179 Rev 12–14 | 180 Rev 15–17 | 181 Rev 18–20 | 182 Rev 21–22"""


# ---------------------------------------------------------------- ASV store
_chapter_cache = {}


def load_chapter(code, ch):
    key = (code, ch)
    if key not in _chapter_cache:
        _chapter_cache[key] = json.loads((ASV_DIR / code / f"{ch:03d}.json").read_text("utf-8"))
    return _chapter_cache[key]


def verse_count(code, ch):
    return load_chapter(code, ch)["verses"]


# ---------------------------------------------------------------- plan
def _parse_part(part):
    """'Matt 11:1–12:21' -> (code, (11,1), (12,21)); end verse None = end of chapter."""
    part = part.strip()
    m = re.match(r"^((?:[123] )?[A-Za-z]+)(?: (.+))?$", part)
    abbr, rng = m.group(1), m.group(2)
    code, _, _, nch = BY_ABBR[abbr]
    if rng is None:  # whole one-chapter book
        assert nch == 1, part
        return code, (1, 1), (1, None)
    a, _, b = rng.partition("–")
    if ":" in a:
        c1, v1 = map(int, a.split(":"))
    else:
        c1, v1 = int(a), 1
    if not b:
        c2, v2 = c1, (None if ":" not in a else v1)
    elif ":" in b:
        c2, v2 = map(int, b.split(":"))
    elif ":" in a:  # 'Matt 13:24–58' -> same chapter
        c2, v2 = c1, int(b)
    else:
        c2, v2 = int(b), None
    return code, (c1, v1), (c2, v2)


def full_ref(part_str):
    m = re.match(r"^((?:[123] )?[A-Za-z]+)(?: (.+))?$", part_str.strip())
    name = BY_ABBR[m.group(1)][1]
    return f"{name} {m.group(2)}" if m.group(2) else name


def plan():
    """List of dicts: day, short, full, parts=[(code,(c1,v1),(c2,v2))], book (first book code)."""
    days = []
    for item in PLAN_TEXT.split("|"):
        item = item.strip()
        n, short = item.split(" ", 1)
        parts_s = [p.strip() for p in short.split("+")]
        parts = [_parse_part(p) for p in parts_s]
        full = " and ".join(full_ref(p) for p in parts_s)
        days.append({"day": int(n), "short": short, "full": full, "parts": parts, "book": parts[0][0]})
    assert [d["day"] for d in days] == list(range(1, TOTAL_DAYS + 1))
    return days


def day_chapters(d):
    """Yield (code, ch, vfrom, vto) for each chapter touched by a day's reading."""
    for code, (c1, v1), (c2, v2) in d["parts"]:
        for ch in range(c1, c2 + 1):
            n = verse_count(code, ch)
            vf = v1 if ch == c1 else 1
            vt = (v2 if v2 is not None else n) if ch == c2 else n
            yield code, ch, vf, vt


# ---------------------------------------------------------------- text rendering
def omitted_note(chap, v):
    note = chap.get("omitted", {}).get(str(v))
    return f"*(Verse {v} is not in the ASV text. ASV margin: {note})*"


def render_chapter(code, ch, vf, vt):
    """Markdown for one chapter slice, in the lesson's text format."""
    chap = load_chapter(code, ch)
    blocks = []  # list of (kind, text)
    cur = None
    seen = set()
    for seg in chap["segments"]:
        v = seg["v"]
        if v < vf or v > vt:
            continue
        kind = seg["k"]
        text = seg["t"]
        if v not in seen:
            seen.add(v)
            body = text if text else omitted_note(chap, v)
            text = f"[{v}] {body}".rstrip()
        if cur is None or seg["brk"] or kind == "q" or cur[0] != kind:
            cur = [kind, text]
            blocks.append(cur)
        else:
            cur[1] = (cur[1] + " " + text).strip()
    out = [f"## {BY_CODE[code][1]} {ch}", ""]
    prev = None
    for kind, text in blocks:
        if kind == "q":
            if prev == "p":
                out.append("")
            out.append("> " + text)
        else:
            if prev is not None:
                out.append("")
            out.append(text)
        prev = kind
    return "\n".join(out)


def render_day_text(d):
    return "\n\n".join(render_chapter(*c) for c in day_chapters(d))


def lesson_header(d):
    return f"# Day {d['day']} of {TOTAL_DAYS} — {d['full']}\n\n**Text (ASV)**\n\n"


def assemble(d, commentary):
    return lesson_header(d) + render_day_text(d) + "\n\n---\n\n" + commentary.strip() + "\n"


def lesson_path(n):
    return LESSON_DIR / f"d{n:03d}.md"


# ---------------------------------------------------------------- validation
def words(s):
    return len(re.findall(r"[A-Za-z0-9’'\-]+", s))


def validate_lesson(d, src):
    """Return (errors, warnings, stats)."""
    errs, warns = [], []
    if re.search(r"<[A-Za-z/!]", src):
        errs.append("contains HTML")
    if re.search(r"\]\(|https?://|www\.", src):
        errs.append("contains a link")
    if re.search(r"^\s*\|", src, re.M):
        errs.append("contains a table")
    if "`" in src:
        errs.append("contains code formatting")
    head = lesson_header(d)
    if not src.startswith(head):
        errs.append("header/title line does not match the plan")
        return errs, warns, {}
    body = src[len(head):]
    text, sep, comm = body.partition("\n\n---\n\n")
    if not sep:
        errs.append("missing '---' separator after the text")
        return errs, warns, {}
    expected = render_day_text(d)
    if text.strip() != expected.strip():
        # locate first divergence and run a verse-level check for a useful message
        got_vs = re.findall(r"^## (.+?) (\d+)$|\[(\d+)\]", text, re.M)
        exp_vs = re.findall(r"^## (.+?) (\d+)$|\[(\d+)\]", expected, re.M)
        if got_vs != exp_vs:
            errs.append("verse sequence differs from the reading (missing, duplicated or out-of-order verses)")
        else:
            a, b = text.strip(), expected.strip()
            i = next((k for k in range(min(len(a), len(b))) if a[k] != b[k]), min(len(a), len(b)))
            errs.append(f"scripture text differs from ASV store near: {a[max(0,i-40):i+40]!r}")
    # verse sequence sanity independent of the renderer
    for code, ch, vf, vt in day_chapters(d):
        sec = re.search(rf"^## {re.escape(BY_CODE[code][1])} {ch}\n(.*?)(?=^## |\Z)", text, re.M | re.S)
        if not sec:
            errs.append(f"missing chapter heading {BY_CODE[code][1]} {ch}")
            continue
        nums = [int(x) for x in re.findall(r"\[(\d+)\]", sec.group(1))]
        if nums != list(range(vf, vt + 1)):
            errs.append(f"{BY_CODE[code][1]} {ch}: verses {vf}-{vt} not all present once in order")
    # commentary structure
    c = comm.strip()
    lines = [l for l in c.split("\n")]
    if not c.startswith("### Commentary\n"):
        errs.append("commentary must start with '### Commentary'")
    if not re.search(r"^\*\*Big idea:\*\* \S.*$", c, re.M):
        errs.append("missing '**Big idea:** ...' line")
    obs = re.findall(r"^\*\*(\d)\. [^\n]+? \(([^)\n]+)\)\.\*\* \S", c, re.M)
    if not 3 <= len(obs) <= 5 or [int(o[0]) for o in obs] != list(range(1, len(obs) + 1)):
        errs.append(f"need 3–5 numbered sections '**N. Title (verses).** ...' (found {len(obs)})")
    # each section closes with a takeaway paragraph, before the next section starts
    starts = [m.start() for m in re.finditer(r"^\*\*\d\. ", c, re.M)] + [c.find("**ASV vs. ESV**")]
    for k in range(len(starts) - 1):
        chunk = c[starts[k]:starts[k + 1]]
        if len(re.findall(r"^\*\*Takeaway:\*\* \S", chunk, re.M)) != 1:
            errs.append(f"section {k + 1} needs exactly one '**Takeaway:** ...' paragraph at its end")
        elif not re.search(r"^\*\*Takeaway:\*\* [^\n]+\s*$", chunk.rstrip() + "\n", re.M) or \
                not chunk.rstrip().split("\n\n")[-1].startswith("**Takeaway:**"):
            errs.append(f"section {k + 1}: the takeaway must be the section's last paragraph")
    m = re.search(r"^\*\*ASV vs\. ESV\*\*\n((?:- .+\n?)+)", c, re.M)
    if not m:
        errs.append("missing '**ASV vs. ESV**' with '- ' lines")
    m2 = re.search(r"^\*\*Apocalyptic rendering\*\*\n((?:- .+\n?)+)", c, re.M)
    if not m2:
        errs.append("missing '**Apocalyptic rendering**' with '- ' lines")
    else:
        items = [l for l in m2.group(1).splitlines() if l.startswith("- ")]
        if items != ["- None today"]:
            if not 1 <= len(items) <= 3:
                errs.append("apocalyptic rendering needs 1–3 items or '- None today'")
            for it in items:
                if not re.match(r"^- \*\*[^*]+\*\* \([^)]*\) — ", it):
                    errs.append(f"bad apocalyptic item format: {it[:60]}")
    if not re.search(r"^\*\*Reflect:\*\* \S.*\?$", c, re.M):
        errs.append("missing '**Reflect:** ...?' line ending in a question mark")
    order = [c.find(k) for k in ("**Big idea:**", "**1. ", "**ASV vs. ESV**", "**Apocalyptic rendering**", "**Reflect:**")]
    if -1 not in order and order != sorted(order):
        errs.append("commentary sections out of order")
    # stray markdown in commentary (only bold/italic inline allowed, lists only in the two list sections)
    for l in lines:
        if re.match(r"^(#{1,6} |> |\d+\. |\* )", l) and not l.startswith("### Commentary"):
            errs.append(f"disallowed block markup in commentary: {l[:50]}")
    total = words(src)
    cw = words(c)
    if total > WORD_LIMIT:
        errs.append(f"lesson is {total} words (limit {WORD_LIMIT})")
    if cw > COMMENTARY_MAX:
        warns.append(f"commentary is {cw} words (target {COMMENTARY_MIN}–{COMMENTARY_MAX})")
    if cw < COMMENTARY_MIN:
        warns.append(f"commentary is only {cw} words (target {COMMENTARY_MIN}–{COMMENTARY_MAX})")
    return errs, warns, {"words": total, "commentary_words": cw, "text_words": words(text)}
