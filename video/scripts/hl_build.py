"""Hedy Lamarr reel: no cuts. Builds hl-timeline.json (captions from whisper words, key lines, photos)."""
import json, re, sys
W = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/818142721918/scratchpad/hl/words.json'))
DUR = 117.4
FIX = {'прикрасу': 'прикраси', 'будинка': 'будинку', 'Wi-Fi': 'вайфай', 'Bluetooth.': 'блютуз.', 'Римський.': 'Римський.'}
# merge split tokens ("19" + "-ть", "кар" + "'єрний", "Wi" + "-Fi")
toks = []
for x in W:
    w = x['w'].strip()
    if toks and (w.startswith('-') or w.startswith("'") or not re.search(r'\w', w)):
        toks[-1]['w'] += w; toks[-1]['e'] = x['e']
    else:
        toks.append({'w': w, 's': x['s'], 'e': x['e']})
for t in toks:
    t['w'] = FIX.get(t['w'], t['w'])
    t['w'] = t['w'].replace('19-ть', '19').replace('Wi-Fi', 'вайфай')
# "що секунди" -> "щосекунди"
for i in range(len(toks) - 1):
    if toks[i]['w'] == 'що' and toks[i + 1]['w'] == 'секунди':
        toks[i]['w'] = 'щосекунди'; toks[i]['e'] = toks[i + 1]['e']; toks[i + 1]['w'] = ''
toks = [t for t in toks if t['w']]
caps, cur = [], []
def flush():
    if cur:
        caps.append([round(cur[0]['s'], 2), round(cur[-1]['e'], 2), ' '.join(t['w'] for t in cur)]); cur.clear()
for t in toks:
    if cur and len(' '.join(x['w'] for x in cur + [t])) > 27:
        flush()
    cur.append(t)
    w = t['w']
    if re.search(r'[.?!»]$', w) or (re.search(r'[,:]$', w) and len(cur) >= 2) or len(cur) >= 5:
        flush()
flush()
# hand-set hook lines, merge flashes shorter than 0.5 s into the next line
caps = [c for c in caps if c[0] >= 4.0]
caps = [[0.0, 1.0, 'Фільм із нею'], [1.0, 2.04, 'заборонив сам Гітлер.'], [2.04, 2.9, 'Його ж засудив'], [2.9, 4.08, 'сам Папа Римський.']] + caps
i = 0
while i < len(caps) - 1:
    if caps[i][1] - caps[i][0] < 0.5 and len(caps[i][2] + caps[i + 1][2]) < 32:
        caps[i + 1] = [caps[i][0], caps[i + 1][1], caps[i][2] + ' ' + caps[i + 1][2]]; caps.pop(i)
    else:
        i += 1
# tidy: lower-case continuation, strip trailing commas/periods for the screen
for c in caps:
    c[2] = c[2].rstrip(',.').replace('«', '«').strip()
# extend each caption to the next start (max +0.6s) so they don't flicker
for i, c in enumerate(caps):
    nxt = caps[i + 1][0] if i + 1 < len(caps) else DUR
    c[1] = round(min(nxt, c[1] + 0.6), 2)

KEYS = [
    (0.0, 4.1, ["фільм заборонив *Гітлер*", "і засудив *Папа Римський*"]),
    (4.1, 10.1, ["у 19 —", "*під замком*"]),
    (10.1, 16.6, ["снодійне, прикраси в сукні —", "*втеча*"]),
    (16.6, 18.6, ["*зірка Голлівуду*"]),
    (18.6, 24.3, ["*6 шлюбів*", "а головне — за 3 роки до смерті"]),
    (24.3, 26.6, ["*найкрасивіша*", "жінка світу"]),
    (26.6, 33.5, ["«та ти ж гарна,", "*нащо тобі це?*»"]),
    (33.5, 37.9, ["*торпеда*", "і судно з дітьми"]),
    (37.9, 40.8, ["серце розбите —", "*помста*"]),
    (40.8, 48.3, ["торпеди", "*без промаху*"]),
    (48.3, 55.6, ["сигнал знаходять", "*і глушать*"]),
    (55.6, 68.0, ["для інженерів —", "*просто гарна лялька*"]),
    (68.0, 75.6, ["сигнал *стрибає*", "щосекунди"]),
    (75.6, 80.7, ["1942 —", "*патент*"]),
    (80.7, 85.8, ["замість флоту —", "*військові облігації*"]),
    (85.8, 90.6, ["її звали", "*Геді Ламар*"]),
    (90.6, 93.2, ["*вайфай і блютуз*", "виросли з її ідеї"]),
    (93.2, 100.4, ["*не просто*", "гарна лялька"]),
    (100.4, 108.2, ["не якою тебе бачать,", "а *якою ти є*"]),
    (108.2, DUR, ["не словами,", "а *діями й результатами*"]),
]
# photos at chest level. NO photos of her before 85.8 (name reveal).
PH = [
    (0.0, 2.0, ["extase.jpg"]), (2.0, 4.1, ["vatican.jpg"]),
    (4.1, 6.3, ["castle.jpg"]), (6.3, 8.4, ["keyhole.jpg"]), (8.4, 10.1, ["factory2.jpg"]),
    (10.1, 12.7, ["candles.jpg"]), (12.7, 14.9, ["jewels.jpg"]), (14.9, 16.6, ["train.jpg"]),
    (16.6, 17.6, ["hollywood.jpg"]), (17.6, 18.6, ["theatre.jpg"]),
    (18.6, 21.4, ["rings.jpg"]), (24.3, 26.6, ["projector.jpg"]),
    (33.5, 37.9, ["uboat.jpg"]), (40.8, 44.4, ["torpedo.jpg"]), (44.4, 47.8, ["sub_in.jpg"]),
    (48.3, 52.5, ["radio.jpg"]), (52.5, 55.6, ["radio2.jpg"]), (55.6, 60.3, ["vienna.jpg"]),
    (75.6, 78.4, ["patent.jpg"]), (78.4, 80.7, ["patent_doc.jpg"]), (80.7, 85.8, ["bonds.jpg"]),
    (86.4, 88.4, ["h_stars.jpg"]), (88.4, 90.6, ["h_orange.jpg"]),
    (90.6, 93.2, ["router.jpg", "bt.jpg"]),
    (93.2, 96.6, ["h_star.jpg"]), (96.6, 100.4, ["h_couch.jpg"]),
]
GFX = [(68.0, 75.6, "hop")]
assert all(a >= 85.8 for a, b, fs in PH if any(f.startswith('h_') for f in fs))
from PIL import Image
DIMS = {f: Image.open('public/hl/' + f).size for a, b, fs in PH for f in fs}
json.dump({'dims': DIMS, 'dur': DUR, 'caps': caps, 'keys': KEYS, 'photos': PH, 'gfx': GFX}, open('hl-timeline.json', 'w'), ensure_ascii=False, indent=1)
print(len(caps), 'captions'); [print(c) for c in caps]
