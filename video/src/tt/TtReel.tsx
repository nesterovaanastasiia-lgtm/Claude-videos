import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

/**
 * «20 побачень за 3 місяці» — her own cut, untouched. Styled after the reference: big lowercase white words
 * over the head, 3D emoji stickers, meme clips in white frames, drawn UI (poll, chat, swipe cards, vacancy cards).
 * Safe zone: nothing above y=320 or below y=1600.
 */
const FPS = 30;
const S = (s: number) => Math.round(s * FPS);
export const TT_DURATION = S(80.5);
const F_BOLD = "TtMont";
const F_HAND = "TtCaveat";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: F_BOLD, url: staticFile(`tt/fonts/Montserrat_wght_800-${sub}.woff2`), weight: "800" });
  loadFont({ family: F_BOLD, url: staticFile(`tt/fonts/Montserrat_wght_600-${sub}.woff2`), weight: "600" });
  loadFont({ family: F_HAND, url: staticFile(`tt/fonts/Caveat_wght_700-${sub}.woff2`), weight: "700" });
}
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) loadFont({ family: "TtInter", url: staticFile(`inter/inter-700-${sub}.woff2`), weight: "600" });
const SHADOW = "0 3px 14px rgba(0,0,0,0.45), 0 0 2px rgba(0,0,0,0.5)";

const CARD_SHADOW = "0 14px 34px rgba(0,0,0,0.35)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const usePop = (dur: number, out = 4) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 220, mass: 0.7 } });
  const o = interpolate(f, [dur - out, dur], [1, 0], clamp);
  return { f, s, o };
};

/** Words on screen. First half: big, over the head (like the reference). From 51 s: smaller, under the chin. *~line* = smaller second line. */
const Big: React.FC<{ text: string; dur: number; y?: number; size?: number }> = ({ text, dur, y = 360, size = 92 }) => {
  const { s, o } = usePop(dur, 2);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: y, width: 1080, textAlign: "center", fontFamily: F_BOLD, fontWeight: 800, color: "#fff", textShadow: SHADOW, lineHeight: 1.0, letterSpacing: "-0.02em", opacity: o, transform: `scale(${0.75 + 0.25 * s})` }}>
        {text.split("|").map((l, k) => {
          const sub = l.startsWith("~");
          const t = l.replace(/^~/, "");
          return (
            <div key={k} style={{ fontSize: Math.min(sub ? size * 0.6 : size, 990 / (t.length * (sub ? 0.56 : 0.62))), fontWeight: sub ? 600 : 800, marginTop: k ? 6 : 0 }}>
              {t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Meme clip in a thin white frame, muted. */
const Clip: React.FC<{ src: string; dur: number; x: number; y: number; w: number; h: number; from?: number; rot?: number; pos?: string }> = ({ src, dur, x, y, w, h, from = 0, rot = 0, pos = "center" }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${0.6 + 0.4 * s}) rotate(${rot}deg)` }}>
      <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", border: "6px solid #fff", boxShadow: CARD_SHADOW, background: "#000" }}>
        <OffthreadVideo src={staticFile(`tt/${src}`)} startFrom={S(from)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </div>
    </div>
  );
};

/** Instagram-style poll, text only. */
const Poll: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, s, o } = usePop(dur);
  const fill = interpolate(f, [8, 26], [0, 1], clamp);
  const Opt: React.FC<{ t: string }> = ({ t }) => (
    <div style={{ position: "relative", height: 70, borderRadius: 35, background: "#EFEFEF", overflow: "hidden", marginTop: 12 }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${50 * fill}%`, background: "linear-gradient(90deg,#FFB86B,#FF5E8A)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", fontFamily: F_BOLD, fontWeight: 800, fontSize: 34, color: "#111" }}>
        <span>{t}</span>
        <span style={{ opacity: fill }}>50%</span>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 540 - 250, top: 1300, width: 500, padding: "22px 26px 26px", borderRadius: 28, background: "#fff", boxShadow: CARD_SHADOW, opacity: o, transform: `scale(${s}) rotate(-2deg)` }}>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 30, color: "#111", textAlign: "center" }}>20 побачень за 3 місяці?</div>
      <Opt t="норм" />
      <Opt t="стрьом" />
    </div>
  );
};

