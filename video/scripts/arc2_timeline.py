"""Builds arc-timeline.json: subtitles (source words remapped onto the cut), key lines, photos, cycle graphic."""
import json, re
from arc2_build import KEEP, W, SCR
import subprocess as _sp
_files = [l.split("'")[1] for l in open(SCR + 'segs/list2.txt')]
assert len(_files) == len(KEEP)
# real piece lengths in the concatenated cut (frame rounding drifts up to ~0.5 s otherwise)
REAL = [float(_sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', f],
                      capture_output=True, text=True).stdout) for f in _files]
KEEP = [(s, e, round(r - (e - s), 4), b) for (s, e, h, b), r in zip(KEEP, REAL)]   # fold the rounding into the hold

def ms(t):  # all cut times of a source time (some source ranges are used twice: teaser + body)
    acc, out = 0.0, []
    for s, e, h, _ in KEEP:
        if s - 0.001 <= t <= e + 0.001: out.append(round(acc + t - s, 3))
        acc += e - s + h
    return out
def m(t):
    r = ms(t); return r[-1] if r else None   # body occurrence (teaser comes first in the cut)
MEMEW, _acc = [], 0.0
for s, e, h, b in KEEP:
    if b.startswith('meme:'): MEMEW.append([round(_acc, 3), round(_acc + e - s, 3), b[5:]])
    _acc += e - s + h
DUR = round(sum(e - s + h for s, e, h, _ in KEEP), 3)
blocks = {}
_acc = 0.0
for s, e, h, b in KEEP:
    if not b.startswith('meme:'):
        blocks.setdefault(b, [round(_acc, 3), 0]); blocks[b][1] = round(_acc + e - s + h, 3)
    _acc += e - s + h

FIX = {'трікстер': 'трикстер', 'трікстер,': 'трикстер,', 'Трікстера.': 'трикстера.', 'Трікстер': 'Трикстер', 'Трікстер,': 'трикстер,',
       'воєн': 'воїн', 'воєн.': 'воїн.', 'Воєн': 'Воїн', 'воєн,': 'воїн,', 'похір': 'пофіг,', 'ощущеній.': 'відчуттів.',
       'прыгає': 'стрибає', 'трікстершою,': 'трикстеркою,', 'стрім-бар.': 'стриптиз-бар.', 'насолоджуєтесь': 'насолоджуєтеся',
       'одною': 'тою', 'дитина.': 'дитина.', 'по-правильному': 'по-правильному', 'супер-статусу': 'суперстатусу', 'Б,': 'Б,'}
toks = []
for x in W:
    w = x['w'].strip()
    starts = next((v for v in (ms(x['s'] + 0.02), ms(x['s'] + 0.12), ms(x['e'] - 0.06)) if v), [])
    for mm in starts:
        if w.startswith('-') or w.startswith("'"):
            prev = [t for t in toks if abs(t['s'] - mm) < 1.0 and t['s'] <= mm]
            if prev: prev[-1]['w'] += w
            continue
        ends = [v for v in ms(min(x['e'], x['s'] + 0.6)) if 0 <= v - mm < 1.0]
        toks.append({'w': w, 's': mm, 'e': ends[0] if ends else mm + 0.3, 'src': x['s']})
for t in toks:
    t['w'] = FIX.get(t['w'], t['w'])
    t['w'] = {'стрім-бар.': 'стриптиз-бар.', 'супер-статусу': 'суперстатусу', 'що…': 'що', 'Трикстер': 'трикстер', 'Воїн': 'воїн'}.get(t['w'], t['w'])
toks.sort(key=lambda t: t['s'])
# «а не, айте вип'ємо» → what she means
for i in range(len(toks) - 1):
    if toks[i]['w'] == 'не,' and toks[i + 1]['w'] == 'айте':
        toks[i]['w'] = 'давайте'; toks[i + 1]['w'] = ''
for i in range(len(toks) - 3):
    if toks[i]['w'] == 'основу.' and toks[i + 1]['w'] == 'Останній':
        toks[i]['w'] = 'останній'; toks[i + 1]['w'] = 'архетип.'; toks[i + 2]['w'] = ''
        if toks[i + 3]['w'] in ('–', '—'): toks[i + 3]['w'] = ''
        if toks[i + 4]['w'] == 'архетип': toks[i + 4]['w'] = 'Архетип'
toks = [t for t in toks if t['w']]
# drop words that end up only partially in a kept range (e.g. "І" at a cut edge)
caps, cur = [], []
def flush():
    if cur: caps.append([cur[0]['s'], cur[-1]['e'], ' '.join(t['w'] for t in cur)]); cur.clear()
for t in toks:
    if cur and (len(' '.join(x['w'] for x in cur + [t])) > 27 or t['s'] - cur[-1]['e'] > 0.7 or abs(t['src'] - cur[-1]['src']) > 1.6): flush()
    cur.append(t)
    if re.search(r'[.?!]$', t['w']) or (re.search(r'[,:–]$', t['w']) and len(cur) >= 2) or len(cur) >= 5: flush()
flush()
for i, c in enumerate(caps):
    c[2] = c[2].replace(' –', ' —').rstrip(',.')
    nxt = caps[i + 1][0] if i + 1 < len(caps) else DUR
    c[1] = round(min(nxt, c[1] + 0.5), 3)
caps = [c for c in caps if c[1] - c[0] > 0.15]

