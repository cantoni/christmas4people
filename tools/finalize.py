"""Turn raw.json (from extract.py) + widths.json (from measure.swift) into data/songs.json.

Chord positions in the .docx are tab stops in twips; each is snapped to the
nearest character boundary of the lyric line as laid out in Charter 11.5pt.
"""
import json, re, sys
raw = json.load(open(sys.argv[1])); widths = json.load(open(sys.argv[2]))
GROUPS = [('Party favorites', 0, 21), ('Carols', 21, 40), ('Family traditions', 40, 44)]

def slugify(s):
    s = s.lower().replace('’', '').replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def clean_cue(t):
    t = re.sub(r'\s+on p\. \d+', '', t)
    t = re.sub(r',? p\. \d+', '', t)
    return t.strip()

def chips(details):
    out = []
    for d in details:
        for part in [p.strip() for p in d.split(',') if p.strip()]:
            m = re.match(r'Key:\s*(.+)', part)
            if m: out.append('Key of ' + m.group(1)); continue
            m = re.match(r'Time:\s*(.+)', part)
            if m: out.append(m.group(1) + ' time'); continue
            out.append(part[0].upper() + part[1:])
    return out

songs = []
for n, s in enumerate(raw, 1):
    group = next(g for g, a, b in GROUPS if a < n <= b)
    sections = []; cur = None
    def ensure():
        global cur
        if cur is None:
            cur = {'label': '', 'items': []}; sections.append(cur)
        return cur
    order = []
    for it in s['items']:
        k = it['k']
        if k == 'sec':
            m = re.match(r'\[([^\]]*)\]\s*(.*)', it['label'])
            label, rest = (m.group(1), m.group(2)) if m else (it['label'], '')
            cur = {'label': label, 'items': []}; sections.append(cur)
            if rest: cur['items'].append({'cue': clean_cue(rest)})
        elif k == 'gap':
            if cur and cur['items']: cur['items'].append({'gap': True})
        elif k == 'cue':
            t = clean_cue(it['text'])
            if t: ensure()['items'].append({'cue': t})
        elif k == 'line':
            if not it['chords'] and not it['lyric']: continue
            lyric = it['lyric']; text = ''.join(r[0] for r in lyric)
            chords = []
            if text and it['chords']:
                xs = widths[text]
                for x, c in it['chords']:
                    pt = x / 20
                    j = min(range(len(xs)), key=lambda j: abs(xs[j] - pt))
                    if j == len(xs) - 1 and pt > xs[-1] + 2: j = len(text)
                    if chords and j <= chords[-1][0]:
                        chords[-1][1] += ' ' + c
                    else:
                        chords.append([j, c])
                    for cc in c.split(): order.append(cc)
            else:
                for x, c in it['chords']:
                    chords.append([0, c]) if not chords else chords[-1].__setitem__(1, chords[-1][1] + '  ' + c)
            line = {'chords': chords}
            if lyric: line['lyric'] = [[t, True] if i else [t] for t, i in lyric]
            ensure()['items'].append(line)
    for sec in sections:
        while sec['items'] and 'gap' in sec['items'][-1]: sec['items'].pop()
    seen = []
    for c in order:
        if c not in seen and re.match(r'^[A-G]', c): seen.append(c)
    songs.append({'n': n, 'slug': slugify(s['title']), 'title': s['title'], 'credit': s['credit'],
                  'group': group, 'chips': chips(s['details']), 'chordList': seen, 'sections': sections})
json.dump(songs, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print(len(songs), 'songs written')
