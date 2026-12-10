import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Scrim, useReveal } from "../gc/ui";
import { CREAM, SANS, SERIF } from "../gc/theme";
import { MEME } from "../bl/theme";

/** Brighter register, validated for separation: ΔE 29.9 normal, 22.2 deutan. */
export const PINK = "#E8467C";
export const SUN = "#F2C14E";
const BAR = "rgba(10,10,12,0.9)";

/** A little overshoot, so stickers land rather than fade. */
const usePop = (delay: number, life?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({
    frame: frame - delay,
    fps,
    config: { damping: 11, mass: 0.5, stiffness: 160 },
    durationInFrames: 16,
  });
  const out =
    life === undefined
      ? 1
      : interpolate(frame, [life - 6, life], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return { t, out };
};

export const Sticker: React.FC<{
  emoji: string;
  label?: string;
  x: number;
  y: number;
  size?: number;
  tilt?: number;
  delay?: number;
  life: number;
}> = ({ emoji, label, x, y, size = 86, tilt = 0, delay = 0, life }) => {
  const { t, out } = usePop(delay, life);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: out * Math.min(1, t * 1.6),
        scale: String(t),
        rotate: `${tilt}deg`,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div style={{ fontSize: size, lineHeight: 1 }}>{emoji}</div>
      {label ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 30,
            color: "#0E0E10",
            background: SUN,
            padding: "8px 16px",
            borderRadius: 30,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

/** News cutting or a photo of her, dropped on the frame. */
export const ShotCard: React.FC<{
  file: string;
  x: number;
  y: number;
  w: number;
  h?: number;
  tilt?: number;
  credit?: string;
  life: number;
  delay?: number;
}> = ({ file, x, y, w, h, tilt = 0, credit, life, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { o, dy } = useReveal(delay, life - delay);
  const scale = interpolate(frame - delay, [0, Math.max(1, life - delay)], [1, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity: o,
        rotate: `${tilt}deg`,
        translate: `0px ${dy}px`,
      }}
    >
      <div
        style={{
          width: w,
          height: h,
          overflow: "hidden",
          borderRadius: 12,
          background: "#15161A",
          boxShadow: "0 26px 70px rgba(10,10,12,0.5)",
          border: "6px solid #FFFFFF",
          boxSizing: "border-box",
        }}
      >
        <Img
          src={staticFile(`pn/${file}`)}
          style={{
            width: "100%",
            height: h ? "100%" : undefined,
            objectFit: h ? "cover" : undefined,
            display: "block",
            scale: String(scale),
          }}
        />
      </div>
      {credit ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 300,
            fontSize: 19,
            color: CREAM,
            opacity: 0.75,
            marginTop: 8,
          }}
        >
          {credit}
        </div>
      ) : null}
    </div>
  );
};

