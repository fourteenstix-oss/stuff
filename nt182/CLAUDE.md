# New Testament in 182 Days — project notes for Claude

Offline Bible study app: one lesson per day, Matthew → Revelation, all 182 days open at once.
Everything lives in `nt182/` inside the `stuff` repo. Develop on the branch named in the session; commit after each book.

## Layout
- `lessons/d001.md … d182.md` — the source: one Markdown lesson per day.
- `asv/<BOOK>/<ccc>.json` — ASV (1901, public domain) NT per chapter, built by `tools/fetch_asv.py` from ebible.org `eng-asv` USFM.
  Paragraph breaks (`brk`), poetry/hymn lines (`k:"q"`) preserved; footnote/cross-ref markers stripped; ASV italics (`\add`) kept as plain text.
  Cross-checked verse-by-verse against the ebible VPL edition and verse counts against BibleNLP `vref.txt`. `asv/OMITTED.md` logs the 16 verses the ASV omits.
- `ntlib.py` — reading plan (PLAN_TEXT, exactly the spec's table), ASV loader, text renderer, lesson validator.
- `tools/new_lesson.py N file.md [--force]` — writes `lessons/dNNN.md` = header + ASV text generated from `asv/` + the commentary. Skips existing files unless `--force`. `--text` prints the day's text and the commentary word budget.
- `build.py` — validates every lesson, then bundles all into `dist/index.html` (single self-contained file, fonts embedded). `--strict` requires all 182; `--check` validates only; `--days 25-38` limits validation.
- `app/template.html` — the app shell; `app/fonts/` Spectral + Inter woff2 (OFL).

## Rules that must not be broken
- NEVER type scripture. The text block of every lesson is generated from `asv/`; the validator compares it to the store exactly.
- Omitted verses keep their number and show the ASV margin note in italics (generated).
- Self-paced (user feedback after samples): commentary ~1,200–1,700 words (validator warns outside 800–1,800); whole lesson ≤ 3,600 words. Never trim the text.
- Depth over coverage: on meaty passages go deep on fewer verses; on straightforward ones cover more ground. The reading plan itself is unchanged.
- Only **bold** and *italic* inline. No HTML, tables, links, code.

## Lesson format (exact)
```
# Day N of 182 — <Reference, full book names>

**Text (ASV)**

## <Book> <chapter>
[1] Verse… [2] Verse…        (ASV paragraphs; blank line between paragraphs)
> [8] Poetry / OT quotation line   (one line each)

---

### Commentary

**Big idea:** one line.

**1. <Title> (<verses>).** paragraph…   (3–5 numbered sections; one or more paragraphs each)

**Takeaway:** main takeaway + concrete application.   (closes every section, exactly one)

**ASV vs. ESV**
- one meaningful difference per line, or "- None of note."

**Apocalyptic rendering**
- **<transliterated Greek>** (v.) — ASV/ESV "<rendering>"; *<alternative>* — one line on why.   (1–3, or "- None today")

**Reflect:** one question?
```

## Commentary content
- Lens: Jewish apocalyptic — the two ages, exile and restoration, kingdom of God, Second Temple context (Daniel, 1 Enoch, 4 Ezra, 2 Baruch, Qumran, Psalms of Solomon). Draw on John Harrigan / Daniel Training Network emphases (e.g. suffering before glory, Daniel's framework) where relevant, without inventing quotations.
- Church fathers only where genuinely relevant, accurately, with the work's name. Never fabricate; if unsure, describe the view without naming a work.
- Flowing, well-explained prose. Explain the Jewish expectations behind a passage (e.g. Day 13: Elijah's return in Malachi, Sirach, Mishnah; the "not taste death" options and why) and land each section with its takeaway and application.
- Quote OT/NT wording from the ASV (check it in asv/ or the USFM), not from memory.
- ASV vs. ESV: only meaningful differences (sense, textual variants, archaic words whose meaning shifted). Quote at most a few ESV words.
- Apocalyptic renderings, genuine cases only: aiōn = age; basileia = reign/kingdom; parousia = royal arrival; dikaiosynē = covenant justice; Son of Man = Daniel 7 figure; end of the age; Hebrew/LXX echoes.
- Vary parallels and Reflect questions across neighboring days.

## App
Home: plum band (#2a1840), Spectral headings / Inter body, stats, "Continue · Day N" (first unread), 182-cell strip with gaps between books, day buttons grouped by book (read = filled).
Reader: sticky bar (All days, ‹ ›, day picker grouped by book), ~720px serif 18px, verse superscripts, blockquote poetry, lists, Prev/Next with references, swipe, arrow keys, "Mark read & continue" → next unread.
Progress: localStorage `nt182.progress` = {"12":"2026-12-21"}; export/import JSON. Light/dark/auto theme.
Schedule hint: Day 1 = 2026-12-11 … Day 182 = 2027-06-10. Nothing locked.

## Workflow status
1. Setup, ASV, shell — done. 2. Samples Day 1 and Day 13 — revised after feedback ("a little light"); revised depth approved.
   Progress: Matthew (Days 1–24) complete. Next: Mark (Day 25).
3. Then book by book: write commentary, `tools/new_lesson.py`, `python3 build.py --days <book range>`, commit per book.
4. Finally: `python3 build.py --strict`, spot-check one lesson per book (citations, ESV quoting), write `QA_NOTES.md`.
