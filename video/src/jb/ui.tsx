import React from "react";
import { loadFont } from "@remotion/fonts";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const FPS = 30;
export const S = (sec: number) => Math.round(sec * FPS);

export const SANS = "JbManrope";
export const SCRIPT = "JbUnbounded";

for (const [family, file] of [
  [SANS, "manrope-cyrillic-wght-normal.woff2"],
  [SANS, "manrope-latin-wght-normal.woff2"],
  [SCRIPT, "unbounded-cyrillic-wght-normal.woff2"],
  [SCRIPT, "unbounded-latin-wght-normal.woff2"],
] as const) {
  loadFont({ family, url: staticFile(`jb-fonts/${file}`), weight: "100 900" });
}

export const INK = "#1E2321"; // deep green-black
export const MUTED = "#5A4636"; // wood
export const WOOD = "#4A3426";
export const ACCENT = "#6E1F26"; // burgundy
export const RED = "#7A1F27";
export const GREEN = "#2F4A36";
export const GOLD = "#4A3426";
export const PAPER = "#F7F7F5"; // ivory

/** Pop in with a soft spring, fade out over the last frames of the sequence. */
export const usePop = (dur: number, delay = 0, out = 8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });
  const fadeOut = interpolate(frame, [dur - out, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeIn = interpolate(frame - delay, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { s, opacity: Math.min(fadeIn, fadeOut), frame };
};

export const shadowText =
  "0 0 10px rgba(255,255,255,0.95), 0 0 28px rgba(255,255,255,0.8)";
export const scriptShadow = "0 0 12px rgba(255,255,255,0.95), 0 0 30px rgba(255,255,255,0.8)";

/** Thin sans headline with an optional handwritten accent, set on the light wall above her head. */
export const TopTitle: React.FC<{
  dur: number;
  lines: string[];
  script?: string;
  scriptAt?: number;
  scriptColor?: string;
  top?: number;
  size?: number;
  scriptSize?: number;
}> = ({ dur, lines, script, scriptAt = 8, scriptColor = ACCENT, top = 150, size = 58, scriptSize = 120 }) => {
  const { s, opacity, frame } = usePop(dur);
  const sc = spring({ frame: frame - scriptAt, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const sw = interpolate(frame - scriptAt, [0, 10], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 0, width: 1080, textAlign: "center", opacity }}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: size,
            lineHeight: 1.18,
            color: INK,
            letterSpacing: -0.8,
            textShadow: shadowText,
            transform: `translateY(${(1 - s) * 24}px)`,
            opacity: interpolate(frame, [i * 4, i * 4 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {l}
        </div>
      ))}
      {script ? (
        <div
          style={{
            fontFamily: SCRIPT,
            fontWeight: 700,
            fontSize: Math.round(scriptSize * 0.52),
            lineHeight: 1.1,
            marginTop: 14,
            letterSpacing: -1,
            color: scriptColor,
            textShadow: scriptShadow,
            transform: `scale(${0.85 + sc * 0.15})`,
            clipPath: `inset(0 ${100 - sw}% 0 0)`,
          }}
        >
          {script}
          <div style={{ margin: "14px auto 0", height: 3, width: `${sw * 1.6}px`, maxWidth: 160, background: GOLD, borderRadius: 2 }} />
        </div>
      ) : null}
    </div>
  );
};

/** White paper card that springs in. */
export const Card: React.FC<{
  dur: number;
  left?: number;
  top: number;
  width: number;
  tilt?: number;
  children: React.ReactNode;
  pad?: number;
}> = ({ dur, left, top, width, tilt = 0, children, pad = 34 }) => {
  const { s, opacity } = usePop(dur);
  return (
    <div
      style={{
        position: "absolute",
        left: left ?? (1080 - width) / 2,
        top,
        width,
        padding: pad,
        background: PAPER,
        borderRadius: 26,
        border: `1.5px solid ${GOLD}`,
        boxShadow: "0 24px 60px rgba(20,28,22,0.32), 0 4px 14px rgba(20,28,22,0.18)",
        transform: `translateY(${(1 - s) * 60}px) scale(${0.9 + s * 0.1}) rotate(${tilt * 0.3}deg)`,
        opacity,
        fontFamily: SANS,
        color: INK,
      }}
    >
      {children}
    </div>
  );
};

/** Appears at `at` frames into the parent sequence. */
export const Reveal: React.FC<{ at: number; children: React.ReactNode; y?: number; style?: React.CSSProperties }> = ({
  at,
  children,
  y = 16,
  style,
}) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const o = interpolate(frame - at, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ opacity: o, transform: `translateY(${(1 - s) * y}px)`, ...style }}>{children}</div>;
};

export const Pill: React.FC<{ emoji: string; text: string; at: number; tilt?: number }> = ({ emoji, text, at, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 11, stiffness: 180 } });
  const o = interpolate(frame - at, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 18,
        padding: "18px 34px 18px 24px",
        margin: "10px 0",
        background: PAPER,
        borderRadius: 999,
        boxShadow: "0 14px 34px rgba(40,30,20,0.22)",
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 44,
        color: INK,
        border: `1.5px solid ${GOLD}`,
        opacity: o,
        transform: `scale(${0.6 + s * 0.4}) rotate(${tilt}deg)`,
      }}
    >
      <span style={{ fontSize: 52 }}>{emoji}</span>
      {text}
    </div>
  );
};

export const Sticker: React.FC<{ text: string; at: number; color?: string; tilt?: number; size?: number }> = ({
  text,
  at,
  color = RED,
  tilt = -6,
  size = 44,
}) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - at, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const o = interpolate(frame - at, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "inline-block",
        padding: "14px 30px",
        background: color,
        borderRadius: 14,
        fontFamily: SCRIPT,
        fontWeight: 600,
        fontSize: Math.round(size * 0.78),
        letterSpacing: 0.5,
        textTransform: "uppercase",
        color: PAPER,
        boxShadow: "0 12px 28px rgba(40,20,10,0.3)",
        opacity: o,
        transform: `scale(${0.3 + s * 0.7}) rotate(${tilt * 0.4}deg)`,
      }}
    >
      {text}
    </div>
  );
};
