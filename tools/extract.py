import xml.etree.ElementTree as ET, json, sys, re
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
root=ET.parse(sys.argv[1]).getroot()
def text(p):
    return ''.join((el.text or '') if el.tag==W+'t' else ('\t' if el.tag==W+'tab' and el.get(W+'pos') is None else ('\n' if el.tag==W+'br' else '')) for el in p.iter())
songs=[]; cur=None; sec=None; pending=None
started=False
for p in root.iter(W+'p'):
    ps=p.find(W+'pPr/'+W+'pStyle'); st=ps.get(W+'val') if ps is not None else None
    tx=text(p)
    if st=='CarolSongTitle':
        if tx=='Songs': continue
        cur={'title':re.sub(r'\s+',' ',tx).strip(),'credit':'','details':[],'items':[]}; songs.append(cur); pending=None; continue
    if cur is None: continue
    if st=='CarolCredit': cur['credit']=' · '.join(x.strip() for x in re.split(r'[\t\n]',tx) if x.strip()); continue
    if st=='CarolDetails':
        if tx.strip(): cur['details'].append(tx.strip())
        continue
    if st=='CarolContinuation': continue
    if st=='CarolSection':
        if tx.strip(): cur['items'].append({'k':'sec','label':tx.strip()})
        else: cur['items'].append({'k':'gap'})
        pending=None; continue
    if st=='CarolPlayingCue':
        if tx.strip(): cur['items'].append({'k':'cue','text':tx.strip()})
        continue
    if st=='CarolChords':
        if pending is not None: cur['items'].append({'k':'line','chords':pending,'lyric':[]})
        stops=[int(t.get(W+'pos')) for t in p.findall(W+'pPr/'+W+'tabs/'+W+'tab')]
        ch=[]; ti=0; x=0
        for el in p.iter():
            if el.tag==W+'tab' and el.get(W+'pos') is None:
                x=stops[ti] if ti<len(stops) else x; ti+=1
            elif el.tag==W+'t' and (el.text or '').strip():
                ch.append([x, el.text.strip()])
        pending=ch; continue
    if st=='CarolLyrics':
        runs=[]
        for r in p.findall(W+'r'):
            t=''.join(x.text or '' for x in r.findall(W+'t'))
            if not t: continue
            it=r.find(W+'rPr/'+W+'i') is not None and r.find(W+'rPr/'+W+'i').get(W+'val') not in ('0','false')
            runs.append([t, bool(it)])
        cur['items'].append({'k':'line','chords':pending or [],'lyric':runs}); pending=None; continue
    if st in ('BookletFolio','BookletSpacer',None):
        if pending: cur['items'].append({'k':'line','chords':pending,'lyric':[]}); pending=None
        continue
    print('unknown',st,tx,file=sys.stderr)
json.dump(songs,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print(len(songs), 'songs')
