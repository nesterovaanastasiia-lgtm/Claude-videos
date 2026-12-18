import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { ACCENT, Card, FPS, GOLD, GREEN, INK, PAPER, RED, Reveal, SANS, SCRIPT, usePop, WOOD } from "../jb/ui";
import { Badge, LOW } from "../bk/Books";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const Head: React.FC<{ children: React.ReactNode; right?: React.ReactNode }> = ({ children, right }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: WOOD, textTransform: "uppercase" }}>{children}</div>
    {right}
  </div>
);

/* ---------- a crop of the Work.ua screenshot with marker highlights ---------- */
type Rect = { x: number; y: number; w: number; h: number };
export const ShotCard: React.FC<{ dur: number; img: string; crop: Rect; marks?: (Rect & { at: number; color?: string })[]; label?: string }> = ({
  dur,
  img,
  crop,
  marks = [],
  label = "Work.ua · реальна історія",
}) => {
  const { frame } = usePop(dur);
  const W = 900;
  const k = W / crop.w;
  const zoom = interpolate(frame, [0, dur], [1, 1.035]);
  return (
    <Card dur={dur} top={LOW - 10} width={W + 40} pad={20}>
      <Head
        right={
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#0A84E0", letterSpacing: 0.5 }}>
            WORK<span style={{ fontWeight: 600 }}>.ua</span>
          </span>
        }
      >
        {label}
      </Head>
      <div style={{ position: "relative", width: W, height: crop.h * k, overflow: "hidden", borderRadius: 14, border: "1px solid rgba(0,0,0,0.08)" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
          <Img
            src={staticFile(`gi/${img}`)}
            style={{ position: "absolute", left: -crop.x * k, top: -crop.y * k, width: 1440 * k, height: 813 * k, maxWidth: "none" }}
          />
          {marks.map((m, i) => {
            const w = interpolate(frame - m.at, [0, 14], [0, 100], clamp);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: (m.x - crop.x) * k - 4,
                  top: (m.y - crop.y) * k - 2,
                  width: (m.w * k + 8) * (w / 100),
                  height: m.h * k + 4,
                  background: m.color ?? "rgba(201,164,106,0.55)",
                  mixBlendMode: "multiply",
                  borderRadius: 4,
                }}
              />
            );
          })}
        </div>
      </div>
    </Card>
  );
};

/* ---------- Saturday 10:00 ---------- */
export const CalendarCard: React.FC<{ dur: number; dayAt: number; timeAt: number; oddAt: number }> = ({ dur, dayAt, timeAt, oddAt }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - dayAt, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const t = spring({ frame: frame - timeAt, fps: FPS, config: { damping: 11, stiffness: 200 } });
  return (
    <Card dur={dur} top={LOW} width={900} pad={34}>
      <div style={{ display: "flex", gap: 34, alignItems: "center" }}>
        <div
          style={{
            width: 250,
            borderRadius: 24,
            overflow: "hidden",
            border: `1.5px solid ${GOLD}`,
            background: "#FFFDF8",
            boxShadow: "0 12px 30px rgba(20,28,22,0.18)",
            transform: `scale(${0.6 + s * 0.4}) rotate(${(1 - s) * -8}deg)`,
            opacity: interpolate(frame - dayAt, [0, 4], [0, 1], clamp),
          }}
        >
          <div style={{ background: ACCENT, color: PAPER, textAlign: "center", padding: "12px 0", fontFamily: SCRIPT, fontWeight: 600, fontSize: 30, letterSpacing: 2 }}>
            СУБОТА
          </div>
          <div style={{ textAlign: "center", padding: "14px 0 18px", fontFamily: SCRIPT, fontWeight: 700, fontSize: 66, color: INK, transform: `scale(${0.4 + t * 0.6})`, opacity: interpolate(frame - timeAt, [0, 3], [0, 1], clamp) }}>
            10:00
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <Reveal at={4}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: WOOD, textTransform: "uppercase" }}>запрошення</div>
          </Reveal>
          <Reveal at={8} style={{ marginTop: 10 }}>
            <div style={{ fontFamily: SANS, fontWeight: 650, fontSize: 42, color: INK, lineHeight: 1.18 }}>співбесіда з роботодавцем</div>
          </Reveal>
          <div style={{ marginTop: 18 }}>
            <Badge text="🤨 трохи дивно" at={oddAt} color={ACCENT} />
          </div>
        </div>
      </div>
    </Card>
  );
};