/** The loud line. */
export const BigText: React.FC<{
  lines: string[];
  top: number;
  size?: number;
  accent?: boolean;
  life: number;
}> = ({ lines, top, size = 74, accent, life }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top,
        width: 960,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      {lines.map((l, i) => (
        <div
          key={l}
          style={{
            display: "table",
            background: accent && i === lines.length - 1 ? PINK : BAR,
            color: "#FFFFFF",
            fontFamily: MEME,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.16,
            padding: "6px 20px",
            marginBottom: 7,
            textTransform: "uppercase",
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

/** Supporting lines, quieter. */
export const Soft: React.FC<{
  lines: string[];
  top: number;
  size?: number;
  kicker?: string;
  serif?: boolean;
  life: number;
}> = ({ lines, top, size = 44, kicker, serif, life }) => {
  const { o, dy } = useReveal(0, life);
  const h = lines.length * size * 1.3 + (kicker ? 48 : 0);
  return (
    <div
      style={{ position: "absolute", left: 80, top, width: 920, opacity: o, translate: `0px ${dy}px` }}
    >
      <Scrim w={920} h={h} cx={40} strong />
      <div style={{ position: "relative" }}>
        {kicker ? (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: 3,
              color: SUN,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            {kicker}
          </div>
        ) : null}
        {lines.map((l) => (
          <div
            key={l}
            style={{
              fontFamily: serif ? SERIF : SANS,
              fontWeight: serif ? 500 : 400,
              fontSize: size,
              lineHeight: 1.3,
              color: CREAM,
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

/** The four stages, with the second one picked out. */
const STAGES = [
  "не бачиш проблеми",
  "бачиш, але нічого не робиш",
  "готуєшся до змін",
  "дієш",
];

export const StageModel: React.FC<{ life: number; step: number; highlight: number }> = ({
  life,
  step,
  highlight,
}) => {
  const frame = useCurrentFrame();
  const { o } = useReveal(0, life);
  const lit = interpolate(frame, [highlight, highlight + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", left: 80, top: 1140, width: 920, opacity: o }}>
      <Scrim w={920} h={430} cx={40} strong />
      <div style={{ position: "relative" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 25,
            letterSpacing: 3,
            color: SUN,
            textTransform: "uppercase",
          }}
        >
          модель стадій змін
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 300,
            fontSize: 22,
            color: CREAM,
            opacity: 0.7,
            marginTop: 4,
            marginBottom: 18,
          }}
        >
          Прохаска й Ді Клементе, 1980-ті
        </div>
        {STAGES.map((s, i) => (
          <Stage key={s} n={i + 1} text={s} delay={i * step} lit={i === 1 ? lit : 0} />
        ))}
      </div>
    </div>
  );
};

const Stage: React.FC<{ n: number; text: string; delay: number; lit: number }> = ({
  n,
  text,
  delay,
  lit,
}) => {
  const { o, dy } = useReveal(delay);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        marginBottom: 12,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          background: lit > 0 ? PINK : "rgba(249,246,240,0.16)",
          color: "#FFFFFF",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 26,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {n}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: lit > 0 ? 700 : 400,
          fontSize: 42,
          color: lit > 0 ? "#FFFFFF" : CREAM,
          opacity: lit > 0 ? 1 : 0.86,
        }}
      >
        {text}
      </div>
      {lit > 0.4 ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 24,
            color: "#0E0E10",
            background: SUN,
            padding: "6px 14px",
            borderRadius: 20,
            opacity: lit,
            whiteSpace: "nowrap",
          }}
        >
          роками
        </div>
      ) : null}
    </div>
  );
};

/** Relief, or loss. */
export const QuestionCard: React.FC<{ life: number }> = ({ life }) => {
  const { o } = useReveal(0, life);
  const a = usePop(10, life);
  const b = usePop(22, life);
  return (
    <div style={{ position: "absolute", left: 70, top: 1180, width: 940, opacity: o }}>
      <Scrim w={940} h={330} cx={44} strong />
      <div style={{ position: "relative" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            color: SUN,
            textTransform: "uppercase",
            marginBottom: 20,
          }}
        >
          перше, що ти відчуєш
        </div>
        <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
          <Chip text="полегшення" bg={PINK} t={a.t} />
          <div style={{ fontFamily: SERIF, fontSize: 44, color: CREAM, opacity: 0.8 }}>чи</div>
          <Chip text="втрата" bg="rgba(249,246,240,0.16)" t={b.t} />
        </div>
      </div>
    </div>
  );
};

const Chip: React.FC<{ text: string; bg: string; t: number }> = ({ text, bg, t }) => (
  <div
    style={{
      background: bg,
      color: "#FFFFFF",
      fontFamily: MEME,
      fontWeight: 700,
      fontSize: 54,
      textTransform: "uppercase",
      padding: "14px 28px",
      borderRadius: 14,
      scale: String(t),
      opacity: Math.min(1, t * 1.6),
    }}
  >
    {text}
  </div>
);
