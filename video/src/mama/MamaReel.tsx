import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

/**
 * «Не кажіть мамі» — her own take (one slip cut at 42.58–44.16 s of the original).
 * Styled after the reference used for «20 побачень»: lowercase white words, popular meme clips in white frames,
 * drawn UI (chat, quiz with study results, bars, checklists, planner).
 * Her head fills the top of the frame (curlers): text sits under the chin (y≈1140), cards and memes in 1250–1620.
 */
const FPS = 30;
const S = (s: number) => Math.round(s * FPS);
/** original-take time → edited time (slip 42.58–44.16 removed) */
const O = (t: number) => (t > 43 ? t - 1.58 : t);
export const MAMA_DURATION = S(146.1);

const F_BOLD = "MmMont";
const F_HAND = "MmCaveat";
for (const sub of ["cyrillic", "cyrillic-ext", "latin"]) {
  loadFont({ family: F_BOLD, url: staticFile(`tt/fonts/Montserrat_wght_800-${sub}.woff2`), weight: "800" });
  loadFont({ family: F_BOLD, url: staticFile(`tt/fonts/Montserrat_wght_600-${sub}.woff2`), weight: "600" });
  loadFont({ family: F_HAND, url: staticFile(`tt/fonts/Caveat_wght_700-${sub}.woff2`), weight: "700" });
  loadFont({ family: "MmInter", url: staticFile(`inter/inter-700-${sub}.woff2`), weight: "600" });
}
const SHADOW = "0 3px 14px rgba(0,0,0,0.5), 0 0 2px rgba(0,0,0,0.6)";
const CARD_SHADOW = "0 14px 34px rgba(0,0,0,0.35)";
const PINK = "#E0245E";
const GREEN = "#1FA862";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TY = 1140;

const usePop = (dur: number, out = 4) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 220, mass: 0.7 } });
  const o = interpolate(f, [dur - out, dur], [1, 0], clamp);
  return { f, s, o };
};

/** Words on screen under the chin. "|" = new line, "~" = smaller second line. */
const Big: React.FC<{ text: string; dur: number; y?: number; size?: number }> = ({ text, dur, y = TY, size = 66 }) => {
  const { s, o } = usePop(dur, 2);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: y, width: 1080, textAlign: "center", fontFamily: F_BOLD, fontWeight: 800, color: "#fff", textShadow: SHADOW, lineHeight: 1.0, letterSpacing: "-0.02em", opacity: o, transform: `scale(${0.75 + 0.25 * s})` }}>
        {text.split("|").map((l, k) => {
          const sub = l.startsWith("~");
          const t = l.replace(/^~/, "");
          return (
            <div key={k} style={{ fontSize: Math.min(sub ? size * 0.62 : size, 980 / (t.length * (sub ? 0.56 : 0.62))), fontWeight: sub ? 600 : 800, marginTop: k ? 6 : 0 }}>
              {t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Meme clip in a thin white frame, muted. */
const Clip: React.FC<{ src: string; dur: number; x: number; y: number; w: number; h: number; rot?: number; pos?: string }> = ({ src, dur, x, y, w, h, rot = 0, pos = "center" }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${0.6 + 0.4 * s}) rotate(${rot}deg)` }}>
      <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", border: "6px solid #fff", boxShadow: CARD_SHADOW, background: "#000" }}>
        <OffthreadVideo src={staticFile(`mama/${src}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </div>
    </div>
  );
};

const Card: React.FC<{ dur: number; x?: number; y: number; w: number; rot?: number; children: React.ReactNode; pad?: string }> = ({ dur, x = 540, y, w, rot = 0, children, pad = "24px 28px" }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, borderRadius: 28, background: "#fff", boxShadow: CARD_SHADOW, padding: pad, opacity: o, transform: `scale(${0.8 + 0.2 * s}) rotate(${rot}deg)` }}>{children}</div>
  );
};

/** Two bars: «бажання» stays at zero, «втома» fills to 100%. */
const Bars: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [10, 50], [0, 1], clamp);
  const Row: React.FC<{ label: string; v: number; color: string }> = ({ label, v, color }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F_BOLD, fontWeight: 800, fontSize: 30, color: "#111" }}>
        <span>{label}</span>
        <span style={{ color }}>{Math.round(v * 100)}%</span>
      </div>
      <div style={{ height: 26, borderRadius: 13, background: "#EFEFEF", marginTop: 8, overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: color, borderRadius: 13 }} />
      </div>
    </div>
  );
  return (
    <Card dur={dur} x={330} y={1290} w={420} rot={-2}>
      <Row label="зроблено" v={0.03 * fill} color={GREEN} />
      <Row label="втома" v={fill} color={PINK} />
    </Card>
  );
};

