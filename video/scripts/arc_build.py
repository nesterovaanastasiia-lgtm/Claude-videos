"""«Чотири архетипи»: cut by the editing script (Монтаж_рілса_Архетипи.md). Builds arc-timeline.json and public/arc-cut.mp4."""
import json, sys, subprocess
import numpy as np, soundfile as sf
SCR = '/tmp/claude-0/s/818142721918/scratchpad/ar/'
SRC = 'incoming/ar/src.MOV'
W = json.load(open(SCR + 'words.json'))
A, SR = sf.read(SCR + 'a.wav', dtype='float32')

def db(t):
    x = A[int(t * SR):int((t + 0.02) * SR)]
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

def idx(t):  # word whose start is closest to t
    return min(range(len(W)), key=lambda i: abs(W[i]['s'] - t))

def quiet(a, b):
    ts = np.arange(a, max(a + 0.02, b), 0.01)
    return float(min(ts, key=db)) + 0.01

def cut(ws, we):
    """(first word start, last word start) -> safe (in, out) in the gaps around them."""
    i, j = idx(ws), idx(we)
    pe = W[i - 1]['e'] if i > 0 else 0
    s = quiet(max(pe, W[i]['s'] - 0.35), W[i]['s'] + 0.02)
    ne = W[j + 1]['s'] if j + 1 < len(W) else W[j]['e'] + 0.4
    e = quiet(W[j]['e'] - 0.03, min(ne, W[j]['e'] + 0.4))
    return round(s, 2), round(e, 2)

# (first word, last word) by whisper start times, in final order
PLAN = [
    ('hook',    [(8.52, 12.20)]),                                  # Ті, хто додивляться … в цьому житті
    ('names',   [(14.98, 19.54), (27.56, 30.84)]),                 # існує чотири… людина | Це архетипи … господар
    ('example', [(261.38, 265.38), (266.98, 272.90), (274.14, 279.00), (254.38, 257.54)]),  # чоловік/робота | мама | подруги | нема поганого… мінуси
    ('child',   [(59.52, 63.00), (68.34, 70.66), (74.42, 82.76)]),
    ('trick',   [(91.78, 93.24), (93.90, 97.56)]),
    ('warrior', [(123.94, 126.58), (129.82, 132.70), (133.30, 139.06), (139.92, 140.38), (142.80, 146.34), (155.90, 160.30)]),
    ('master',  [(171.40, 173.74), (176.50, 178.88), (179.88, 180.70), (183.24, 188.12), (189.90, 190.92)]),
    ('cycle',   [(205.98, 211.86), (216.50, 218.76), (223.52, 228.62), (230.18, 238.06), (238.58, 241.76), (242.20, 244.08), (247.34, 249.00)]),
    ('ask',     [(250.46, 252.40)]),
]
HOLD_AFTER = (238.58, 241.76)  # the one long pause (0.6 s) after «…готовий перейти в архетип дитини»
HOLD = 0.6

END_OVERRIDE = {(223.52, 228.62): 229.68}   # whisper misplaces «вниз»; measured: it ends at 229.62
MAXGAP = 0.5   # pauses longer than this inside a phrase are tightened to ~0.25 s
KEEP = []
for name, segs in PLAN:
    for ws, we in segs:
        s, e = cut(ws, we)
        e = END_OVERRIDE.get((ws, we), e)
        i, j = idx(ws), idx(we)
        pieces, cur = [], s
        for k in range(i, j):
            gap = W[k + 1]['s'] - W[k]['e']
            if gap > MAXGAP:
                out = quiet(W[k]['e'] - 0.03, W[k]['e'] + 0.15)
                pieces.append((cur, round(out + 0.10, 2)))
                cur = round(quiet(W[k + 1]['s'] - 0.15, W[k + 1]['s'] + 0.02) - 0.03, 2)
        pieces.append((cur, e))
        for n, (a, b) in enumerate(pieces):
            hold = HOLD if (ws, we) == HOLD_AFTER and n == len(pieces) - 1 else 0.0
            KEEP.append((a, b, hold, name))

if __name__ == '__main__':
    acc, rows = 0.0, []
    for s, e, h, name in KEEP:
        rows.append({'s': s, 'e': e, 'hold': h, 'block': name, 'at': round(acc, 3)})
        acc += e - s + h
    json.dump({'dur': round(acc, 3), 'segs': rows}, open('arc-segs.json', 'w'), ensure_ascii=False, indent=1)
    print('duration', round(acc, 2))
    for r in rows: print(r)
    if '--render-src' in sys.argv:
        import os
        tmp = SCR + 'segs/'; os.makedirs(tmp, exist_ok=True)
        lst = []
        for i, (s, e, h, _) in enumerate(KEEP):
            d = e - s
            vf = f"tpad=stop_mode=clone:stop_duration={h}" if h else "null"
            af = f"afade=t=in:d=0.012,afade=t=out:st={d-0.015:.3f}:d=0.015" + (f",apad=pad_dur={h}" if h else "")
            out = f'{tmp}c_{s}_{e}_{h}.mov'
            lst.append(f"file '{out}'")
            if os.path.exists(out): continue
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-i', SRC, '-t', f'{d:.3f}', '-vf', vf, '-af', af,
                            '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-threads', '4',
                            '-c:a', 'pcm_s16le', '-ar', '48000', out + '.part.mov'], check=True)
            os.rename(out + '.part.mov', out)
        open(tmp + 'list.txt', 'w').write('\n'.join(lst))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + 'list.txt', '-c', 'copy', 'public/arc-cut.mov'], check=True)