/** Chat bubbles popping in on the spoken words. l = them (grey), r = her (green). Times are absolute; base = item start. */
type Msg = [number, "l" | "r", string];
const Chat: React.FC<{ base: number; msgs: Msg[]; dur: number; y: number; title: string; avatar: string }> = ({ base, msgs, dur, y, title, avatar }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  const appear = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: 540 - 330, top: y, width: 660, borderRadius: 28, background: "#fff", boxShadow: CARD_SHADOW, overflow: "hidden", opacity: o, transform: `scale(${0.85 + 0.15 * appear})` }}>
      <div style={{ height: 76, background: "#F4F4F4", display: "flex", alignItems: "center", padding: "0 22px", gap: 16 }}>
        <Img src={staticFile(`tt/${avatar}`)} style={{ width: 52, height: 52, borderRadius: 26, objectFit: "cover" }} />
        <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 30, color: "#222" }}>{title}</div>
      </div>
      <div style={{ padding: "12px 22px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs.map(([t, side, text], k) => {
          const lf = f - S(t - base);
          if (lf < 0) return null;
          const p = spring({ frame: lf, fps: FPS, config: { damping: 13, stiffness: 240 } });
          return (
            <div key={k} style={{ alignSelf: side === "l" ? "flex-start" : "flex-end", maxWidth: 480, transform: `scale(${p})`, transformOrigin: side === "l" ? "left bottom" : "right bottom" }}>
              <div style={{ background: side === "l" ? "#EDEDED" : "#CDE6B6", borderRadius: 22, padding: "13px 22px", fontFamily: "TtInter", fontWeight: 600, fontSize: 31, color: "#1a1a1a", lineHeight: 1.18 }}>{text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Three dating cards swiped left, one by one (faceless profile cards). */
const Swipe: React.FC<{ base: number; dur: number; times: number[] }> = ({ base, dur, times }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  const bgs = ["linear-gradient(160deg,#C9D6FF,#E2E2E2)", "linear-gradient(160deg,#FBD3E9,#BB377D)", "linear-gradient(160deg,#F6D365,#FDA085)"];
  return (
    <div style={{ position: "absolute", left: 540 - 150, top: 1270, width: 300, height: 320, opacity: o }}>
      {[2, 1, 0].map((idx) => {
        const t = times[idx];
        const gone = interpolate(f, [S(t - base), S(t - base) + 8], [0, 1], clamp);
        return (
          <div key={idx} style={{ position: "absolute", inset: 0, borderRadius: 24, background: bgs[idx], border: "6px solid #fff", boxShadow: CARD_SHADOW, overflow: "hidden", transform: `translateX(${-gone * 800}px) rotate(${-gone * 26 + (idx - 1) * 3}deg)` }}>
            <div style={{ position: "absolute", left: 95, top: 60, width: 110, height: 110, borderRadius: 55, background: "rgba(255,255,255,0.75)" }} />
            <div style={{ position: "absolute", left: 50, top: 185, width: 200, height: 160, borderRadius: "100px 100px 0 0", background: "rgba(255,255,255,0.75)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "linear-gradient(transparent, rgba(0,0,0,0.45))" }} />
            <div style={{ position: "absolute", left: 18, bottom: 16, width: 120, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.9)" }} />
          </div>
        );
      })}
    </div>
  );
};

/** Laptop with a film on screen (Bridget on the sofa with wine). */
const Laptop: React.FC<{ dur: number; x: number; y: number }> = ({ dur, x, y }) => {
  const { s, o } = usePop(dur);
  const W = 420;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y, width: W, opacity: o, transform: `scale(${0.6 + 0.4 * s}) rotate(3deg)`, filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.4))" }}>
      <div style={{ background: "#1b1b1d", borderRadius: "18px 18px 0 0", padding: 12 }}>
        <div style={{ width: W - 24, height: (W - 24) * 0.58, overflow: "hidden", borderRadius: 4, background: "#000" }}>
          <OffthreadVideo src={staticFile("tt/bridget.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
      <div style={{ height: 18, margin: "0 -24px", background: "linear-gradient(#d9d9dc,#9d9da2)", borderRadius: "0 0 14px 14px" }} />
    </div>
  );
};

/** Whole block at the bottom: «що далі?» + hand-written list ticking in sync with speech. */
const Checklist: React.FC<{ base: number; dur: number; items: [number, string][] }> = ({ base, dur, items }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 250, top: 1120, width: 640, opacity: o }}>
      {items.map(([t, text], k) => {
        const lf = f - S(t - base);
        if (lf < 0) return null;
        const p = spring({ frame: lf, fps: FPS, config: { damping: 14, stiffness: 220 } });
        return (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12, transform: `translateX(${(1 - p) * -50}px)`, opacity: Math.min(1, p * 1.5) }}>
            <div style={{ width: 46, height: 46, borderRadius: 10, border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_HAND, fontSize: 48, color: "#fff", lineHeight: 1, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>✓</div>
            <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 64, color: "#fff", textShadow: SHADOW, lineHeight: 1 }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Vacancy cards swiped left with a hand-written excuse. */
const Vacancies: React.FC<{ base: number; dur: number; items: [number, string, string][] }> = ({ base, dur, items }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 540 - 230, top: 1150, width: 460, height: 260, opacity: o }}>
      {[...items].reverse().map(([t, title, excuse], k) => {
        const gone = interpolate(f, [S(t - base), S(t - base) + 8], [0, 1], clamp);
        const showEx = f >= S(t - base) - 20 && gone < 1;
        return (
          <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#fff", boxShadow: CARD_SHADOW, padding: "26px 30px", transform: `translateX(${-gone * 900}px) rotate(${-gone * 22}deg)` }}>
            <div style={{ fontFamily: F_BOLD, fontWeight: 600, fontSize: 24, color: "#999", letterSpacing: "0.04em" }}>ВАКАНСІЯ</div>
            <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 44, color: "#111", marginTop: 8, lineHeight: 1.05 }}>{title}</div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {[130, 90, 110].map((w, i) => (
                <div key={i} style={{ width: w, height: 16, borderRadius: 8, background: "#ECECEC" }} />
              ))}
            </div>
            {showEx ? <div style={{ position: "absolute", right: 20, bottom: 14, fontFamily: F_HAND, fontWeight: 700, fontSize: 50, color: "#E0245E", transform: "rotate(-5deg)" }}>{excuse}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Drake meme as the ending comparison; stays to the last frame. */
const DrakeFinale: React.FC<{ t2: number }> = ({ t2 }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 200 } });
  const b = spring({ frame: f - S(t2), fps: FPS, config: { damping: 13, stiffness: 200 } });
  const Row: React.FC<{ p: number; src: string; top: string; bottom: string; bad?: boolean }> = ({ p, src, top, bottom, bad }) => (
    <div style={{ display: "flex", height: 200, marginBottom: 14, borderRadius: 18, overflow: "hidden", border: "6px solid #fff", boxShadow: CARD_SHADOW, transform: `scale(${p})`, opacity: Math.min(1, p * 1.4) }}>
      <div style={{ width: 240, height: "100%", background: "#000" }}>
        <OffthreadVideo src={staticFile(`tt/${src}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%" }} />
      </div>
      <div style={{ flex: 1, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 16px" }}>
        <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 38, color: "#111", lineHeight: 1.05, whiteSpace: "nowrap" }}>{top}</div>
        <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 52, color: bad ? "#E0245E" : "#1FA862", marginTop: 4 }}>{bottom}</div>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 540 - 290, width: 580, top: 1110 }}>
      <Row p={a} src="drakeyes.mp4" top="пауза" bottom="закінчиться" />
      {f >= S(t2) ? <Row p={b} src="drakeno.mp4" top="вдаваний пошук" bottom="триває роками" bad /> : null}
    </div>
  );
};

type Item = [number, number, React.ReactNode];
const T = (a: number, b: number, text: string, y?: number, size?: number): Item => [a, b, <Big text={text} dur={S(b - a)} y={y} size={size} />];
const M = (a: number, b: number, src: string, w: number, h: number, opts: { x?: number; y?: number; from?: number; rot?: number; pos?: string } = {}): Item => [
  a,
  b,
  <Clip src={src} dur={S(b - a)} x={opts.x ?? 540} y={opts.y ?? 1440} w={w} h={h} from={opts.from} rot={opts.rot} pos={opts.pos} />,
];
// text under the chin: 51–57.3 s (close shot) and 57.3 s+ (she leans back)
const LOW1 = 1250;
const LOW2 = 990;

const ITEMS: Item[] = [
  // HOOK — big words over the head, memes under the face
  T(0.0, 2.25, "20 побачень|~за 3 місяці після розлучення", 350, 104),
  M(0.4, 2.25, "mathlady.mp4", 400, 306, { rot: -2 }),
  T(2.25, 3.45, "норм чи стрьом?", 360, 96),
  [2.25, 3.45, <Poll dur={S(1.2)} />],
  T(3.45, 7.15, "половина подумала:|~так вона і в шлюбі гуляла", 360, 80),
  M(3.9, 7.15, "dog.mp4", 420, 316, { from: 0.5, rot: -2 }),
  T(7.15, 10.35, "а друга половина:|~хай людина живе", 360, 80),
  T(10.35, 13.85, "хай насолоджується|~життям", 360, 92),
  M(10.4, 13.85, "rats.mp4", 300, 334, { y: 1440, rot: 2 }),
  // THIRD OPTION
  T(13.85, 15.65, "але є|третій варіант", 340, 96),
  M(13.9, 15.65, "huh.mp4", 290, 346, { y: 1430 }),
  T(15.65, 19.45, "ставить тіндер|~не щоб знайти", 360, 92),
  M(16.0, 19.45, "chloe.mp4", 290, 320, { y: 1430, rot: -2 }),
  T(19.45, 21.65, "а тому що|подруги", 360, 96),
  [21.65, 26.75, <Chat base={21.65} title="благородні левиці" avatar="cups3.jpg" y={1250} dur={S(5.1)} msgs={[[21.75, "l", "ну що, ти тепер вільна!"], [23.0, "l", "треба шукати стосунки"], [25.1, "l", "скільки можна бути самій?!"]]} />],
  // TINDER ONCE A MONTH
  T(26.75, 29.95, "раз на місяць|~3 профілі", 340, 100),
  [26.75, 29.95, <Swipe base={26.75} dur={S(3.2)} times={[28.75, 29.35, 29.75]} />],
  [29.95, 38.2, <Chat base={29.95} title="Анжелка" avatar="jolie.jpg" y={1270} dur={S(8.25)} msgs={[[30.0, "l", "ну що, є хтось?"], [31.8, "r", "та придивляюся, але там самі кринжатики"], [37.3, "l", "ну ясно"]]} />],
  // ILLUSION
  T(38.2, 40.6, "це не пошук", 360, 100),
  M(38.3, 42.35, "kombucha.mp4", 330, 354, { y: 1430, rot: 2 }),
  T(40.6, 42.35, "це ілюзія|пошуку", 350, 108),
  T(42.35, 44.05, "формально|~в процесі", 360, 100),
  M(42.4, 44.05, "rollsafe.mp4", 420, 316, { rot: -2 }),
  T(44.05, 49.55, "а фактично", 360, 92),
  M(44.5, 49.55, "cat.mp4", 280, 330, { x: 290, y: 1430, rot: -3 }),
  [45.8, 49.55, <Laptop dur={S(3.75)} x={740} y={1310} />],
  T(49.55, 51.05, "а тепер|~те саме без тіндера", 360, 96),
  M(49.6, 51.05, "leo.mp4", 430, 282, { y: 1430 }),
  // EXPERT PART — text moves under the chin, smaller
  T(51.05, 53.35, "я кар'єрна консультантка", LOW1, 60),
  T(53.35, 54.75, "пауза — це нормально", LOW1, 64),
  T(54.75, 57.3, "час зупинитись|~і подумати", LOW1, 60),
  T(57.3, 64.5, "що далі?", LOW2, 66),
  [57.3, 64.5, <Checklist base={57.3} dur={S(7.2)} items={[[58.5, "чого я хочу"], [61.2, "що я вмію"], [62.2, "чого не вмію"], [63.3, "що опанувати"]]} />],
  T(64.5, 68.3, "ненормально —|~вдавати пошук", LOW2, 64),
  M(64.7, 68.3, "michael.mp4", 440, 278, { y: 1290, rot: -2 }),
  T(68.3, 74.25, "не гідна|~мого досвіду", LOW2, 64),
  [68.3, 74.25, <Vacancies base={68.3} dur={S(5.95)} items={[[70.2, "маркетолог", "нижче мого рівня"], [71.7, "проджект", "не мій вайб"], [73.2, "менеджерка", "ну таке"]]} />],
  // FINALE
  T(74.25, 80.5, "пауза чи вдаваний пошук?", LOW2, 56),
  [74.25, 80.5, <DrakeFinale t2={2.75} />],
];

export const TtReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("tt-src.mov")} style={{ width: "100%", height: "100%" }} />
    {ITEMS.map(([a, b, node], k) => (
      <Sequence key={k} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
        {node}
      </Sequence>
    ))}
  </AbsoluteFill>
);