/** Study results: four groups pop in, then the worst (support person) turns red, then «без порад» gets a tick. */
const Quiz: React.FC<{ base: number; dur: number; showAt: number; worstAt: number; ctrlAt: number }> = ({ base, dur, showAt, worstAt, ctrlAt }) => {
  const f = useCurrentFrame();
  const now = base + f / FPS;
  const rows: [string, number, "ctrl" | "worst" | ""][] = [
    ["без жодних порад", 58, "ctrl"],
    ["людина для підтримки", 53, "worst"],
    ["проміжні цілі", 56, ""],
    ["чіткі цілі", 70, ""],
  ];
  const showPct = now >= showAt;
  return (
    <Card dur={dur} y={1250} w={700} pad="22px 26px 18px">
      <div style={{ fontFamily: F_BOLD, fontWeight: 600, fontSize: 22, color: "#999", letterSpacing: "0.06em" }}>ШВЕЦІЯ · 4 ГРУПИ · ХТО ДІЙШОВ ДО МЕТИ</div>
      {rows.map(([t, pct, kind], k) => {
        const p = spring({ frame: f - 4 - k * 5, fps: FPS, config: { damping: 14, stiffness: 220 } });
        const red = kind === "worst" && now >= worstAt;
        const green = kind === "ctrl" && now >= ctrlAt;
        const w = showPct ? interpolate(now, [showAt, showAt + 0.8], [0, pct], clamp) : 0;
        return (
          <div key={k} style={{ position: "relative", height: 62, borderRadius: 31, background: red ? "#FFE3EA" : green ? "#E2F6EA" : "#F2F2F2", overflow: "hidden", marginTop: 10, transform: `translateX(${(1 - p) * -60}px)`, opacity: Math.min(1, p * 1.5), border: red ? `3px solid ${PINK}` : green ? `3px solid ${GREEN}` : "3px solid transparent" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w}%`, background: red ? "rgba(224,36,94,0.25)" : green ? "rgba(31,168,98,0.22)" : "rgba(0,0,0,0.07)" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", fontFamily: F_BOLD, fontWeight: 800, fontSize: 30, color: red ? PINK : "#111" }}>
              <span>{t}</span>
              <span style={{ opacity: showPct ? 1 : 0 }}>{Math.round(w)}%</span>
            </div>
          </div>
        );
      })}
    </Card>
  );
};

/** Hand-written list ticking in sync with speech. mark: "tick" | "cross" | "empty". */
const List: React.FC<{ base: number; dur: number; items: [number, string][]; mark: "tick" | "cross" | "empty"; y?: number; x?: number }> = ({ base, dur, items, mark, y = 1250, x = 260 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 700, opacity: o }}>
      {items.map(([t, text], k) => {
        const lf = f - S(t - base);
        if (lf < 0) return null;
        const p = spring({ frame: lf, fps: FPS, config: { damping: 14, stiffness: 220 } });
        const sym = mark === "tick" ? "✓" : mark === "cross" ? "✕" : "";
        const color = mark === "cross" ? "#FF5C8A" : "#fff";
        return (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 10, transform: `translateX(${(1 - p) * -50}px)`, opacity: Math.min(1, p * 1.5) }}>
            <div style={{ width: 50, height: 50, borderRadius: 10, border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_BOLD, fontWeight: 800, fontSize: 34, color, lineHeight: 1, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>{sym}</div>
            <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 68, color: "#fff", textShadow: SHADOW, lineHeight: 1, textDecoration: mark === "cross" ? "line-through" : "none", textDecorationColor: "#FF5C8A", textDecorationThickness: 5 }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** «рішучість» battery losing a chunk on each beat. */
const Resolve: React.FC<{ base: number; dur: number; hits: number[] }> = ({ base, dur, hits }) => {
  const f = useCurrentFrame();
  const now = base + f / FPS;
  const left = 5 - hits.filter((t) => now >= t).length;
  return (
    <Card dur={dur} y={1290} w={560} rot={2}>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 32, color: "#111", marginBottom: 14 }}>рішучість</div>
      <div style={{ display: "flex", gap: 10 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = i < left;
          const justLost = i === left && hits.some((t) => now >= t && now < t + 0.35);
          return <div key={i} style={{ flex: 1, height: 60, borderRadius: 10, background: on ? (left <= 2 ? PINK : GREEN) : "#EEE", transform: justLost ? "translateY(-10px) rotate(8deg)" : "none", transition: "none" }} />;
        })}
      </div>
    </Card>
  );
};

/** Year planner card: one main goal + a few extra ones, all hidden under scribbles. */
const Planner: React.FC<{ dur: number; note?: string }> = ({ dur, note }) => {
  const f = useCurrentFrame();
  const Line: React.FC<{ w: number; main?: boolean; k: number }> = ({ w, main, k }) => {
    const p = interpolate(f, [8 + k * 5, 16 + k * 5], [0, 1], clamp);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: main ? 6 : 14 }}>
        <div style={{ width: main ? 30 : 22, height: main ? 30 : 22, borderRadius: main ? 15 : 6, border: `3px solid ${main ? PINK : "#bbb"}` }} />
        <div style={{ width: `${w * p}%`, height: main ? 30 : 20, borderRadius: 10, background: main ? "repeating-linear-gradient(-45deg,#333 0 6px,#555 6px 12px)" : "repeating-linear-gradient(-45deg,#aaa 0 5px,#c8c8c8 5px 10px)" }} />
      </div>
    );
  };
  return (
    <Card dur={dur} y={1250} w={560} rot={-2} pad="26px 30px 28px">
      <div style={{ fontFamily: F_BOLD, fontWeight: 600, fontSize: 22, color: "#999", letterSpacing: "0.08em" }}>ПЛАНЕР · 2027</div>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 30, color: "#111", marginTop: 10 }}>головна мета</div>
      <Line w={85} main k={0} />
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 26, color: "#111", marginTop: 18 }}>додаткові</div>
      <Line w={70} k={1} />
      <Line w={55} k={2} />
      <Line w={62} k={3} />
      {note ? <div style={{ position: "absolute", right: -30, bottom: -34, fontFamily: F_HAND, fontWeight: 700, fontSize: 56, color: PINK, transform: "rotate(-6deg)", background: "#fff", padding: "2px 16px", borderRadius: 14, boxShadow: CARD_SHADOW }}>{note}</div> : null}
    </Card>
  );
};

/** Screenshot of her Instagram highlight «PLAN'27» with a pulsing ring and a hand-written hint. */
const Highlight: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, s, o } = usePop(dur);
  const pulse = 1 + 0.06 * Math.sin(f / 4);
  return (
    <div style={{ position: "absolute", left: 420 - 160, top: 1250, width: 320, opacity: o, transform: `scale(${0.7 + 0.3 * s}) rotate(-2deg)` }}>
      <div style={{ borderRadius: 30, overflow: "hidden", border: "6px solid #fff", boxShadow: CARD_SHADOW, background: "#121212" }}>
        <Img src={staticFile("mama/highlight.jpg")} style={{ width: "100%", display: "block", transform: `scale(${pulse})` }} />
      </div>
      <div style={{ position: "absolute", left: 345, top: 90, whiteSpace: "nowrap", fontFamily: F_HAND, fontWeight: 700, fontSize: 72, color: "#fff", textShadow: SHADOW, transform: "rotate(-8deg)", lineHeight: 0.95, textAlign: "center" }}>
        в актуальному
        <div style={{ fontSize: 90 }}>←</div>
      </div>
    </div>
  );
};

type Item = [number, number, React.ReactNode];
/** all times below are ORIGINAL-take seconds; O() maps them to the edited cut */
const T = (a: number, b: number, text: string, size?: number, y?: number): Item => [O(a), O(b), <Big text={text} dur={S(O(b) - O(a))} size={size} y={y} />];
const M = (a: number, b: number, src: string, w: number, h: number, opts: { x?: number; y?: number; rot?: number; pos?: string } = {}): Item => [
  O(a),
  O(b),
  <Clip src={src} dur={S(O(b) - O(a))} x={opts.x ?? 540} y={opts.y ?? 1440} w={w} h={h} rot={opts.rot} pos={opts.pos} />,
];
const X = (a: number, b: number, node: (dur: number, base: number) => React.ReactNode): Item => [O(a), O(b), node(S(O(b) - O(a)), O(a))];

const ITEMS: Item[] = [
  // HOOK
  T(0.0, 2.6, "хочеш, щоб задумка|~100% не відбулася?", 70),
  M(0.3, 2.6, "kermit2", 460, 300, { rot: 2 }),
  T(2.6, 5.0, "достатньо|розповісти мамі", 72),
  M(2.7, 5.0, "monkey", 300, 330, { y: 1450, rot: -2 }),
  // THE CALL — phrases only
  T(5.0, 7.2, "«мам, я хочу|звільнитися»", 66),
  M(5.1, 7.2, "bye", 480, 280, { y: 1460, rot: -2 }),
  T(7.2, 9.3, "«хочу змінити|кар'єру»", 66),
  M(7.3, 9.3, "imagine", 460, 290, { y: 1460, rot: 2 }),
  T(9.3, 12.1, "«не хочу більше|бути вчителькою»", 64),
  M(9.4, 12.1, "teacher", 580, 232, { y: 1420, rot: -2 }),
  T(12.1, 14.5, "та сама пауза|~в слухавці", 64),
  M(12.2, 14.5, "jim", 500, 300, { rot: 2 }),
  T(14.5, 17.1, "«ой, дитино,|~а на що ти житимеш?»", 64),
  M(14.6, 17.1, "chipmunk", 440, 300, { rot: -2 }),
  T(17.1, 19.9, "«у тебе ж|~стабільна зарплата»", 64),
  M(17.2, 19.9, "harold", 360, 320, { rot: 2, pos: "50% 30%" }),
  T(19.9, 22.2, "«ти подивись,|~який час навколо»", 64),
  M(20.0, 22.2, "fine", 480, 300, { rot: -2 }),
  T(22.2, 23.4, "і наше улюблене:", 62),
  M(22.3, 23.4, "travolta", 440, 300, { rot: 2 }),
  T(23.4, 25.9, "«ай, роби|як знаєш»", 74),
  M(23.5, 25.9, "pikachu", 380, 290, { y: 1480, rot: -2 }),
  // AFTER THE CALL
  T(25.9, 33.4, "нічого не зроблено|~а сил уже нема", 64),
  X(26.0, 29.6, (dur) => <Bars dur={dur} />),
  M(29.6, 33.4, "sponge", 440, 320, { rot: 3 }),
  T(33.4, 36.6, "і ще почуття провини", 60),
  M(33.5, 36.6, "pablo", 540, 330, { rot: -2 }),
  // STUDY
  T(36.6, 44.7, "шведи провели|~дослідження", 66),
  X(36.8, 40.2, (dur) => (
    <Card dur={dur} y={1260} w={520} rot={-2}>
      <div style={{ fontFamily: F_BOLD, fontWeight: 600, fontSize: 22, color: "#999", letterSpacing: "0.08em" }}>ДОСЛІДЖЕННЯ · ШВЕЦІЯ</div>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 64, color: "#111", marginTop: 6, lineHeight: 1 }}>500+ людей</div>
      <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 52, color: PINK, marginTop: 8 }}>мета на рік</div>
    </Card>
  )),
  M(40.2, 44.7, "nerd", 480, 300, { rot: 2 }),
  T(44.7, 49.9, "4 групи —|~4 різні поради", 64),
  X(44.8, 49.9, (dur, base) => <Quiz base={base} dur={dur} showAt={O(999)} worstAt={O(999)} ctrlAt={O(999)} />),
  T(49.9, 53.5, "вгадаєш, у кого|~найгірший результат?", 62),
  M(50.0, 53.5, "mathlady", 500, 330, { rot: -2 }),
  T(53.5, 58.0, "у тих, кому порадили|~людину для підтримки", 58),
  X(53.5, 56.0, (dur, base) => <Quiz base={base} dur={dur} showAt={O(53.9)} worstAt={O(54.8)} ctrlAt={O(999)} />),
  M(56.0, 58.0, "kid", 330, 340, { rot: 2 }),
  T(58.0, 63.4, "навіть «нічого не робити»|~дало кращий результат", 54),
  X(58.0, 60.6, (dur, base) => <Quiz base={base} dur={dur} showAt={O(57.0)} worstAt={O(57.0)} ctrlAt={O(58.5)} />),
  M(60.6, 63.4, "sloth", 380, 330, { rot: -2 }),
  // MUM IS NOT THE ENEMY
  T(63.4, 66.9, "мама —|не ворог", 76),
  T(66.9, 69.4, "їй просто страшно", 66),
  M(67.0, 69.4, "sweat", 460, 320, { rot: 2 }),
  T(69.4, 77.8, "вона пережила:", 66),
  X(69.6, 77.8, (dur, base) => <List base={base} dur={dur} mark="tick" items={[[O(70.5), "90-ті"], [O(71.6), "2000-ні"], [O(72.6), "ковід"], [O(75.0), "повномасштабку"]]} />),
  T(78.6, 84.6, "стабільна робота —|~її острівець під ногами", 62),
  M(78.8, 81.8, "cat", 330, 360, { pos: "50% 100%", rot: 2 }),
  M(81.8, 84.6, "agent", 480, 300, { rot: -2 }),
  T(84.6, 88.4, "рятує від провалу", 64),
  M(84.7, 88.4, "dealwith", 480, 300, { rot: 2 }),
  T(88.4, 92.6, "на досвіді|~своїх важких часів", 64),
  M(88.5, 92.6, "flashback", 320, 360, { rot: -2, pos: "50% 30%" }),
  T(92.6, 95.0, "але своя голова|~на плечах є", 64),
  M(92.7, 95.0, "rollsafe", 460, 320, { rot: 2 }),
  T(95.0, 98.7, "кожна така розмова", 62),
  X(95.2, 98.7, (dur, base) => <Resolve base={base} dur={dur} hits={[O(96.0), O(96.7), O(97.4), O(98.0)]} />),
  // EXPERT
  T(98.7, 101.0, "я кар'єрна порадниця", 62),
  T(101.0, 109.5, "перші місяці —|~нікому ні слова", 66),
  M(101.1, 103.5, "agent", 480, 300, { rot: 2 }),
  M(103.5, 106.5, "zip", 480, 300, { rot: -2 }),
  M(106.5, 109.5, "nope", 480, 300, { rot: 2 }),
  T(109.5, 114.4, "поки це лише намір", 62),
  X(110.4, 114.4, (dur, base) => <List base={base} dur={dur} mark="empty" items={[[O(111.4), "план"], [O(112.3), "аргументи"], [O(113.0), "контраргументи"]]} />),
  T(114.4, 118.2, "зруйнувати можна|~однією колкою фразою", 60),
  M(114.5, 116.3, "kermit", 440, 320, { rot: -2 }),
  M(116.3, 118.2, "glass", 480, 300, { rot: 2 }),
  // HER PLANNER
  T(118.2, 126.2, "мій планер на рік", 64),
  X(118.4, 122.4, (dur) => <Planner dur={dur} />),
  M(122.4, 126.2, "notes", 380, 340, { rot: -2 }),
  T(126.2, 135.6, "і я про них|~не скажу нікому", 62),
  M(126.3, 129.9, "nope", 480, 300, { rot: -2 }),
  X(129.9, 135.6, (dur, base) => <List base={base} dur={dur} mark="cross" items={[[O(130.2), "мамі"], [O(131.3), "чоловіку"], [O(135.0), "друзям"]]} />),
  // FINALE
  T(135.6, 140.4, "планер — в актуальному", 62),
  X(136.0, 138.6, (dur) => <Planner dur={dur} note="в актуальному" />),
  X(138.6, 143.2, (dur) => <Highlight dur={dur} />),
  T(140.4, 146.1 + 1.58, "і нікому|~ні слова", 72),
  M(143.2, 146.1 + 1.58, "shh", 520, 360, { pos: "50% 20%", rot: -2 }),
];

/** Punch-in zooms on the base video: toggles between 1.0 and 1.12 at every new caption, 4-frame ease, anchored on the face. */
const ZOOM_TIMES = ITEMS.filter((it) => (it[2] as React.ReactElement).type === Big).map((it) => it[0]).sort((x, y) => x - y);
const useZoom = () => {
  const f = useCurrentFrame();
  let idx = -1;
  for (let i = 0; i < ZOOM_TIMES.length; i++) if (S(ZOOM_TIMES[i]) <= f) idx = i;
  if (idx < 0) return 1;
  const cur = idx % 2 === 0 ? 1.12 : 1.0;
  const prev = idx % 2 === 0 ? 1.0 : 1.12;
  const p = interpolate(f - S(ZOOM_TIMES[idx]), [0, 4], [0, 1], clamp);
  return prev + (cur - prev) * (1 - Math.pow(1 - p, 3));
};
const BaseVideo: React.FC = () => {
  const z = useZoom();
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 28%" }}>
      <OffthreadVideo src={staticFile("mama-src.mov")} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

export const MamaReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <BaseVideo />
    {ITEMS.map(([a, b, node], k) => (
      <Sequence key={k} from={S(a)} durationInFrames={Math.max(1, S(b) - S(a))}>
        {node}
      </Sequence>
    ))}
  </AbsoluteFill>
);
