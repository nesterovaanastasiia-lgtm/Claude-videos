import React from "react";
import { loadFont } from "@remotion/fonts";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const FPS = 30;
export const S = (sec: number) => Math.round(sec * FPS);

export const SANS = "JbInter";
export const SCRIPT = "JbCaveat";

for (const [family, file] of [
  [SANS, "inter-cyrillic-wght-normal.woff2"],
  [SANS, "inter-latin-wght-normal.woff2"],
  [SCRIPT, "caveat-cyrillic-wght-normal.woff2"],
  [SCRIPT, "caveat-latin-wght-normal.woff2"],
] as const) {
  loadFont({ family, url: staticFile(`jb-fonts/${file}`), weight: "100 900" });
}

export const INK = "#2A2420";
export const MUTED = "#7A6E64";
export const ACCENT = "#C98A12";
export const RED = "#D2463A";
export const GREEN = "#2F8A55";
export const PAPER = "#FCFAF6";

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
  "0 0 10px rgba(252,250,246,0.9), 0 0 26px rgba(252,250,246,0.75)";
export const scriptShadow = "0 2px 0 rgba(255,255,255,0.7), 0 0 14px rgba(252,250,246,0.8)";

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
            fontWeight: 400,
            fontSize: size,
            lineHeight: 1.18,
            color: INK,
            letterSpacing: -0.5,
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
            fontWeight: 600,
            fontSize: scriptSize,
            lineHeight: 1.0,
            marginTop: 4,
            color: scriptColor,
            textShadow: scriptShadow,
            transform: `scale(${0.8 + sc * 0.2}) rotate(-3deg)`,
            clipPath: `inset(0 ${100 - sw}% 0 0)`,
          }}
        >
          {script}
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
        borderRadius: 30,
        boxShadow: "0 24px 60px rgba(40,30,20,0.28), 0 4px 14px rgba(40,30,20,0.16)",
        transform: `translateY(${(1 - s) * 60}px) scale(${0.9 + s * 0.1}) rotate(${tilt}deg)`,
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
        fontWeight: 500,
        fontSize: 46,
        color: INK,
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
        color: "#fff",
        borderRadius: 16,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 1,
        textTransform: "uppercase",
        boxShadow: "0 12px 28px rgba(40,20,10,0.3)",
        opacity: o,
        transform: `scale(${0.3 + s * 0.7}) rotate(${tilt}deg)`,
      }}
    >
      {text}
    </div>
  );
};
