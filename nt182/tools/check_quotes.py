#!/usr/bin/env python3
"""Check that every "double-quoted" phrase in lesson commentaries occurs in the ASV (whole Bible).

  python3 tools/check_quotes.py 3 4 5          check lessons d003, d004, d005
  python3 tools/check_quotes.py --file c.md    check a draft commentary file
  python3 tools/check_quotes.py --ref DAN 7 13-14   print ASV verses (OT or NT)

Quotes inside the "ASV vs. ESV" section are listed separately (ESV words are expected there).
Needs the ebible USFM zip: --usfm-zip PATH, $ASV_USFM_ZIP, or it is downloaded from ebible.org.
"""
import io
import os
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import ntlib  # noqa: E402

DEFAULT_ZIP = "/tmp/claude-0/s/445490414988/scratchpad/dl/asv_usfm.zip"


def load_bible(zpath):
    if zpath and Path(zpath).exists():
        data = Path(zpath).read_bytes()
    else:
        with urllib.request.urlopen("https://ebible.org/Scriptures/eng-asv_usfm.zip") as r:
            data = r.read()
    z = zipfile.ZipFile(io.BytesIO(data))
    books = {}
    for n in z.namelist():
        m = re.search(r"\d\d-(\w{3})eng-asv\.usfm$", n)
        if not m:
            continue
        t = z.read(n).decode("utf-8-sig")
        t = re.sub(r"\\\+?w ([^|\\]*)\|[^\\]*?\\\+?w\*", r"\1", t)
        t = re.sub(r"\\\+?(add|nd|wj|tl|sc|it|bd|em|qs)\*?", "", t)
        t = re.sub(r"\\f .*?\\f\*", "", t, flags=re.S)
        chs = {}
        for part in re.split(r"\\c (?=\d)", t)[1:]:
            num, body = part.split(None, 1)
            body = re.sub(r"\\(q\d|p|m|b|nb|pi\d|s\d?|d|mt\d|ms\d?)\b", " ", body)
            vs = re.split(r"\\v (\d+)\s?", body)
            chs[int(num)] = {int(vs[k]): " ".join(vs[k + 1].split()) for k in range(1, len(vs), 2)}
        books[m.group(1)] = chs
    return books


def norm(s):
    s = s.lower().replace("’", "'").replace("‘", "'").replace("æ", "ae")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return " ".join(s.split())


def quotes(text):
    text = text.replace("“", '"').replace("”", '"')
    return re.findall(r'"([^"\n]{2,})"', text)


def main():
    args = sys.argv[1:]
    zpath = os.environ.get("ASV_USFM_ZIP", DEFAULT_ZIP)
    if "--usfm-zip" in args:
        i = args.index("--usfm-zip"); zpath = args[i + 1]; del args[i:i + 2]
    bible = load_bible(zpath)
    if args and args[0] == "--ref":
        book, ch = args[1], int(args[2])
        a, _, b = args[3].partition("-") if len(args) > 3 else ("1", "", "999")
        for v, t in bible[book][ch].items():
            if int(a) <= v <= int(b or a):
                print(f"{book} {ch}:{v} {t}")
        return
    corpus = norm(" ".join(t for chs in bible.values() for vs in chs.values() for t in vs.values()))
    targets = []
    if args and args[0] == "--file":
        targets = [(args[1], Path(args[1]).read_text("utf-8"))]
    else:
        for n in args:
            p = ntlib.lesson_path(int(n))
            src = p.read_text("utf-8")
            targets.append((p.name, src.split("\n---\n", 1)[1]))
    bad_total = 0
    for name, comm in targets:
        esv_part = ""
        if "**ASV vs. ESV**" in comm:
            a = comm.index("**ASV vs. ESV**")
            b = comm.find("**Apocalyptic rendering**", a)
            esv_part = comm[a:b]
            comm = comm[:a] + comm[b:]
        bad = []
        for q in quotes(comm):
            for piece in re.split(r"\s*(?:\.\.\.|…)\s*", q):
                if len(norm(piece).split()) >= 2 and norm(piece) not in corpus:
                    bad.append(piece)
        esv_bad = [q for q in quotes(esv_part) for piece in [q] if norm(piece) not in corpus]
        print(f"{name}: {len(bad)} quote(s) not found in ASV" + (":" if bad else ""))
        for q in bad:
            print("   ✗", q)
        if esv_bad:
            print("   (ESV-section phrases not in ASV — should be ESV wording, a few words each):", "; ".join(esv_bad))
        bad_total += len(bad)
    sys.exit(1 if bad_total else 0)


if __name__ == "__main__":
    main()
