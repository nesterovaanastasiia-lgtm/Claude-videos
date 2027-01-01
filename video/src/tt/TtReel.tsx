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

const usePop = (dur: number, out = 4) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 220, mass: 0.7 } });
  const o = interpolate(f, [dur - out, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { f, s, o };
};

/** Big words over the head, like the reference. *word* = larger line. */
const Big: React.FC<{ text: string; dur: number; y?: number; size?: number }> = ({ text, dur, y = 360, size = 92 }) => {
  const { s, o } = usePop(dur, 2);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: y,
          width: 1080,
          textAlign: "center",
          fontFamily: F_BOLD,
          fontWeight: 800,
          color: "#fff",
          textShadow: SHADOW,
          lineHeight: 1.0,
          letterSpacing: "-0.02em",
          opacity: o,
          transform: `scale(${0.7 + 0.3 * s})`,
        }}
      >
        {text.split("|").map((l, k) => (
          <div key={k} style={{ fontSize: Math.min(l.startsWith("~") ? size * 0.55 : size, 990 / (l.replace(/^~/, "").length * (l.startsWith("~") ? 0.56 : 0.62))), fontWeight: l.startsWith("~") ? 600 : 800, marginTop: k ? 6 : 0 }}>
            {l.replace(/^~/, "")}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Emoji: React.FC<{ name: string; dur: number; x: number; y: number; size?: number; rot?: number }> = ({ name, dur, x, y, size = 230, rot = 0 }) => {
  const { f, s, o } = usePop(dur);
  const wob = Math.sin(f / 7) * 4;
  return (
    <Img
      src={staticFile(`tt/emoji/${name}.png`)}
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, transform: `scale(${s}) rotate(${rot + wob}deg)`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.35))" }}
    />
  );
};

/** Meme clip in a white frame, muted (her voice carries on). */
const Clip: React.FC<{ src: string; dur: number; x: number; y: number; w: number; h: number; from?: number; rot?: number; label?: string }> = ({ src, dur, x, y, w, h, from = 0, rot = 0, label }) => {
  const { s, o } = usePop(dur);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${0.6 + 0.4 * s}) rotate(${rot}deg)` }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 16px 40px rgba(0,0,0,0.4)", background: "#000" }}>
        <OffthreadVideo src={staticFile(`tt/${src}`)} startFrom={S(from)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {label ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -34, textAlign: "center" }}>
          <span style={{ background: "#fff", color: "#111", fontFamily: F_BOLD, fontWeight: 800, fontSize: 38, padding: "8px 20px", borderRadius: 14, boxShadow: "0 8px 20px rgba(0,0,0,0.25)" }}>{label}</span>
        </div>
      ) : null}
    </div>
  );
};

/** Instagram-style poll sticker. */
const Poll: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, s, o } = usePop(dur);
  const fill = interpolate(f, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const Opt: React.FC<{ t: string; em: string; pct: number }> = ({ t, em, pct }) => (
    <div style={{ position: "relative", height: 96, borderRadius: 48, background: "#EFEFEF", overflow: "hidden", marginTop: 16 }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct * fill}%`, background: "linear-gradient(90deg,#FFB86B,#FF5E8A)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", fontFamily: F_BOLD, fontWeight: 800, fontSize: 44, color: "#111" }}>
        <span>{t}</span>
        <Img src={staticFile(`tt/emoji/${em}.png`)} style={{ width: 70, height: 70 }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 190, top: 1130, width: 700, padding: "30px 34px 34px", borderRadius: 36, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", opacity: o, transform: `scale(${s}) rotate(-3deg)` }}>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 40, color: "#111", textAlign: "center" }}>20 побачень за 3 місяці?</div>
      <Opt t="норм" em="smiling_face_with_sunglasses" pct={50} />
      <Opt t="стрьом" em="grimacing_face" pct={50} />
    </div>
  );
};

