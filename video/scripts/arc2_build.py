"""«Чотири архетипи» v2: teaser papouri at the start + meme cutaways. Builds arc2-segs and public/arc2-cut.mov.
Reuses the word-gap cutting of arc_build. Memes are baked into the cut (full screen if vertical, else boxed on a blurred copy)."""
import json, os, sys, subprocess
from arc_build import W, cut, idx, quiet, SRC, SCR
MEME = 'incoming/meme/'
# name: (file, in, out, layout, crop)
MEMES = {
    'tym_help': ('tym.mp4', 2.25, 4.00, 'box', '496:496:40:40'),     # «Господи, допоможи» + crossing herself
    'tym_lost': ('tym.mp4', 7.20, 8.75, 'box', '496:496:40:40'),     # «Пропало все!»
    'shh':      ('m4.mp4', 0.90, 2.60, 'box', '708:430:6:426'),      # little man «тссс», girl shocked
    'cat':      ('m3.mp4', 0.00, 1.80, 'box', '802:720:10:0'),       # evil laugh
    'choc':     ('m1.mp4', 12.48, 15.95, 'box', '576:796:0:8'),              # «не треба шоколад, я теж не хочу шоколад»
    'klitschko':('m6.mp4', 27.98, 30.20, 'full', None),              # «Один, два. Двадцять два.» + push-ups
    'barbie':   ('m2.mp4', 5.00, 7.20, 'full', None),                # office dance
    'marmot':   ('m5.mp4', 0.00, 1.55, 'full', None),                # «Аааа!»
}
END_OVERRIDE = {(223.52, 228.62): 229.68}
MAXGAP = 0.5
# items: ('src', block, ws, we) | ('meme', name)
PLAN = [
    ('src', 'open', 276.60, 279.00),            # а давайте вип'ємо ще по коктейльчику, а пішли в стриптиз-бар
    ('raw', 'open', 0.01, 3.24), ('raw', 'open', 5.27, 6.29),   # Коротше, зараз буду розказувати дещо таке нудне, що | ніхто не додивиться (drops «бляха, воно буде таке нудне», measured)
    ('meme', 'tym_help'),
    ('src', 'hook', 8.52, 12.20),               # Ті, хто додивляться … в цьому житті
    ('meme', 'shh'),
    ('raw', 'names', 14.71, 19.95), ('src', 'names', 27.56, 30.84),   # end tightened: pause before «Це архетипи» read as a jump
    ('src', 'example', 261.38, 265.38), ('src', 'example', 266.98, 272.90),
    ('meme', 'cat'),
    ('src', 'example', 274.14, 279.00), ('src', 'example', 254.38, 257.54),
    ('src', 'child', 59.52, 63.00), ('src', 'child', 68.34, 70.66), ('src', 'child', 74.42, 78.28),
    ('meme', 'choc'),
    ('src', 'child', 79.02, 79.70), ('src', 'child', 80.86, 82.76),   # починає, не закінчує | розвалює, розкидує і придумує щось наступне («психує» out)
    ('meme', 'tym_lost'),
    ('src', 'trick', 91.78, 93.24), ('src', 'trick', 93.90, 97.56),
    ('meme', 'klitschko'),
    ('src', 'warrior', 129.82, 132.70), ('src', 'warrior', 133.30, 139.06), ('src', 'warrior', 139.92, 140.38),
    ('src', 'warrior', 142.80, 146.34), ('src', 'warrior', 155.90, 160.30),
    ('src', 'master', 171.40, 173.74), ('src', 'master', 176.50, 178.88), ('src', 'master', 179.88, 180.70),
    ('src', 'master', 183.24, 185.10),
    ('meme', 'barbie'),
    ('src', 'master', 185.94, 188.12), ('src', 'master', 189.90, 190.92),
    ('src', 'cycle', 205.98, 211.86), ('src', 'cycle', 216.50, 218.76), ('src', 'cycle', 223.52, 228.62),
    ('src', 'cycle', 230.18, 238.06),
    ('meme', 'marmot'),
    ('src', 'cycle', 238.58, 241.76), ('src', 'cycle', 242.20, 244.08), ('src', 'cycle', 247.34, 249.00),
    ('src', 'ask', 250.46, 252.40),
]
HOLD_AFTER = (238.58, 241.76); HOLD = 0.6
# KEEP: (s, e, hold, block). Memes get a fake negative source range of their length so no word maps onto them.
KEEP, MEMEPOS = [], []
for n_item, it in enumerate(PLAN):
    if it[0] == 'meme':
        f, a, b, lay, cr = MEMES[it[1]]
        fake = -1000.0 - 10 * n_item
        KEEP.append((fake, round(fake + b - a, 3), 0.0, 'meme:' + it[1])); continue
    if it[0] == 'raw':
        KEEP.append((it[2], it[3], 0.0, it[1])); continue
    _, name, ws, we = it
    s, e = cut(ws, we)
    e = END_OVERRIDE.get((ws, we), e)
    i, j = idx(ws), idx(we)
    pieces, cur = [], s
    for k in range(i, j):
        if W[k + 1]['s'] - W[k]['e'] > MAXGAP:
            out = quiet(W[k]['e'] - 0.03, W[k]['e'] + 0.15)
            pieces.append((cur, round(out + 0.10, 2)))
            cur = round(quiet(W[k + 1]['s'] - 0.15, W[k + 1]['s'] + 0.02) - 0.03, 2)
    pieces.append((cur, e))
    for n, (a, b) in enumerate(pieces):
        KEEP.append((a, b, HOLD if (ws, we) == HOLD_AFTER and n == len(pieces) - 1 else 0.0, name))

