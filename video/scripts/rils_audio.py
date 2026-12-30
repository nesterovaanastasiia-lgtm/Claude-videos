"""Audio for the test reels: voice (intro + 30 s silence + outro) normalized to -16 LUFS,
music under it: quiet under speech, loud during the 30 s test, the track's drop lands on the test start."""
import json, subprocess, sys
TL = json.load(open('rils-timeline.json'))
SRC = {'A': 'incoming/new/vA0CCB44D.MOV', 'B': 'incoming/new/v62756A87.MOV'}
MUSIC = 'incoming/new/troy.mp3'
DROP = 46.5          # sustained loud part of the track starts here
UNDER = 0.10         # music gain under speech (~ -20 dB)
LOUD = 0.60          # music gain during the test
RAMP = 0.35
S = '/tmp/claude-0/s/818142721918/scratchpad/new/'
def run(c): subprocess.run(c, check=True)
for v in sys.argv[1:] or ['A', 'B']:
    d = TL[v]; a0, a1 = d['intro']; b0, b1 = d['outro']; T = d['testStart']; TE = T + d['test']; D = d['dur']
    # voice
    run(['ffmpeg', '-v', 'error', '-y', '-i', SRC[v], '-filter_complex',
         f"[0:a]atrim={a0}:{a1},asetpts=N/SR/TB,aresample=48000[i];"
         f"anullsrc=r=48000:cl=stereo,atrim=0:{d['test']}[z];"
         f"[0:a]atrim={b0}:{b1},asetpts=N/SR/TB,aresample=48000[o];"
         f"[i][z][o]concat=n=3:v=0:a=1,aformat=channel_layouts=stereo,"
         f"loudnorm=I=-16:TP=-1.5:LRA=11[vo]", '-map', '[vo]', '-ar', '48000', '-c:a', 'pcm_s16le', S + f'voice{v}.wav'])
    off = DROP - T
    g = (f"if(lt(t,{T-RAMP}),{UNDER},if(lt(t,{T}),{UNDER}+({LOUD}-{UNDER})*(t-{T-RAMP})/{RAMP},"
         f"if(lt(t,{TE}),{LOUD},if(lt(t,{TE+RAMP}),{LOUD}-({LOUD}-{UNDER})*(t-{TE})/{RAMP},{UNDER}))))")
    run(['ffmpeg', '-v', 'error', '-y', '-i', MUSIC, '-i', S + f'voice{v}.wav', '-filter_complex',
         f"[0:a]atrim={off}:{off+D},asetpts=N/SR/TB,aresample=48000,loudnorm=I=-16:TP=-1.5,volume='{g}':eval=frame,"
         f"afade=t=in:d=0.6,afade=t=out:st={D-1.8}:d=1.8[m];"
         f"[1:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[x]",
         '-map', '[x]', '-ar', '48000', '-c:a', 'pcm_s16le', S + f'mix{v}.wav'])
    print(v, subprocess.run(['ffmpeg', '-hide_banner', '-i', S + f'mix{v}.wav', '-af', 'ebur128', '-f', 'null', '-'],
                            capture_output=True, text=True).stderr.split('Summary:')[1].split('LRA:')[0].strip())