/* ---------- messenger thread ---------- */
type Msg = { side: "me" | "them"; text: string; at: number; time: string };
export const MsgCard: React.FC<{ dur: number; who: string; msgs: Msg[]; flag?: { text: string; at: number } }> = ({ dur, who, msgs, flag }) => {
  const frame = useCurrentFrame();
  return (
    <Card dur={dur} top={LOW - 20} width={920} pad={26}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 14, borderBottom: `1.5px solid rgba(201,164,106,0.5)` }}>
        <div style={{ width: 56, height: 56, borderRadius: 999, background: WOOD, color: PAPER, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SCRIPT, fontWeight: 700, fontSize: 26 }}>
          Р
        </div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: INK }}>{who}</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, color: WOOD }}>була в мережі давно</div>
        </div>
      </div>
      {msgs.map((m, i) => {
        const s = spring({ frame: frame - m.at, fps: FPS, config: { damping: 12, stiffness: 180 } });
        const me = m.side === "me";
        return (
          <div key={i} style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginTop: 14 }}>
            <div
              style={{
                maxWidth: 640,
                padding: "14px 22px",
                borderRadius: 24,
                borderBottomRightRadius: me ? 6 : 24,
                borderBottomLeftRadius: me ? 24 : 6,
                background: me ? GREEN : "#E3D8C3",
                color: me ? PAPER : INK,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 32,
                lineHeight: 1.25,
                opacity: interpolate(frame - m.at, [0, 4], [0, 1], clamp),
                transform: `scale(${0.6 + s * 0.4})`,
                transformOrigin: me ? "100% 100%" : "0% 100%",
              }}
            >
              {m.text}
              <span style={{ marginLeft: 14, fontSize: 20, fontWeight: 500, opacity: 0.7 }}>{m.time}</span>
            </div>
          </div>
        );
      })}
      {flag ? (
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Badge text={flag.text} at={flag.at} color={RED} dark />
        </div>
      ) : null}
    </Card>
  );
};

/* ---------- the call with 21 people ---------- */
export const CallGrid: React.FC<{ dur: number; countAt: number; ownerAt: number; staffAt: number; candAt: number }> = ({ dur, countAt, ownerAt, staffAt, candAt }) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame - countAt, [0, 18], [1, 21], clamp));
  const role = (i: number) => (i === 0 ? "owner" : i < 3 ? "staff" : "cand");
  const col = (i: number) => {
    const r = role(i);
    if (r === "owner" && frame >= ownerAt) return ACCENT;
    if (r === "staff" && frame >= staffAt) return GREEN;
    if (r === "cand" && frame >= candAt) return WOOD;
    return "#3A3F3B";
  };
  return (
    <Card dur={dur} top={LOW - 10} width={940} pad={26}>
      <Head
        right={
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: RED, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 99, background: RED, opacity: frame % 30 < 18 ? 1 : 0.3 }} /> REC
          </span>
        }
      >
        📹 зідзвон · учасників: <span style={{ color: ACCENT, fontFamily: SCRIPT, fontSize: 30 }}>{n}</span>
      </Head>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
        {Array.from({ length: 21 }).map((_, i) => {
          const at = countAt + Math.floor(i * 0.85);
          const s = spring({ frame: frame - at, fps: FPS, config: { damping: 13, stiffness: 200 } });
          return (
            <div
              key={i}
              style={{
                height: 84,
                borderRadius: 12,
                background: col(i),
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                overflow: "hidden",
                opacity: interpolate(frame - at, [0, 3], [0, 1], clamp),
                transform: `scale(${0.5 + s * 0.5})`,
                outline: i === 10 ? `3px solid ${GOLD}` : undefined,
                outlineOffset: -3,
              }}
            >
              <svg width="58" height="66" viewBox="0 0 48 54">
                <circle cx="24" cy="20" r="10" fill="rgba(242,235,221,0.85)" />
                <path d="M4 54c2-12 10-18 20-18s18 6 20 18" fill="rgba(242,235,221,0.85)" />
              </svg>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 0, marginTop: 18, flexWrap: "wrap" }}>
        <Badge text="1 власниця" at={ownerAt} color={ACCENT} dark />
        <Badge text="2 співробітники" at={staffAt} color={GREEN} dark />
        <Badge text="18 кандидатів" at={candAt} color={WOOD} dark />
      </div>
    </Card>
  );
};

/* ---------- 18 × 3 min ≈ 1 hour ---------- */
export const CalcCard: React.FC<{ dur: number; resAt: number }> = ({ dur, resAt }) => {
  const frame = useCurrentFrame();
  const r = spring({ frame: frame - resAt, fps: FPS, config: { damping: 10, stiffness: 180 } });
  const big = { fontFamily: SCRIPT, fontWeight: 700, fontSize: 70, color: INK } as const;
  return (
    <Card dur={dur} top={LOW} width={900} pad={34}>
      <Head>⏱ лише на знайомство</Head>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <Reveal at={2}>
          <div style={{ textAlign: "center" }}>
            <div style={big}>18</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: WOOD }}>кандидатів</div>
          </div>
        </Reveal>
        <Reveal at={6}>
          <div style={{ ...big, color: GOLD }}>×</div>
        </Reveal>
        <Reveal at={9}>
          <div style={{ textAlign: "center" }}>
            <div style={big}>3</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: WOOD }}>хвилини</div>
          </div>
        </Reveal>
        <div style={{ ...big, color: GOLD, opacity: interpolate(frame - resAt, [0, 4], [0, 1], clamp) }}>≈</div>
        <div
          style={{
            padding: "10px 26px",
            borderRadius: 18,
            background: ACCENT,
            color: PAPER,
            fontFamily: SCRIPT,
            fontWeight: 700,
            fontSize: 52,
            opacity: interpolate(frame - resAt, [0, 4], [0, 1], clamp),
            transform: `scale(${0.4 + r * 0.6})`,
          }}
        >
          1 година
        </div>
      </div>
    </Card>
  );
};