B = blocks
def at(src):  # cut time of a source time; a time in a removed gap snaps to the next kept piece in cut order
    v = m(src)
    if v is not None: return v
    acc, best = 0.0, None
    for s, e, h, _ in KEEP:
        if s >= src and (best is None or s - src < best[0]): best = (s - src, acc)
        acc += e - s + h
    return best[1]
KEYS = [
    [B['names'][0], B['names'][1], ["чотири архетипи —", "в одному з них *ти зараз*"]],
    [B['example'][0], B['example'][1], ["в кожній сфері —", "*свій архетип*"]],
    [B['child'][0], B['child'][0] + 2.0, ["ДИТИНА"]],
    [B['child'][0] + 2.0, at(74.40), ["дитина", "*мріє і придумує*"]],
    [at(74.40), B['child'][1], ["мінус:", "*кидає*"]],
    [B['trick'][0], B['trick'][0] + 2.0, ["ТРИКСТЕР"]],
    [B['trick'][0] + 2.0, B['trick'][1], ["трикстер", "*пробує без плану*"]],
    [B['warrior'][0], B['warrior'][0] + 2.0, ["ВОЇН"]],
    [B['warrior'][0] + 2.0, at(155.70), ["воїн", "*крок за кроком*"]],
    [at(155.70), B['warrior'][1], ["мінус:", "*негнучкий*"]],
    [B['master'][0], B['master'][0] + 2.0, ["ГОСПОДАР"]],
    [B['master'][0] + 2.0, B['master'][1], ["господар", "*збирає вершки*"]],
    [B['cycle'][0], at(223.50), ["і знову —", "*до дитини*"]],
    [at(223.50), at(238.55), ["мінус:", "*боїться вниз*"]],
    [at(238.55), B['cycle'][1], ["так закривається", "*цикл змін*"]],
    [B['ask'][0], DUR, ["а в якому архетипі", "*ти зараз?*"]],
]
# KEYS: trickster minus «без плану» has no own phrase in the cut; it's in the key line «пробує без плану».
KEYS = [[round(a, 3), round(b, 3), l] for a, b, l in KEYS if b - a > 0.3]
PH = [
    [at(261.53), at(263.60), ["couple.jpg"]],          # з чоловіком — дитина
    [at(263.60), at(266.00), ["typewriter.jpg"]],      # на роботі — воїн
    [at(266.95), at(273.10), ["oldcouple.jpg"]],       # з мамою — господар
    [at(274.13), at(279.50), ["cocktails.jpg"]],       # з подругами — трикстерка
    [B['child'][0] + 2.0, at(68.30), ["child.jpg"]],
    [at(68.33), at(71.40), ["planes.jpg"]],
    [at(74.45), at(79.00), ["planes2.jpg"]],
    [B['trick'][0] + 0.3, B['trick'][0] + 2.4, ["jester.jpg"]],
    [B['trick'][0] + 2.4, at(96.48), ["joker.jpg"]],
    [at(96.48), B['trick'][1], ["chips.jpg", "cards.jpg"]],
    [B['warrior'][0] + 0.2, at(133.30), ["armor.jpg"]],
    [at(133.33), at(138.60), ["helmet.jpg"]],
    [at(142.77), at(147.05), ["stairs.jpg"]],
    [at(155.71), B['warrior'][1], ["chess.jpg"]],
    [B['master'][0] + 0.2, at(179.85), ["throne.jpg"]],
    [at(179.90), at(186.20), ["banquet.jpg"]],
    [at(186.20), B['master'][1], ["fruit.jpg", "peaches.jpg"]],
    [at(223.55), at(229.30), ["throne2.jpg"]],
    [at(230.20), at(236.20), ["stairs2.jpg"]],
]
PH = [[round(a, 3), round(b, 3), f] for a, b, f in PH if a is not None and b is not None and b - a > 0.4]
# cycle graphic: [a, b, active, from]
GFX = [
    [B['names'][0] + 0.2, B['names'][1], 0, 0],
    [at(205.99), at(213.10), 3, 3],
    [at(216.53), at(219.38), 0, 3],
    [at(242.23), B['cycle'][1], 0, 3],
]
GFX = [[round(a, 3), round(b, 3), c, d] for a, b, c, d in GFX]
def clip(items):  # cut overlays out of meme windows
    out = []
    for it in items:
        segs = [[it[0], it[1]]]
        for a, b, _ in MEMEW:
            nxt = []
            for x, y in segs:
                if b <= x or a >= y: nxt.append([x, y]); continue
                if a - x > 0.3: nxt.append([x, a])
                if y - b > 0.3: nxt.append([b, y])
            segs = nxt
        out += [[round(x, 3), round(y, 3)] + list(it[2:]) for x, y in segs]
    return out
KEYS, PH, GFX = clip(KEYS), clip(PH), clip(GFX)
caps = [c for c in clip(caps) if c[1] - c[0] > 0.15]
ZOOM = sorted({round(k[0], 3) for k in KEYS if k[0] > 0})
from PIL import Image
DIMS = {f: Image.open('public/arc/' + f).size for a, b, fs in PH for f in fs}
json.dump({'dur': DUR, 'caps': caps, 'keys': KEYS, 'photos': PH, 'gfx': GFX, 'zoom': ZOOM, 'dims': DIMS, 'memes': MEMEW},
          open('arc2-timeline.json', 'w'), ensure_ascii=False, indent=1)
print('dur', DUR, 'caps', len(caps))
for c in caps: print(c)
