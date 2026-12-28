# «Картка дня, день 2» — 5:18 source cut to ~63 s. Every cut sits in a measured silence.
import json, sys, subprocess
SRC = 'incoming/card/src.mp4'
HOLD = 0.4  # silent beat after the card question (video runs on, audio muted)
KEEP = [(214.80, 219.75), (220.05, 225.14),            # тригер: кандидати-роботи
        (137.45, 140.27), (142.40, 149.86),            # біль: хочемо бути класними, лояльність
        (12.00, 14.47),                                # питання з картки
        (80.52, 81.85), (82.75, 87.62), (89.86, 92.60), (94.52, 95.50),  # бренд запам'ятовують через емоцію
        (199.86, 208.15),                              # так само — емоція в рекрутера
        (225.20, 234.22),                              # помиляється, уточнює, жартує
        (297.00, 305.58), (307.24, 311.92)]            # закриття: як виділитися
def seglen(s, e): return e - s + (HOLD if (s, e) == (12.00, 14.47) else 0)
def m(t):
    acc = 0.0
    for s, e in KEEP:
        if s <= t <= e: return acc + t - s
        acc += seglen(s, e)
    raise ValueError(t)
DUR = round(sum(seglen(s, e) for s, e in KEEP), 3)
CAPS = [
 (214.80,"кандидати, які, як робот,"),(216.54,"відповідають правильно"),(217.50,"на всі питання на резюме"),
 (220.23,"але ні кроку вліво,"),(222.02,"ні кроку вправо —"),(222.88,"вони *не запам'ятовуються*"),
 (137.46,"ми всі хочемо бути *класними*"),(142.42,"часто, особливо,"),(143.70,"чим довше ми шукаємо роботу,"),
 (145.30,"тим більш *лояльними*"),(148.22,"ми стаємо до роботодавця"),
 (12.10,"як залишити *хороше враження?*"),
 (80.88,"в маркетингу бренд"),(82.76,"купують або запам'ятовують"),(85.00,"тоді, коли він лишає *емоцію*"),
 (89.90,"заздрість, гнів,"),(91.60,"закоханість,"),(94.56,"обурення"),
 (199.90,"так само маємо бути"),(200.88,"тобто ви маєте викликати"),(203.74,"в рекрутера"),
 (204.48,"або наймаючого менеджера"),(206.36,"якусь *емоцію*"),
 (225.22,"але якщо людина"),(226.56,"навіть *помиляється*,"),(227.88,"навіть відповідає не зовсім правильно,"),
 (229.68,"задає уточнюючі питання,"),(231.36,"*відстоює* свою думку,"),(232.54,"*жартує*"),
 (297.06,"тож варто продумати,"),(298.54,"як ви будете *емоційно виділятися*"),(301.32,"серед решти кандидатів"),
 (303.00,"можливо, ви почнете розмову"),(304.84,"з якогось *жарта*"),
 (307.30,"можливо, будете використовувати"),(309.94,"якісь яскраві *метафори*"),
]
# key lines: [srcStart, srcEnd, lines]; *x* = bold italic accent
KEYS = [
 (214.80, 225.14, ["відповідаєте *ідеально*,", "а вас *не запам'ятовують*"]),
 (142.40, 149.86, ["чим довше шукаємо роботу,", "тим ми *зручніші*"]),
 (80.52, 95.50, ["бренд запам'ятовують", "через *емоцію*"]),
 (199.86, 208.15, ["і вас —", "*так само*"]),
 (225.20, 234.22, ["помилка, питання, жарт —", "це *не мінус*"]),
 (297.00, 311.92, ["не робот,", "а *жива людина*"]),
]
CARD = (12.00, 14.47)
if __name__ == '__main__':
    bounds = []; acc = 0.0
    for s, e in KEEP[:-1]:
        acc += seglen(s, e); bounds.append(round(acc, 3))
    caps = []
    order = sorted(CAPS, key=lambda c: m(c[0]))
    for k, (t, txt) in enumerate(order):
        a = m(t); b = m(order[k + 1][0]) if k + 1 < len(order) else DUR
        caps.append([round(a, 3), round(min(b, a + 3.2), 3), txt])
    keys = [[round(m(a), 3), round(m(b), 3), l] for a, b, l in KEYS]
    json.dump(dict(dur=DUR, cuts=bounds, caps=caps, keys=keys, card=[round(m(CARD[0]), 3), round(m(CARD[1]), 3)], day="день 2"),
              open('card-timeline.json', 'w'), ensure_ascii=False, indent=1)
    print('duration', DUR)
    if '--render-src' in sys.argv:
        f = []; c = ''
        for i, (s, e) in enumerate(KEEP):
            d = e - s; h = seglen(s, e) - d
            f.append(f"[0:v]trim={s}:{e + h},setpts=PTS-STARTPTS[v{i}]")
            f.append(f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.015:.3f}:d=0.015,apad=pad_dur={h}[a{i}]")
            c += f"[v{i}][a{i}]"
        f.append(c + f"concat=n={len(KEEP)}:v=1:a=1[cv][ca]")
        f.append("[cv]fps=30,format=yuv420p,eq=brightness=0.015:contrast=1.04:gamma=1.03:saturation=0.96,colorbalance=rm=-0.02:bm=0.02:rh=-0.01:bh=0.01[vo]")
        f.append("[ca]highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex', ';'.join(f), '-map', '[vo]', '-map', '[ao]',
                        '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
                        'public/card-cut.mp4'], check=True)
