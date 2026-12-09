# Christmas for People Who Like Christmas

A static songbook website: a home page with all 44 songs and a page for each song, with lyrics and chords.

## Layout

- `site/`: the built website. Upload this folder to any static host.
- `data/songs.json`: song content (titles, credits, keys, sections, lyrics, chord positions). Edit this file to fix a lyric or a chord.
- `src/style.css`, `src/app.js`: styles and the small script for dark mode, the chords toggle, text size and search.
- `src/christmas-songbook-2026.pdf`, `src/og.png`: the downloadable PDF and the social preview card, copied into `site/` as is.
- `build.mjs`: generates `site/` from the data and `src/`.
- `tools/`: one-off scripts that pulled the songs out of `songbook.docx`, and `og-card.mjs`, which renders the preview card.

## Build

```bash
node build.mjs
```

## Social preview card

`src/og.png` (1200×630) is the image shown when a link to the site is shared in Messages, X, Slack and so on. To regenerate it after changing the title or song count (needs Chrome or Brave):

```bash
node tools/og-card.mjs
```

## Preview

```bash
python3 -m http.server 4321 --directory site
```

## Chord format in `data/songs.json`

Each lyric line is `{"chords": [[index, "C"], ...], "lyric": [["text"], ["italic text", true]]}`.
`index` is the character position in the line where the chord starts.

## Re-importing from `songbook.docx` (macOS only)

```bash
S=$(mktemp -d); unzip -q songbook.docx -d "$S/docx"
python3 tools/extract.py "$S/docx/word/document.xml" "$S/raw.json"
python3 -c "import json,sys;S=json.load(open(sys.argv[1]));json.dump(sorted({''.join(r[0] for r in i['lyric']) for s in S for i in s['items'] if i['k']=='line' and i['lyric'] and i['chords']}),open(sys.argv[2],'w'))" "$S/raw.json" "$S/lyrics.json"
swift tools/measure.swift "$S/lyrics.json" "$S/widths.json"
python3 tools/finalize.py "$S/raw.json" "$S/widths.json" data/songs.json
node build.mjs
```

The .docx places chords with tab stops. `measure.swift` measures each lyric line in Charter 11.5pt, the songbook's lyric font, so each chord can be matched to the letter it sits over.