/* ---------- what to say, as speech bubbles ---------- */
export const SayCard: React.FC<{ dur: number; aAt: number; bAt: number; tipAt: number }> = ({ dur, aAt, bAt, tipAt }) => {
  const frame = useCurrentFrame();
  const bubble = (at: number, text: string) => {
    const s = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 170 } });
    return (
      <div
        style={{
          marginTop: 14,
          padding: "18px 26px",
          borderRadius: 26,
          borderBottomLeftRadius: 6,
          background: GREEN,
          color: PAPER,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 34,
          lineHeight: 1.28,
          opacity: interpolate(frame - at, [0, 4], [0, 1], clamp),
          transform: `scale(${0.6 + s * 0.4})`,
          transformOrigin: "0% 100%",
        }}
      >
        {text}
      </div>
    );
  };
  return (
    <Card dur={dur} top={LOW - 20} width={920} pad={28}>
      <Head right={<Badge text="🎙 вголос краще, ніж у чат" at={tipAt} color={ACCENT} />}>💬 скажіть спокійно</Head>
      {bubble(aAt, "Мене не попередили, що формат буде груповим.")}
      {bubble(bAt, "Підкажіть, будь ласка, скільки це триватиме і що буде далі?")}
    </Card>
  );
};

/* ---------- part 2 teaser and comment CTA ---------- */
export const NextCard: React.FC<{ dur: number; aAt: number; bAt: number }> = ({ dur, aAt, bAt }) => {
  const { frame } = usePop(dur);
  const pulse = 1 + Math.sin(frame / 5) * 0.03;
  return (
    <Card dur={dur} top={LOW} width={880} pad={34}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ padding: "8px 20px", borderRadius: 999, background: GREEN, color: PAPER, fontFamily: SCRIPT, fontWeight: 600, fontSize: 26, border: `1.5px solid ${GOLD}`, transform: `scale(${pulse})` }}>
          частина 2
        </span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: WOOD }}>вже завтра</span>
      </div>
      <Reveal at={aAt} style={{ marginTop: 22 }}>
        <div style={{ fontFamily: SANS, fontWeight: 650, fontSize: 40, color: INK }}>✦ як правильно відреагувати</div>
      </Reveal>
      <Reveal at={bAt} style={{ marginTop: 12 }}>
        <div style={{ fontFamily: SANS, fontWeight: 650, fontSize: 40, color: INK }}>✦ чим закінчилась історія</div>
      </Reveal>
    </Card>
  );
};

export const CommentCta: React.FC<{ dur: number }> = ({ dur }) => {
  const { s, opacity, frame } = usePop(dur, 0, 4);
  const bob = Math.sin(frame / 6) * 6;
  return (
    <div style={{ position: "absolute", top: LOW + 40, width: 1080, display: "flex", justifyContent: "center", opacity }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "26px 50px",
          borderRadius: 999,
          background: GREEN,
          border: `2px solid ${GOLD}`,
          color: PAPER,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 50,
          boxShadow: "0 18px 44px rgba(20,28,22,0.4)",
          transform: `scale(${0.6 + s * 0.4}) translateY(${bob}px)`,
        }}
      >
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" />
        </svg>
        Ваша думка — в коментарях
      </div>
    </div>
  );
};

/* ---------- a single big pull-quote from the article ---------- */
export const QuoteCard: React.FC<{ dur: number; hlAt: number }> = ({ dur, hlAt }) => {
  const frame = useCurrentFrame();
  const words = ["Я", "пішла", "зі", "співбесіди", "через"];
  const w = interpolate(frame - hlAt, [0, 12], [0, 100], clamp);
  return (
    <Card dur={dur} top={LOW} width={920} pad={40}>
      <Head
        right={
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#0A84E0", letterSpacing: 0.5 }}>
            WORK<span style={{ fontWeight: 600 }}>.ua</span>
          </span>
        }
      >
        реальна історія
      </Head>
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: SCRIPT, fontWeight: 600, fontSize: 56, lineHeight: 1.3, color: INK, letterSpacing: -1 }}>
          <span style={{ color: GOLD, fontWeight: 800, marginRight: 4 }}>«</span>
          {words.map((t, i) => (
            <span key={t} style={{ opacity: interpolate(frame - 6 - i * 3, [0, 5], [0, 1], clamp), marginRight: 16, display: "inline-block" }}>
              {t}
            </span>
          ))}
          <span
            style={{
              display: "inline-block",
              padding: "0 12px",
              borderRadius: 8,
              color: w > 55 ? PAPER : INK,
              backgroundImage: `linear-gradient(${ACCENT}, ${ACCENT})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${w}% 100%`,
              opacity: interpolate(frame - 21, [0, 5], [0, 1], clamp),
            }}
          >
            5 хвилин»
          </span>
        </div>
      </div>
    </Card>
  );
};
