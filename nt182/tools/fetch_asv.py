#!/usr/bin/env python3
"""Download the ASV (ebible.org eng-asv) and store the New Testament per chapter.

Usage: python3 tools/fetch_asv.py [--usfm-zip PATH] [--vpl-zip PATH] [--vref PATH]

Sources (public domain):
  https://ebible.org/Scriptures/eng-asv_usfm.zip   paragraphs, poetry, footnotes
  https://ebible.org/Scriptures/eng-asv_vpl.zip    verse-per-line, used as a cross-check
  https://raw.githubusercontent.com/BibleNLP/ebible/main/metadata/vref.txt
                                                   independent versification list

Writes asv/<BOOK>/<ccc>.json and asv/OMITTED.md. Fails loudly on any mismatch.
"""
import argparse
import io
import json
import re
import sys
import unicodedata
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import ntlib  # noqa: E402

USFM_URL = "https://ebible.org/Scriptures/eng-asv_usfm.zip"
VPL_URL = "https://ebible.org/Scriptures/eng-asv_vpl.zip"
VREF_URL = "https://raw.githubusercontent.com/BibleNLP/ebible/main/metadata/vref.txt"

EXPECTED_OMITTED = {
    ("MAT", 17, 21), ("MAT", 18, 11), ("MAT", 23, 14), ("MRK", 7, 16), ("MRK", 9, 44),
    ("MRK", 9, 46), ("MRK", 11, 26), ("MRK", 15, 28), ("LUK", 17, 36), ("LUK", 23, 17),
    ("JHN", 5, 4), ("ACT", 8, 37), ("ACT", 15, 34), ("ACT", 24, 7), ("ACT", 28, 29),
    ("ROM", 16, 24),
}


# vref.txt uses the "original" versification; English Bibles (KJV/ASV) differ here.
ENGLISH_VERSIFICATION = {("ACT", 19, 41), ("2CO", 13, 14), ("3JN", 1, 14), ("REV", 12, 17)}


def squash(s):
    """Compare text ignoring whitespace and the brackets the editions use for supplied/doubtful words."""
    return re.sub(r"[\s\[\]]", "", s or "")


def get(path, url):
    if path:
        return Path(path).read_bytes()
    with urllib.request.urlopen(url) as r:
        return r.read()


def clean_inline(s):
    s = re.sub(r'\\\+?w ([^|\\]*)\|[^\\]*?\\\+?w\*', r"\1", s)  # \w word|strong="..."\w*
    s = re.sub(r"\\\+?(add|nd|wj|tl|sc|it|bd|em|qs)\*?", "", s)  # character styles: keep text
    if "\\" in s:
        raise ValueError(f"unhandled marker in: {s[:120]!r}")
    s = s.replace("\u00a0", " ")
    s = re.sub(r"\s+", " ", s)
    return s


def norm(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s)).strip()


def parse_book(text):
    """Return {chapter: {"segments": [...], "omitted": {v: note}}}."""
    chapters = {}
    # pull footnotes out first, remembering which verse they sit in
    text = text.replace("\r\n", "\n")
    ch = None
    v = None
    pending_brk = True
    kind = "p"
    for raw in text.split("\n"):
        line = raw.strip()
        if not line:
            continue
        m = re.match(r"^\\(\w+)\s?(.*)$", line)
        if not m:
            raise ValueError(f"unexpected line {line[:80]!r}")
        tag, rest = m.group(1), m.group(2)
        if tag in ("id", "h", "toc1", "toc2", "toc3", "mt1", "mt2", "mt3", "ide", "rem"):
            continue
        if tag == "c":
            ch = int(rest.split()[0])
            chapters[ch] = {"segments": [], "omitted": {}}
            v = None
            pending_brk, kind = True, "p"
            continue
        if tag in ("p", "m", "nb", "b"):
            pending_brk, kind = True, "p"
            if not rest:
                continue
            line_text = rest
        elif tag in ("q1", "q2", "q3", "pi1"):
            pending_brk, kind = True, "q"
            if not rest:
                continue
            line_text = rest
        elif tag == "v":
            line_text = line  # handled below
        else:
            raise ValueError(f"unhandled paragraph marker \\{tag}")
        # split the line into verse pieces
        pieces = re.split(r"\\v (\d+)\s?", line_text)
        pre = pieces[0]
        if pre.strip():
            add_text(chapters[ch], v, kind, pending_brk, pre)
            pending_brk = False
        for i in range(1, len(pieces), 2):
            v = int(pieces[i])
            add_text(chapters[ch], v, kind, pending_brk, pieces[i + 1], new_verse=True)
            pending_brk = False
    return chapters


