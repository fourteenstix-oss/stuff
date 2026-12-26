#!/usr/bin/env python3
"""Assemble lessons/dNNN.md from the ASV store plus a commentary read from stdin or a file.

  python3 tools/new_lesson.py 13 < commentary.md
  python3 tools/new_lesson.py 13 commentary.md [--force]
  python3 tools/new_lesson.py 13 --text     print the day's ASV text block and word count only

The scripture block is always generated from asv/ (never typed). Existing lessons are
skipped unless --force is given, so a batch job can resume after an interruption.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import ntlib  # noqa: E402

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = {a for a in sys.argv[1:] if a.startswith("--")}
n = int(args[0])
d = ntlib.plan()[n - 1]
if "--text" in flags:
    t = ntlib.render_day_text(d)
    print(t)
    w = ntlib.words(ntlib.lesson_header(d) + t)
    print(f"\n[{d['full']}: text {w} words; commentary budget {ntlib.WORD_LIMIT - w - 10} words]", file=sys.stderr)
    sys.exit(0)
p = ntlib.lesson_path(n)
if p.exists() and "--force" not in flags:
    print(f"skip: {p.name} exists")
    sys.exit(0)
comm = Path(args[1]).read_text("utf-8") if len(args) > 1 else sys.stdin.read()
src = ntlib.assemble(d, comm)
errs, warns, stats = ntlib.validate_lesson(d, src)
for w in warns:
    print("warn:", w)
if errs:
    print("NOT WRITTEN:", *errs, sep="\n  ")
    sys.exit(1)
p.parent.mkdir(exist_ok=True)
p.write_text(src, "utf-8")
print(f"wrote {p.name}: {stats}")
