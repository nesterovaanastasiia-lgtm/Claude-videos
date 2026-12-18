import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { ACCENT, Card, FPS, GOLD, GREEN, INK, PAPER, RED, Reveal, SANS, SCRIPT, usePop, WOOD } from "../jb/ui";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const LOW = 1110; // top of the lower card zone, under the face and above the Reels UI

/* ---------- a title that gets a burgundy marker swipe ---------- */
export const Marker: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number }> = ({
  at,
  children,
  color = ACCENT,
  size = 42,
}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame - at, [0, 12], [0, 100], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const on = w > 55;
  return (
    <span
      style={{
        fontFamily: SCRIPT,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.42,
        letterSpacing: -0.6,
        color: on ? PAPER : INK,
        padding: "2px 12px",
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${w}% 100%`,
        borderRadius: 8,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </span>
  );
};

export const Badge: React.FC<{ text: string; at: number; color?: string; dark?: boolean }> = ({ text, at, color = GOLD, dark }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 190 } });
  const o = interpolate(frame - at, [0, 4], [0, 1], clamp);
  return (
    <span
      style={{
        display: "inline-block",
        padding: "8px 18px",
        margin: "0 10px 10px 0",
        borderRadius: 999,
        border: `1.5px solid ${color}`,
        background: dark ? color : "transparent",
        color: dark ? PAPER : color === GOLD ? WOOD : color,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 27,
        opacity: o,
        transform: `scale(${0.6 + s * 0.4})`,
      }}
    >
      {text}
    </span>
  );
};

/* ---------- the hero: a book with its cover, number, highlighted title ---------- */
export const BookCard: React.FC<{
  dur: number;
  n: number;
  img: string;
  title: string;
  author: string;
  titleAt: number;
  badges?: { text: string; at: number; color?: string; dark?: boolean }[];
}> = ({ dur, n, img, title, author, titleAt, badges = [] }) => {
  const { frame } = usePop(dur);
  const cs = spring({ frame: frame - 3, fps: FPS, config: { damping: 13, stiffness: 120, mass: 0.9 } });
  const float = Math.sin(frame / 22) * 5;
  const shine = interpolate(frame, [10, 34], [-60, 160], clamp);
  return (
    <Card dur={dur} top={LOW} width={960} pad={30}>
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <div
          style={{
            position: "relative",
            width: 240,
            height: 350,
            flexShrink: 0,
            transform: `translateY(${(1 - cs) * 120 + float}px) rotate(${(1 - cs) * -14}deg) scale(${0.7 + cs * 0.3})`,
          }}
        >
          <Img src={staticFile(`bk/${img}`)} style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, transparent ${shine - 20}%, rgba(255,250,235,0.55) ${shine}%, transparent ${shine + 20}%)`,
              mixBlendMode: "soft-light",
            }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <Reveal at={4}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: 64, color: GOLD, lineHeight: 1 }}>0{n}</span>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: WOOD, textTransform: "uppercase" }}>
                книга
              </span>
              <span style={{ flex: 1, height: 1.5, background: GOLD, opacity: 0.7 }} />
            </div>
          </Reveal>
          <Reveal at={8} style={{ marginTop: 14 }}>
            <Marker at={titleAt}>{title}</Marker>
          </Reveal>
          <Reveal at={12} style={{ marginTop: 14 }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: WOOD }}>{author}</div>
          </Reveal>
          <div style={{ marginTop: 16, minHeight: 48 }}>
            {badges.map((b) => (
              <Badge key={b.text} {...b} />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

/* ---------- three covers fanned like a hand of cards ---------- */
export const CoversFan: React.FC<{ dur: number; at: number[]; top?: number }> = ({ dur, at, top = LOW + 10 }) => {
  const { opacity, frame } = usePop(dur);
  const covers = ["bock.jpg", "kahneman.png", "voss.jpg"];
  return (
    <div style={{ position: "absolute", top, width: 1080, height: 440, opacity }}>
      {covers.map((c, i) => {
        const s = spring({ frame: frame - at[i], fps: FPS, config: { damping: 12, stiffness: 150 } });
        const rot = (i - 1) * 9;
        const x = 540 + (i - 1) * 250 - 135;
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: x,
              top: Math.abs(i - 1) * 26,
              width: 270,
              height: 400,
              padding: 14,
              background: "#FFFFFF",
              borderRadius: 20,
              border: `1.5px solid ${GOLD}`,
              boxShadow: "0 24px 50px rgba(20,28,22,0.38)",
              transform: `translateY(${(1 - s) * 260}px) rotate(${rot * s}deg) scale(${0.6 + s * 0.4})`,
              opacity: interpolate(frame - at[i], [0, 4], [0, 1], clamp),
              zIndex: i === 1 ? 2 : 1,
            }}
          >
            <Img src={staticFile(`bk/${c}`)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        );
      })}
    </div>
  );
};

/* ---------- generic list card: icon + text rows that light up on cue ---------- */
export const ListCard: React.FC<{
  dur: number;
  head?: string;
  items: { icon: string; text: string; at: number; color?: string; sub?: string }[];
  numbered?: boolean;
  arrows?: boolean;
}> = ({ dur, head, items, numbered, arrows }) => {
  const frame = useCurrentFrame();
  return (
    <Card dur={dur} top={LOW} width={920} pad={32}>
      {head ? (
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: WOOD, textTransform: "uppercase", marginBottom: 14 }}>
          {head}
        </div>
      ) : null}
      {items.map((it, i) => {
        const s = spring({ frame: frame - it.at, fps: FPS, config: { damping: 13, stiffness: 180 } });
        const o = interpolate(frame - it.at, [0, 5], [0, 1], clamp);
        const latest = items.filter((x) => x.at <= frame).length - 1 === i;
        const c = it.color ?? ACCENT;
        return (
          <React.Fragment key={it.text}>
            {arrows && i > 0 ? (
              <div style={{ marginLeft: 32, height: 26, width: 2, background: GOLD, opacity: o }} />
            ) : null}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "12px 18px",
                margin: arrows ? 0 : "6px 0",
                borderRadius: 18,
                background: latest ? "rgba(201,164,106,0.18)" : "transparent",
                opacity: o,
                transform: `translateX(${(1 - s) * 40}px)`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  flexShrink: 0,
                  borderRadius: 999,
                  background: numbered ? c : PAPER,
                  border: `1.5px solid ${numbered ? c : GOLD}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: numbered ? SCRIPT : undefined,
                  fontWeight: 700,
                  fontSize: numbered ? 30 : 34,
                  color: PAPER,
                }}
              >
                {numbered ? i + 1 : it.icon}
              </div>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 650, fontSize: 40, color: INK, lineHeight: 1.15 }}>{it.text}</div>
                {it.sub ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: WOOD, marginTop: 4 }}>{it.sub}</div> : null}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </Card>
  );
};

/* ---------- hiring committee that never met you ---------- */
const Person: React.FC<{ c: string }> = ({ c }) => (
  <svg width="86" height="86" viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="23" fill={c} />
    <circle cx="24" cy="19" r="8" fill={PAPER} />
    <path d="M10 40c2-8 8-12 14-12s12 4 14 12" fill={PAPER} />
  </svg>
);

export const CommitteeCard: React.FC<{ dur: number; blindAt: number }> = ({ dur, blindAt }) => {
  const frame = useCurrentFrame();
  const b = spring({ frame: frame - blindAt, fps: FPS, config: { damping: 10, stiffness: 180 } });
  const cols = [GREEN, WOOD, INK, ACCENT];
  return (
    <Card dur={dur} top={LOW} width={900} pad={34}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: WOOD, textTransform: "uppercase" }}>
        рішення про найм · Google
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 26, marginTop: 24 }}>
        {cols.map((c, i) => (
          <Reveal key={i} at={6 + i * 4} y={30}>
            <Person c={c} />
          </Reveal>
        ))}
      </div>
      <Reveal at={20} style={{ textAlign: "center", marginTop: 16 }}>
        <span style={{ fontFamily: SCRIPT, fontWeight: 600, fontSize: 40, color: INK }}>окрема комісія</span>
      </Reveal>
      <div style={{ textAlign: "center", marginTop: 18, opacity: interpolate(frame - blindAt, [0, 4], [0, 1], clamp) }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 26px",
            borderRadius: 999,
            background: RED,
            color: PAPER,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 34,
            transform: `scale(${0.6 + b * 0.4})`,
          }}
        >
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            <path d="M3 3l18 18" />
          </svg>
          вас навіть не бачила
        </span>
      </div>
    </Card>
  );
};

/* ---------- the note that actually decides ---------- */
export const NoteCard: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const frame = useCurrentFrame();
  const rows = ["факт", "цифра", "результат"];
  const examples = ["що саме ви зробили", "скільки, на скільки, за який час", "що змінилось завдяки вам"];
  return (
    <Card dur={dur} top={LOW} width={900} pad={34}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: WOOD, textTransform: "uppercase" }}>
          📝 нотатка про кандидата
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: GOLD }}>для комісії</div>
      </div>
      <div style={{ height: 1.5, background: GOLD, opacity: 0.6, margin: "16px 0 8px" }} />
      {rows.map((r, i) => {
        const s = spring({ frame: frame - at[i], fps: FPS, config: { damping: 13, stiffness: 180 } });
        const w = interpolate(frame - at[i], [3, 16], [0, 100], clamp);
        return (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 0", opacity: interpolate(frame - at[i], [0, 4], [0.25, 1], clamp) }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: frame >= at[i] ? GREEN : "transparent",
                border: `1.5px solid ${frame >= at[i] ? GREEN : GOLD}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${frame >= at[i] ? 0.7 + s * 0.3 : 1})`,
              }}
            >
              {frame >= at[i] ? (
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              ) : null}
            </div>
            <div style={{ width: 250, fontFamily: SCRIPT, fontWeight: 600, fontSize: 36, color: ACCENT }}>{r}</div>
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 30, color: INK, clipPath: `inset(0 ${100 - w}% 0 0)` }}>
              {examples[i]}
            </div>
          </div>
        );
      })}
    </Card>
  );
};

/* ---------- salary talk as a chat ---------- */
const Bubble: React.FC<{ at: number; side: "l" | "r"; children: React.ReactNode; color: string; text: string }> = ({ at, side, children, color, text }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 170 } });
  return (
    <div style={{ display: "flex", justifyContent: side === "l" ? "flex-start" : "flex-end", margin: "10px 0" }}>
      <div
        style={{
          maxWidth: 680,
          padding: "18px 26px",
          borderRadius: 26,
          borderBottomLeftRadius: side === "l" ? 6 : 26,
          borderBottomRightRadius: side === "r" ? 6 : 26,
          background: color,
          color: text,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 34,
          lineHeight: 1.25,
          opacity: interpolate(frame - at, [0, 4], [0, 1], clamp),
          transform: `scale(${0.6 + s * 0.4})`,
          transformOrigin: side === "l" ? "0% 100%" : "100% 100%",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const ChatCard: React.FC<{ dur: number; a: number; no: number; b: number }> = ({ dur, a, no, b }) => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame - no, [6, 16], [0, 100], clamp);
  return (
    <Card dur={dur} top={LOW - 20} width={940} pad={28}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: WOOD, textTransform: "uppercase", marginBottom: 6 }}>
        💬 розмова про зарплату
      </div>
      <Bubble at={a} side="l" color="#E3D8C3" text={INK}>
        Це вище за наш бюджет
      </Bubble>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 12,
          margin: "8px 0",
          opacity: interpolate(frame - no, [0, 4], [0, 1], clamp) * interpolate(frame - b, [0, 8], [1, 0.45], clamp),
        }}
      >
        <span style={{ fontSize: 30, color: RED, fontWeight: 800, fontFamily: SANS }}>✕</span>
        <span style={{ position: "relative", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: RED }}>
          «Але я варта більшого!»
          <span style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike}%`, background: RED }} />
        </span>
      </div>
      <Bubble at={b} side="r" color={GREEN} text={PAPER}>
        А що має статися, щоб ми могли наблизитися до цієї суми?
      </Bubble>
    </Card>
  );
};