def add_text(chap, v, kind, brk, s, new_verse=False):
    fn = re.search(r"\\f \+ (.*?)\\f\*", s)
    if fn:
        note = fn.group(1)
        s = s[: fn.start()] + s[fn.end():]
        note = re.sub(r"\\fr [^\\]*", "", note)
        note = re.sub(r"\\(ft|fqa) ", "", note)
        note = clean_inline(note).strip()
        if s.strip():
            raise ValueError(f"footnote inside a non-empty verse {v}: {s[:80]!r}")
        chap["omitted"][str(v)] = note
    if re.search(r"\\f\b", s):
        raise ValueError("second footnote in segment")
    t = clean_inline(s).strip()
    if v is None:
        raise ValueError(f"text before first verse: {t[:60]!r}")
    if not t and not new_verse:
        return
    chap["segments"].append({"v": v, "k": kind, "brk": brk, "t": t})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--usfm-zip")
    ap.add_argument("--vpl-zip")
    ap.add_argument("--vref")
    a = ap.parse_args()

    uz = zipfile.ZipFile(io.BytesIO(get(a.usfm_zip, USFM_URL)))
    vz = zipfile.ZipFile(io.BytesIO(get(a.vpl_zip, VPL_URL)))
    vref = get(a.vref, VREF_URL).decode("utf-8").split("\n")

    # independent versification: max verse per chapter
    ref_counts = defaultdict(int)
    for r in vref:
        m = re.match(r"^(\w{3}) (\d+):(\d+)$", r.strip())
        if m and m.group(1) in ntlib.BY_CODE:
            k = (m.group(1), int(m.group(2)))
            ref_counts[k] = max(ref_counts[k], int(m.group(3)))

    vpl_name = next(n for n in vz.namelist() if n.endswith("_vpl.txt"))
    vpl = {}
    vpl_codes = {"MAR": "MRK", "JOH": "JHN", "PHI": "PHP", "JAM": "JAS", "1JO": "1JN", "2JO": "2JN", "3JO": "3JN"}
    for line in vz.read(vpl_name).decode("utf-8-sig").splitlines():
        m = re.match(r"^(\w{3}) (\d+):(\d+) ?(.*)$", line)
        bk = vpl_codes.get(m.group(1), m.group(1)) if m else None
        if m and bk in ntlib.BY_CODE:
            vpl[(bk, int(m.group(2)), int(m.group(3)))] = norm(m.group(4).replace("[", "").replace("]", ""))  # VPL brackets supplied words

    problems = []
    omitted_all = []
    total_verses = 0
    for code, name, abbr, nch in ntlib.BOOKS:
        fname = next(n for n in uz.namelist() if re.search(rf"\d\d-{code}eng-asv\.usfm$", n))
        chapters = parse_book(uz.read(fname).decode("utf-8-sig"))
        if sorted(chapters) != list(range(1, nch + 1)):
            problems.append(f"{code}: chapters {sorted(chapters)}")
        for ch, data in chapters.items():
            segs = data["segments"]
            nums = []
            for s in segs:
                if not nums or nums[-1] != s["v"]:
                    nums.append(s["v"])
            n = max(nums)
            if nums != list(range(1, n + 1)):
                problems.append(f"{code} {ch}: verse order {nums}")
            if n != ref_counts[(code, ch)] and (code, ch, n) not in ENGLISH_VERSIFICATION:
                problems.append(f"{code} {ch}: {n} verses, vref says {ref_counts[(code, ch)]}")
            # cross-check every verse against the VPL edition
            for vn in range(1, n + 1):
                usfm_txt = norm(" ".join(s["t"] for s in segs if s["v"] == vn))
                if squash(usfm_txt) != squash(vpl.get((code, ch, vn))):
                    problems.append(f"{code} {ch}:{vn} USFM/VPL mismatch: {usfm_txt[:50]!r} vs {str(vpl.get((code, ch, vn)))[:50]!r}")
                if not usfm_txt:
                    omitted_all.append((code, ch, vn, data["omitted"].get(str(vn), "")))
                    if str(vn) not in data["omitted"]:
                        problems.append(f"{code} {ch}:{vn} empty verse without margin note")
            total_verses += n
            out = {"book": code, "name": name, "chapter": ch, "verses": n,
                   "omitted": data["omitted"], "segments": segs}
            p = ntlib.ASV_DIR / code / f"{ch:03d}.json"
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(json.dumps(out, ensure_ascii=False, indent=0) + "\n", "utf-8")
    got = {(c, ch, v) for c, ch, v, _ in omitted_all}
    if got != EXPECTED_OMITTED:
        problems.append(f"omitted verses differ from expected: extra {got - EXPECTED_OMITTED}, missing {EXPECTED_OMITTED - got}")

    lines = ["# Verses the ASV omits", "",
             "These verse numbers exist in the traditional versification but have no text in the ASV (1901).",
             "Lessons keep the number and show the ASV's own margin note in italics.", ""]
    for c, ch, v, note in omitted_all:
        lines.append(f"- {ntlib.BY_CODE[c][1]} {ch}:{v} — margin: {note}")
    lines += ["", "Kept as printed: John 7:53–8:11 appears in square brackets in the ASV text (the brackets are the ASV's own).",
              "Mark 16:9–20 is printed without brackets in this edition (the 1901 ASV marks it off with a margin note, "
              "which ebible.org does not carry).",
              "", "Versification: Acts 19 has 41 verses, 2 Corinthians 13 has 14, 3 John has 14 and Revelation 12 has 17 "
              "(English numbering; the vref.txt check list uses the original-language numbering there).",
              "", f"Total NT verse numbers stored: {total_verses}."]
    (ntlib.ASV_DIR / "OMITTED.md").write_text("\n".join(lines) + "\n", "utf-8")

    if problems:
        print("PROBLEMS:")
        print("\n".join(problems[:80]))
        sys.exit(1)
    print(f"OK: 27 books, 260 chapters, {total_verses} verses; {len(omitted_all)} omitted verses logged.")


if __name__ == "__main__":
    main()
