import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Scrim, useReveal } from "../gc/ui";
import { CREAM, GOLD, SANS, SERIF } from "../gc/theme";
import { MEME } from "../bl/theme";

/** The loud half. */
export const HOT = "#C0392B";
const INKBAR = "rgba(12,12,13,0.88)";

/* ─────────────── part one: tabloid ─────────────── */

export const ScandalCard: React.FC<{
  lines: string[];
  kicker?: string;
  top: number;
  life: number;
  size?: number;
}> = ({ lines, kicker, top, life, size = 72 }) => {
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
      {kicker ? (
        <div
          style={{
            display: "inline-block",
            background: HOT,
            color: "#FFFFFF",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 3,
            padding: "8px 16px",
            marginBottom: 12,
            textTransform: "uppercase",
          }}
        >
          {kicker}
        </div>
      ) : null}
      {lines.map((l) => (
        <div
          key={l}
          style={{
            display: "table",
            background: INKBAR,
            color: "#FFFFFF",
            fontFamily: MEME,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.18,
            letterSpacing: 0.5,
            padding: "6px 20px",
            marginBottom: 6,
            textTransform: "uppercase",
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

/** A screenshot dropped on the frame: news headline, comment, or the post. */
export const Shot: React.FC<{
  file: string;
  x: number;
  y: number;
  w: number;
  tilt?: number;
  delay?: number;
  life: number;
  opacity?: number;
}> = ({ file, x, y, w, tilt = 0, delay = 0, life, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { o, dy } = useReveal(delay, life - delay);
  const scale = interpolate(frame - delay, [0, Math.max(1, life - delay)], [1, 1.04], {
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
        opacity: o * opacity,
        rotate: `${tilt}deg`,
        translate: `0px ${dy}px`,
        boxShadow: "0 26px 70px rgba(10,10,12,0.55)",
        borderRadius: 10,
        overflow: "hidden",
        background: "#15161A",
      }}
    >
      <Img
        src={staticFile(`pk/${file}`)}
        style={{ width: "100%", display: "block", scale: String(scale) }}
      />
      <span style={{ display: "none" }}>{fps}</span>
    </div>
  );
};

/** The hard cut between the two halves. */
export const SwitchCard: React.FC<{ life: number }> = ({ life }) => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const out = interpolate(frame, [life - 8, life], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        background: "#0E0E10",
        clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
        opacity: out,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 6,
            color: GOLD,
            marginBottom: 20,
          }}
        >
          А ТЕПЕР ПО СУТІ
        </div>
        <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 86, color: CREAM }}>
          правило
          <br />
          офіціанта
        </div>
      </div>
    </div>
  );
};

/* ─────────────── part two: the calm register ─────────────── */

export const QuietCard: React.FC<{
  lines: string[];
  kicker?: string;
  top: number;
  life: number;
  width?: number;
  size?: number;
  serif?: boolean;
}> = ({ lines, kicker, top, life, width = 900, size = 46, serif }) => {
  const { o, dy } = useReveal(0, life);
  const h = lines.length * size * 1.3 + (kicker ? 50 : 0);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top,
        width,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <Scrim w={width} h={h} cx={40} strong />
      <div style={{ position: "relative" }}>
        {kicker ? (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 300,
              fontSize: 23,
              letterSpacing: 2.6,
              color: CREAM,
              opacity: 0.8,
              textTransform: "uppercase",
              marginBottom: 16,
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

/** Items that land one by one, for the things she checks at interview. */
export const StepList: React.FC<{
  kicker: string;
  items: string[];
  top: number;
  life: number;
  step: number;
  accentLast?: boolean;
}> = ({ kicker, items, top, life, step, accentLast }) => {
  const { o } = useReveal(0, life);
  const h = items.length * 64 + 56;
  return (
    <div style={{ position: "absolute", left: 90, top, width: 900, opacity: o }}>
      <Scrim w={900} h={h} cx={40} strong />
      <div style={{ position: "relative" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 300,
            fontSize: 23,
            letterSpacing: 2.6,
            color: CREAM,
            opacity: 0.8,
            textTransform: "uppercase",
            marginBottom: 18,
          }}
        >
          {kicker}
        </div>
        {items.map((t, i) => (
          <Item
            key={t}
            text={t}
            delay={i * step}
            accent={!!accentLast && i === items.length - 1}
          />
        ))}
      </div>
    </div>
  );
};

const Item: React.FC<{ text: string; delay: number; accent: boolean }> = ({
  text,
  delay,
  accent,
}) => {
  const { o, dy } = useReveal(delay);
  return (
    <div
      style={{
        display: "flex",
        gap: 18,
        alignItems: "baseline",
        marginBottom: 14,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <div style={{ color: accent ? GOLD : CREAM, fontSize: 30, opacity: accent ? 1 : 0.5 }}>
        —
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 40,
          lineHeight: 1.25,
          color: accent ? GOLD : CREAM,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** The closing line, given the whole frame's attention. */
export const FinalCard: React.FC<{ life: number }> = ({ life }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        top: 1130,
        width: 920,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <Scrim w={920} h={320} cx={44} strong />
      <div style={{ position: "relative" }}>
        <div style={{ width: 90, height: 3, background: GOLD, marginBottom: 22 }} />
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 54,
            lineHeight: 1.26,
            color: CREAM,
          }}
        >
          Хамство до тих, хто нижчий, —
          <br />
          лакмус вашого стану,
          <br />а не вашого характеру.
        </div>
      </div>
    </div>
  );
};