def render_meme(name, out):
    f, a, b, lay, cr = MEMES[name]
    d = b - a
    if lay == 'full':
        vf = "[0:v]scale=2160:3840:force_original_aspect_ratio=increase:flags=lanczos,crop=2160:3840,setsar=1,fps=30[v]"
    else:
        vf = (f"[0:v]crop={cr},split[a][b];"
              f"[a]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,boxblur=40:3,eq=brightness=-0.12[bg];"
              f"[b]scale=2000:-2:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1,fps=30[v]")
    af = f"[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-17:TP=-2,afade=t=in:d=0.015,afade=t=out:st={d-0.02:.3f}:d=0.02[a]"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-i', MEME + f, '-t', f'{d:.3f}', '-filter_complex', vf + ';' + af,
                    '-map', '[v]', '-map', '[a]', '-t', f'{d:.3f}', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p',
                    '-profile:v', 'high', '-video_track_timescale', '15360', '-c:a', 'pcm_s16le', '-ar', '48000', out], check=True)

if __name__ == '__main__':
    acc, rows = 0.0, []
    for s, e, h, name in KEEP:
        rows.append({'s': s, 'e': e, 'hold': h, 'block': name, 'at': round(acc, 3)}); acc += e - s + h
    json.dump({'dur': round(acc, 3), 'segs': rows}, open('arc2-segs.json', 'w'), ensure_ascii=False, indent=1)
    print('duration', round(acc, 2))
    for r in rows: print(r)
    if '--render-src' in sys.argv:
        tmp = SCR + 'segs/'; os.makedirs(tmp, exist_ok=True); lst = []
        for s, e, h, name in KEEP:
            if name.startswith('meme:'):
                out = f'{tmp}meme_{name[5:]}.mov'
                if not os.path.exists(out): render_meme(name[5:], out + '.part.mov'); os.rename(out + '.part.mov', out)
                lst.append(f"file '{out}'"); continue
            d = e - s
            vf = f"tpad=stop_mode=clone:stop_duration={h}" if h else "null"
            af = f"afade=t=in:d=0.012,afade=t=out:st={d-0.015:.3f}:d=0.015" + (f",apad=pad_dur={h}" if h else "")
            out = f'{tmp}c_{s}_{e}_{h}.mov'; lst.append(f"file '{out}'")
            if os.path.exists(out): continue
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-i', SRC, '-t', f'{d:.3f}', '-vf', vf, '-af', af,
                            '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-threads', '4',
                            '-c:a', 'pcm_s16le', '-ar', '48000', out + '.part.mov'], check=True)
            os.rename(out + '.part.mov', out)
        open(tmp + 'list2.txt', 'w').write('\n'.join(lst))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + 'list2.txt', '-c', 'copy', 'public/arc2-cut.mov'], check=True)