/* ---------- end screens ---------- */
export const SaveCta: React.FC<{ dur: number }> = ({ dur }) => {
  const { s, opacity, frame } = usePop(dur, 0, 4);
  const bob = Math.sin(frame / 5) * 5;
  return (
    <div style={{ position: "absolute", top: LOW + 40, width: 1080, display: "flex", justifyContent: "center", opacity }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "24px 46px",
          borderRadius: 999,
          background: PAPER,
          border: `2px solid ${GOLD}`,
          color: INK,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 50,
          boxShadow: "0 18px 44px rgba(20,28,22,0.35)",
          transform: `scale(${0.6 + s * 0.4}) translateY(${bob}px)`,
        }}
      >
        <svg width="50" height="50" viewBox="0 0 24 24" fill={ACCENT}>
          <path d="M6 2h12a1 1 0 0 1 1 1v19l-7-5-7 5V3a1 1 0 0 1 1-1z" />
        </svg>
        Збережи, щоб не загубити
      </div>
    </div>
  );
};

export const FollowCta: React.FC<{ dur: number; tagAt: number }> = ({ dur, tagAt }) => {
  const { s, opacity, frame } = usePop(dur, 0, 4);
  const bob = Math.sin(frame / 6) * 6;
  return (
    <div style={{ position: "absolute", top: LOW + 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "26px 54px",
          borderRadius: 999,
          background: GREEN,
          border: `2px solid ${GOLD}`,
          color: PAPER,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 56,
          boxShadow: "0 18px 44px rgba(20,28,22,0.4)",
          transform: `scale(${0.6 + s * 0.4}) translateY(${bob}px)`,
        }}
      >
        <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round">
          <circle cx="9" cy="8" r="4" />
          <path d="M2 21c0-4 3-6 7-6s7 2 7 6" />
          <path d="M19 8v6M16 11h6" />
        </svg>
        Підписатися
      </div>
      <Reveal at={tagAt}>
        <div
          style={{
            marginTop: 22,
            padding: "12px 28px",
            borderRadius: 14,
            background: PAPER,
            border: `1.5px solid ${GOLD}`,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 32,
            color: ACCENT,
          }}
        >
          співбесіди · гроші · переговори
        </div>
      </Reveal>
    </div>
  );
};

export const Stamp: React.FC<{ dur: number; text: string; at: number }> = ({ dur, text, at }) => {
  const { opacity, frame } = usePop(dur);
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 9, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top: LOW + 60, width: 1080, display: "flex", justifyContent: "center", opacity }}>
      <div
        style={{
          padding: "18px 46px",
          border: `5px solid ${RED}`,
          borderRadius: 18,
          background: "rgba(242,235,221,0.92)",
          fontFamily: SCRIPT,
          fontWeight: 800,
          fontSize: 76,
          letterSpacing: 4,
          color: RED,
          textTransform: "uppercase",
          opacity: interpolate(frame - at, [0, 2], [0, 1], clamp),
          transform: `scale(${2.2 - s * 1.2}) rotate(-6deg)`,
          boxShadow: "0 18px 40px rgba(40,10,10,0.3)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
