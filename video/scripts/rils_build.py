"""Two Schulte-table test reels (A/B differ only in the intro). Builds rils-timeline.json."""
import json, re
S = '/tmp/claude-0/s/818142721918/scratchpad/new/'
TEST = 30.0
# v2: one continuous take (she stays in frame during the test). Times in source seconds.
# card: appears at «Перед тобою…», cells open when the timer starts, close at 0, card leaves after «Стоп!».
V = {
    'A': {'json': 'A.json', 'src': (0.20, 72.95), 'card': 23.95, 'timer': 36.10, 'out': 66.90},
    'B': {'json': 'B.json', 'src': (0.00, 82.47), 'card': 11.40, 'timer': 20.45, 'out': 52.00},
}
FIX = {'Впорешся?': 'Впораєшся?', 'вмання': 'навмання,', 'рандомом.': 'рандомом.'}
out = {}
for k, v in V.items():
    W = json.load(open(S + v['json']))
    a0, b1 = v['src']
    L1 = 10 ** 6
    def m(t):
        return max(0.0, t - a0) if a0 - 0.05 <= t <= b1 else None
    toks = []
    for i, x in enumerate(W):
        w = x['w'].strip()
        if k == 'B' and 59.5 < x['s'] < 60.0 and w in ('Але', 'це', 'не', 'варто.'):  # whisper hallucination «Але це не варто.»
            if not (w == 'Але' and x['s'] >= 59.98): continue
        if w == 'на' and i + 1 < len(W) and W[i + 1]['w'].strip() == 'вмання': continue
        s = m(x['s'])
        if s is None and m(x['e'] - 0.05) is not None: s = m(x['e'] - 0.05) - 0.2 if x['s'] < a0 else None
        if s is None: continue
        s = max(0.0, s)
        if toks and (w.startswith("'") or w.startswith('-')):
            toks[-1]['w'] += w.replace('-', '–'); toks[-1]['e'] = m(x['e']) or toks[-1]['e']; continue
        toks.append({'w': FIX.get(w, w), 's': s, 'e': m(x['e']) or s + 0.3})
    caps, cur = [], []
    def flush():
        if cur: caps.append([round(cur[0]['s'], 3), round(cur[-1]['e'], 3), ' '.join(t['w'] for t in cur)]); cur.clear()
    for t in toks:
        if cur and (len(' '.join(x['w'] for x in cur + [t])) > 19 or len(cur) >= 3): flush()
        cur.append(t)
        if re.search(r'[.?!]$', t['w']): flush()
    flush()
    for i, c in enumerate(caps):
        dur0 = b1 - a0
        nxt = caps[i + 1][0] if i + 1 < len(caps) else min(dur0, c[1] + 0.4)
        same_part = (c[0] < L1) == (nxt < L1)
        c[1] = round(min(nxt, c[1] + 0.35) if same_part else min(c[1] + 0.25, L1), 3)
        c[2] = c[2].rstrip(',')
    dur = round(b1 - a0, 3)
    out[k] = {'src': [a0, b1], 'card': round(v['card'] - a0, 3), 'testStart': round(v['timer'] - a0, 3), 'test': TEST,
              'out': round(v['out'] - a0, 3), 'dur': dur, 'caps': caps}
    print(k, 'dur', dur, 'card', out[k]['card'], 'timer', out[k]['testStart'], 'out', out[k]['out'], len(caps), 'caps')
    for c in caps: print('  ', c)
json.dump(out, open('rils-timeline.json', 'w'), ensure_ascii=False, indent=1)
