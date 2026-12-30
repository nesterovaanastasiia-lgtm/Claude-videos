"""12-frame contact sheet (4x3) with timecodes; frames chosen to cover intro captions, the test timer (incl. last 10 s) and outro."""
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
TL = json.load(open('rils-timeline.json'))
v = sys.argv[1]; d = TL[v]; T = d['testStart']; D = d['dur']
caps = [c for c in d['caps']]
mid = lambda c: round((c[0] + c[1]) / 2, 2)
intro = [c for c in caps if c[0] < T]; outro = [c for c in caps if c[0] >= T]
ts = [mid(intro[1]), mid(intro[len(intro) // 3]), mid(intro[2 * len(intro) // 3]), mid(intro[-1]),
      T + 0.5, T + 10.5, T + 19.5, T + 25.5, T + 29.5,
      mid(outro[0]), mid(outro[len(outro) // 2]), mid(outro[-1])]
W, H = 300, 533
sheet = Image.new('RGB', (W * 4 + 50, (H + 40) * 3 + 40), '#1a1a1a')
dr = ImageDraw.Draw(sheet)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
for i, t in enumerate(ts):
    out = f'/tmp/claude-0/s/818142721918/scratchpad/new/cs{v}{i}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', f'../deliverables/rils-{v}.mp4', '-frames:v', '1', '-vf', f'scale={W}:{H}', out], check=True)
    x = 10 + (i % 4) * (W + 10); y = 10 + (i // 4) * (H + 40)
    sheet.paste(Image.open(out), (x, y + 32))
    dr.text((x, y + 4), f'{int(t // 60)}:{t % 60:05.2f}', fill='#F2EADC', font=f)
sheet.save(f'../deliverables/rils-{v}-contact.jpg', quality=90)
print(v, ts)
