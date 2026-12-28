# Cut list for the "резюме / гірлянда" reel (source: incoming/rl/src.MOV)
import json, sys
import numpy as np, soundfile as sf
SEG = [
 (0.00, 8.70, "Для європейців моє резюме… до 35-36 років"),
 (15.95, 20.66, "10 років маркетингу… партнерство"),
 (20.85, 24.78, "А вони дивилися… з космосу"),
 (30.10, 33.05, "Я почала себе применшувати, ужимати"),
 (48.90, 50.55, "Я просто кажу «Та я людина-"),
 (50.87, 53.22, "оркестр, я можу багато чим займатися»"),
 (57.15, 60.90, "Тільки щоразу я при цьому применшую те, що я зробила"),
 (61.24, 62.10, "за все своє життя"),
 (62.10, 66.20, "Це наш фірмовий комплекс меншовартості…"),
 (66.15, 68.38, "І от перед святами я розплутувала гірлянду"),
 (70.05, 75.88, "і я спіймала себе на думці… здатність світити"),
 (79.00, 85.66, "Коли я бачу резюме… а хто ти"),
 (109.00, 110.14, "Я, як кар'єрна консультантка,"),
 (111.88, 126.00, "абсолютно чітко можу сказати… в коментарях"),
]
def refine(a, sr, t, win=0.10):
    if t <= 0.01 or t >= len(a)/sr - 0.01: return t
    best, bt = 1e9, t
    for c in np.arange(t-win, t+win+1e-6, 0.005):
        i = int(c*sr); w = a[max(0,i-240):i+240]
        r = float(np.sqrt(np.mean(w**2)))
        if r < best: best, bt = r, c
    return round(float(bt), 3)
if __name__ == "__main__":
    a, sr = sf.read(sys.argv[1], dtype='float32')
    out = []
    for i,(s,e,t) in enumerate(SEG):
        out.append(dict(s=s if i==0 else refine(a,sr,s), e=e if e in (53.22,66.20,126.0) else refine(a,sr,e), t=t))
    json.dump(out, open(sys.argv[2],'w'), ensure_ascii=False, indent=1)
    tot = sum(x['e']-x['s'] for x in out); print("total", round(tot,2))
    for x in out: print(x['s'], x['e'], round(x['e']-x['s'],2), x['t'])