/** Chat bubbles that pop in one by one. side: l = them (grey), r = her (green). */
type Msg = [number, "l" | "r", string];
const Chat: React.FC<{ base: number; msgs: Msg[]; dur: number; y?: number; title?: string }> = ({ base, msgs, dur, y = 1050, title }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const appear = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: 110, top: y, width: 860, borderRadius: 36, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", overflow: "hidden", opacity: o, transform: `scale(${0.8 + 0.2 * appear})` }}>
      <div style={{ height: 92, background: "#F4F4F4", display: "flex", alignItems: "center", padding: "0 30px", gap: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: 28, background: "#D9D9D9" }} />
        <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 34, color: "#333" }}>{title ?? ""}</div>
      </div>
      <div style={{ padding: "16px 30px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
        {msgs.map(([t, side, text], k) => {
          const lf = f - S(t - base);
          if (lf < 0) return null;
          const p = spring({ frame: lf, fps: FPS, config: { damping: 13, stiffness: 240 } });
          return (
            <div key={k} style={{ alignSelf: side === "l" ? "flex-start" : "flex-end", maxWidth: 620, transform: `scale(${p})`, transformOrigin: side === "l" ? "left bottom" : "right bottom" }}>
              <div style={{ background: side === "l" ? "#EDEDED" : "#CDE6B6", borderRadius: 30, padding: "20px 30px", fontFamily: "TtInter", fontWeight: 600, fontSize: 40, color: "#1a1a1a", lineHeight: 1.18 }}>{text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Three dating cards swiped left, one by one. */
const Swipe: React.FC<{ base: number; dur: number; faces: string[]; times: number[]; label?: string }> = ({ base, dur, faces, times, label }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 540 - 250, top: 1040, width: 500, height: 540, opacity: o }}>
      {faces.map((face, k) => {
        const idx = faces.length - 1 - k; // bottom card first in DOM
        const t = times[idx];
        const gone = interpolate(f, [S(t - base), S(t - base) + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const name = faces[idx];
        return (
          <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(160deg,#FFE3EC,#FFF6E9)", border: "8px solid #fff", boxShadow: "0 18px 44px rgba(0,0,0,0.35)", transform: `translateX(${-gone * 900}px) rotate(${-gone * 28 + (idx - 1) * 2}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(`tt/emoji/${name}.png`)} style={{ width: 300, height: 300 }} />
            <div style={{ display: "flex", gap: 60, marginTop: 24 }}>
              <div style={{ width: 96, height: 96, borderRadius: 48, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_BOLD, fontWeight: 800, fontSize: 56, color: "#FF4D6A", boxShadow: "0 6px 14px rgba(0,0,0,0.15)" }}>✕</div>
              <div style={{ width: 96, height: 96, borderRadius: 48, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, color: "#2ECC71", boxShadow: "0 6px 14px rgba(0,0,0,0.15)" }}>♥</div>
            </div>
          </div>
        );
      })}
      {label ? (
        <div style={{ position: "absolute", left: -140, right: -140, top: -90, textAlign: "center", fontFamily: F_HAND, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: SHADOW }}>{label}</div>
      ) : null}
    </div>
  );
};

/** Vacancy cards swiped left with a hand-written excuse. */
const Vacancies: React.FC<{ base: number; dur: number; items: [number, string, string][] }> = ({ base, dur, items }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 540 - 330, top: 1080, width: 660, height: 420, opacity: o }}>
      {[...items].reverse().map(([t, title, excuse], k) => {
        const gone = interpolate(f, [S(t - base), S(t - base) + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const showEx = f >= S(t - base) - 18 && gone < 1;
        return (
          <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#fff", boxShadow: "0 18px 44px rgba(0,0,0,0.35)", padding: "36px 40px", transform: `translateX(${-gone * 1000}px) rotate(${-gone * 24}deg)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Img src={staticFile("tt/emoji/briefcase.png")} style={{ width: 80, height: 80 }} />
              <div style={{ fontFamily: F_BOLD, fontWeight: 600, fontSize: 30, color: "#888" }}>вакансія</div>
            </div>
            <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 52, color: "#111", marginTop: 18, lineHeight: 1.08 }}>{title}</div>
            <div style={{ display: "flex", gap: 14, marginTop: 24 }}>
              {[180, 120, 150].map((w, i) => (
                <div key={i} style={{ width: w, height: 22, borderRadius: 11, background: "#ECECEC" }} />
              ))}
            </div>
            {showEx ? (
              <div style={{ position: "absolute", right: 24, bottom: 22, fontFamily: F_HAND, fontWeight: 700, fontSize: 58, color: "#E0245E", transform: "rotate(-6deg)" }}>{excuse}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** Fake progress bar: «пошук… 3%». */
const Loading: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, s, o } = usePop(dur);
  const p = interpolate(f, [0, 40], [0, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 190, top: 1260, width: 700, opacity: o, transform: `scale(${s})` }}>
      <div style={{ fontFamily: F_BOLD, fontWeight: 800, fontSize: 44, color: "#fff", textShadow: SHADOW, marginBottom: 14 }}>пошук… {Math.round(p)}%</div>
      <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.35)", border: "4px solid #fff", overflow: "hidden" }}>
        <div style={{ width: `${p}%`, height: "100%", background: "#fff" }} />
      </div>
    </div>
  );
};

/** Hand-written checklist that ticks in sync with speech. */
const Checklist: React.FC<{ base: number; dur: number; items: [number, string][] }> = ({ base, dur, items }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 170, top: 1110, width: 760, opacity: o }}>
      {items.map(([t, text], k) => {
        const lf = f - S(t - base);
        if (lf < 0) return null;
        const p = spring({ frame: lf, fps: FPS, config: { damping: 14, stiffness: 220 } });
        return (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18, transform: `translateX(${(1 - p) * -60}px)`, opacity: Math.min(1, p * 1.5) }}>
            <div style={{ width: 62, height: 62, borderRadius: 14, border: "5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_HAND, fontSize: 64, color: "#fff", lineHeight: 1 }}>✓</div>
            <div style={{ fontFamily: F_HAND, fontWeight: 700, fontSize: 80, color: "#fff", textShadow: SHADOW, lineHeight: 1 }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** White full-screen card (the reference cuts to white panels for the twist). */
const WhitePanel: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const b = spring({ frame: f - 14, fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ background: "#fff", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 520, fontFamily: F_BOLD, fontWeight: 800, fontSize: 120, color: "#111", transform: `scale(${a})`, letterSpacing: "-0.03em" }}>плот-твіст</div>
      <Img src={staticFile("tt/emoji/eyes.png")} style={{ position: "absolute", top: 720, width: 300, height: 300, transform: `scale(${b})` }} />
      <div style={{ position: "absolute", top: 1080, fontFamily: F_HAND, fontWeight: 700, fontSize: 96, color: "#E0245E", transform: `scale(${b}) rotate(-4deg)` }}>а тепер без тіндера</div>
    </AbsoluteFill>
  );
};

/** Ending comparison that stays on screen to the last frame. */
const Finale: React.FC<{ dur: number; t2: number }> = ({ t2 }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const b = spring({ frame: f - S(t2), fps: FPS, config: { damping: 12, stiffness: 200 } });
  const Row: React.FC<{ p: number; em: string; left: string; right: string; em2: string; bad?: boolean }> = ({ p, em, left, right, em2, bad }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 30, transform: `scale(${p})`, opacity: Math.min(1, p * 1.4) }}>
      <Img src={staticFile(`tt/emoji/${em}.png`)} style={{ width: 120, height: 120 }} />
      <div style={{ background: bad ? "#111" : "#fff", color: bad ? "#fff" : "#111", fontFamily: F_BOLD, fontWeight: 800, fontSize: 48, padding: "18px 26px", borderRadius: 22, boxShadow: "0 12px 30px rgba(0,0,0,0.35)", lineHeight: 1.05, textAlign: "center" }}>
        {left}
        <div style={{ fontFamily: F_HAND, fontSize: 60, color: bad ? "#FF5E5E" : "#1FA862" }}>{right}</div>
      </div>
      <Img src={staticFile(`tt/emoji/${em2}.png`)} style={{ width: 120, height: 120 }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1040 }}>
      <Row p={a} em="pause_button" left="пауза" right="закінчиться" em2="check_mark_button" />
      {f >= S(t2) ? <Row p={b} em="spiral_calendar" left="вдаваний пошук" right="роками" em2="skull" bad /> : null}
    </div>
  );
};

type Item = [number, number, React.ReactNode];
const T = (a: number, b: number, text: string, y?: number, size?: number): Item => [a, b, <Big text={text} dur={S(b - a)} y={y} size={size} />];
const E = (a: number, b: number, name: string, x: number, y: number, size?: number, rot?: number): Item => [a, b, <Emoji name={name} dur={S(b - a)} x={x} y={y} size={size} rot={rot} />];

const ITEMS: Item[] = [
  // HOOK
  T(0.0, 2.25, "20 побачень|~за 3 місяці після розлучення", 350, 104),
  E(0.15, 2.25, "red_heart", 190, 1350, 170, -14),
  E(0.35, 2.25, "broken_heart", 890, 1300, 190, 12),
  T(2.25, 3.45, "норм чи стрьом?", 360, 96),
  [2.25, 3.45, <Poll dur={S(1.2)} />],
  T(3.45, 7.15, "половина подумала:", 360, 80),
  [3.9, 7.15, <Clip src="dog.mp4" dur={S(3.25)} x={540} y={1300} w={560} h={420} from={0.5} rot={-3} label="так вона і в шлюбі гуляла" />],
  T(7.15, 10.35, "а друга половина:", 360, 80),
  E(7.5, 10.35, "face_exhaling", 540, 1320, 260, 0),
  T(10.35, 13.85, "хай насолоджується|~життям", 360, 92),
  [10.5, 13.85, <Clip src="mascots.mp4" dur={S(3.35)} x={540} y={1300} w={400} h={560} from={3.0} rot={3} />],
  // THIRD OPTION
  T(13.85, 15.65, "але є|третій варіант", 340, 96),
  E(14.2, 15.65, "shushing_face", 540, 1330, 260),
  T(15.65, 19.45, "ставить тіндер|~не щоб знайти", 360, 92),
  E(16.4, 19.45, "face_with_monocle", 830, 1330, 210, 8),
  T(19.45, 21.65, "а тому що|подруги", 360, 96),
  E(19.9, 21.65, "loudspeaker", 540, 1320, 250, -10),
  [21.65, 26.75, <Chat base={21.65} title="дівчата" y={1020} dur={S(5.1)} msgs={[[21.75, "l", "ну що, ти тепер вільна!"], [23.0, "l", "треба шукати стосунки"], [25.1, "l", "скільки можна бути самій?!"]]} />],
  // TINDER ONCE A MONTH
  T(26.75, 29.95, "раз на місяць|~3 профілі", 340, 100),
  [26.75, 29.95, <Swipe base={26.75} dur={S(3.2)} faces={["clown_face", "disguised_face", "melting_face"]} times={[28.75, 29.35, 29.75]} />],
  [29.95, 38.2, <Chat base={29.95} title="подруга" y={1020} dur={S(8.25)} msgs={[[30.0, "l", "ну що, є хтось?"], [31.8, "r", "та придивляюся, але там самі кринжатики"], [37.3, "l", "ну ясно"]]} />],
  E(35.4, 38.2, "face_with_rolling_eyes", 900, 960, 200, 10),
  // ILLUSION
  T(38.2, 40.6, "це не пошук", 360, 100),
  E(38.6, 40.6, "cross_mark", 540, 1330, 240),
  T(40.6, 42.35, "це ілюзія|пошуку", 350, 108),
  E(40.9, 42.35, "magnifying_glass_tilted_left", 540, 1330, 250, -8),
  T(42.35, 44.05, "формально|~в процесі", 360, 100),
  [42.35, 44.05, <Loading dur={S(1.7)} />],
  T(44.05, 49.55, "а фактично", 360, 92),
  [44.5, 49.55, <Clip src="cat.mp4" dur={S(5.05)} x={540} y={1330} w={470} h={548} rot={-2} />],
  E(45.8, 49.55, "wine_glass", 200, 1200, 190, -12),
  E(46.9, 49.55, "television", 880, 1220, 200, 10),
  E(48.0, 49.55, "zipper-mouth_face", 880, 1480, 170, 0),
  // TWIST
  [49.55, 51.05, <WhitePanel dur={S(1.5)} />],
  T(51.05, 53.35, "я кар'єрна|~консультантка", 360, 88),
  E(51.3, 53.35, "briefcase", 540, 1350, 230),
  T(53.35, 54.75, "пауза —|це нормально", 350, 100),
  E(53.5, 54.75, "pause_button", 540, 1330, 250),
  T(54.75, 58.0, "час зупинитись|~і подумати", 360, 92),
  E(55.2, 58.0, "thinking_face", 540, 1330, 250),
  T(58.0, 64.5, "що далі?", 360, 96),
  [58.0, 64.5, <Checklist base={58.0} dur={S(6.5)} items={[[58.5, "чого я хочу"], [61.2, "що я вмію"], [62.2, "чого не вмію"], [63.3, "що опанувати"]]} />],
  T(64.5, 68.3, "ненормально —|~вдавати пошук", 350, 100),
  E(64.8, 68.3, "see-no-evil_monkey", 540, 1330, 250),
  T(68.3, 74.25, "не гідна|~мого досвіду", 350, 96),
  [68.3, 74.25, <Vacancies base={68.3} dur={S(5.95)} items={[[70.2, "маркетолог", "нижче мого рівня"], [71.7, "проджект", "не мій вайб"], [73.2, "менеджерка", "ну таке"]]} />],
  // FINALE
  T(74.25, 80.5, "пауза|~чи|вдаваний пошук", 330, 96),
  [74.25, 80.5, <Finale dur={S(6.25)} t2={2.75} />],
  E(77.5, 80.5, "fire", 160, 1590, 150, -8),
  E(77.7, 80.5, "fire", 920, 1590, 150, 8),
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
