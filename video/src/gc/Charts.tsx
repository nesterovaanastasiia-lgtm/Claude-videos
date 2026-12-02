import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Scrim, useReveal } from "./ui";
import { CREAM, GOLD, SANS, SERIF, TEXT_X } from "./theme";

/** Validated against the dark surface: CVD ΔE 16.1, normal-vision ΔE 19.8. */
const COOL = "#5E8CA8";

const Card: React.FC<{
  top: number;
  width?: number;
  life: number;
  children: React.ReactNode;
  height: number;
}> = ({ top, width = 900, life, children, height }) => {
  const { o, dy } = useReveal(0, life);
  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_X,
        top,
        width,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <Scrim w={width} h={height} cx={42} strong />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

const Eyebrow: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      fontFamily: SANS,
      fontWeight: 300,
      fontSize: 24,
      letterSpacing: 2.4,
      color: CREAM,
      opacity: 0.8,
      textTransform: "uppercase",
      marginBottom: 18,
    }}
  >
    {text}
  </div>
);

/** Who she is quoting. */
export const NameCard: React.FC<{ life: number }> = ({ life }) => (
  <Card top={1080} life={life} height={210}>
    <Eyebrow text="на кого вона посилається" />
    <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 52, color: CREAM }}>
      Сюзі Велч
    </div>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 300,
        fontSize: 30,
        color: CREAM,
        opacity: 0.92,
        marginTop: 10,
      }}
    >
      професорка NYU Stern
    </div>
  </Card>
);

/**
 * Virtues against values. Two labelled columns, not a chart: there is nothing to
 * measure here, only a distinction to hold side by side.
 */
export const TwoCols: React.FC<{ life: number }> = ({ life }) => {
  const { fps } = useVideoConfig();
  const col2 = useReveal(Math.round(7.4 * fps));
  return (
    <Card top={1010} width={920} life={life} height={430}>
      <Eyebrow text="вона розрізняє" />
      <div style={{ display: "flex", gap: 44 }}>
        <div style={{ flex: 1 }}>
          <div style={{ height: 3, background: COOL, marginBottom: 16 }} />
          <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 40, color: CREAM }}>
            чесноти
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 300,
              fontSize: 27,
              lineHeight: 1.3,
              color: CREAM,
              opacity: 0.9,
              marginTop: 12,
            }}
          >
            з чим усі згодні:
            <br />
            доброта, чесність, стійкість
          </div>
        </div>
        <div style={{ flex: 1, opacity: col2.o, translate: `0px ${col2.dy}px` }}>
          <div style={{ height: 3, background: GOLD, marginBottom: 16 }} />
          <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 40, color: CREAM }}>
            цінності
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 300,
              fontSize: 27,
              lineHeight: 1.3,
              color: CREAM,
              opacity: 0.9,
              marginTop: 12,
            }}
          >
            навколо чого ти
            <br />
            будуєш своє життя
          </div>
        </div>
      </div>
    </Card>
  );
};

/** The test itself. */
export const TestCard: React.FC<{ life: number }> = ({ life }) => (
  <Card top={1120} width={860} life={life} height={180}>
    <Eyebrow text="тест" />
    <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 48, color: CREAM }}>
      Values Bridge
    </div>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 300,
        fontSize: 28,
        color: CREAM,
        opacity: 0.92,
        marginTop: 8,
      }}
    >
      ранжує 16 цінностей за порядком
    </div>
  </Card>
);

/**
 * Her top five. A rank has no magnitude, so this is a numbered list and not a
 * bar chart — bars would invent values nobody measured.
 */
const RANK = [
  "досягнення",
  "краса",
  "задоволення",
  "гроші",
  "бути поміченою",
];

export const RankList: React.FC<{ life: number; step: number }> = ({ life, step }) => (
  <Card top={960} width={880} life={life} height={500}>
    <Eyebrow text="її перші п'ять із шістнадцяти" />
    {RANK.map((r, i) => (
      <Row key={r} text={r} n={i + 1} delay={i * step} last={i === RANK.length - 1} />
    ))}
  </Card>
);

const Row: React.FC<{ text: string; n: number; delay: number; last: boolean }> = ({
  text,
  n,
  delay,
  last,
}) => {
  const { o, dy } = useReveal(delay);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 22,
        marginBottom: last ? 0 : 14,
        opacity: o,
        translate: `0px ${dy}px`,
      }}
    >
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 500,
          fontSize: 34,
          color: GOLD,
          width: 62,
          textShadow: "0 1px 6px rgba(10,10,12,0.9)",
        }}
      >
        {`0${n}.`}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 42, color: CREAM }}>{text}</div>
    </div>
  );
};

/**
 * The gap she describes: how much she admits a value against how much she lives
 * it. The axis carries no numbers because she gave none — the two rows encode
 * only what she says out loud, a small gap and the largest one.
 */
const GAPS = [
  { label: "досягнення", from: 0.08, to: 0.2, colour: COOL, note: "дозволено хотіти" },
  { label: "бути поміченою", from: 0.08, to: 0.92, colour: GOLD, note: "ніколи б не сказала вголос" },
];

export const GapChart: React.FC<{ life: number; step: number }> = ({ life, step }) => (
  <Card top={980} width={900} life={life} height={470}>
    <Eyebrow text="розрив між «визнаю» і «проживаю»" />
    {GAPS.map((g, i) => (
      <GapRow key={g.label} {...g} delay={i * step} />
    ))}
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 300,
        fontSize: 22,
        color: CREAM,
        opacity: 0.72,
        marginTop: 22,
      }}
    >
      за її описом, не за балами тесту
    </div>
  </Card>
);

const TRACK = 560;

const GapRow: React.FC<{
  label: string;
  from: number;
  to: number;
  colour: string;
  note: string;
  delay: number;
}> = ({ label, from, to, colour, note, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { o } = useReveal(delay);
  const grow = interpolate(frame - delay, [4, 4 + 0.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const x1 = from * TRACK;
  const x2 = x1 + (to - from) * TRACK * grow;

  return (
    <div style={{ marginBottom: 30, opacity: o }}>
      <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 34, color: CREAM }}>{label}</div>
      <div style={{ position: "relative", height: 46, marginTop: 10, width: TRACK + 40 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 21,
            width: TRACK,
            height: 2,
            background: "rgba(249,246,240,0.38)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: x1,
            top: 20,
            width: Math.max(0, x2 - x1),
            height: 4,
            background: colour,
            borderRadius: 2,
          }}
        />
        <Dot x={x1} fill="rgba(249,246,240,0.9)" />
        <Dot x={x2} fill={colour} />
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 300,
          fontSize: 24,
          color: CREAM,
          opacity: 0.84,
        }}
      >
        {note}
      </div>
    </div>
  );
};

const Dot: React.FC<{ x: number; fill: string }> = ({ x, fill }) => (
  <div
    style={{
      position: "absolute",
      left: x - 9,
      top: 13,
      width: 18,
      height: 18,
      borderRadius: 9,
      background: fill,
      boxShadow: "0 0 0 2px rgba(14,14,16,0.45)",
    }}
  />
);

export const FinalCard: React.FC<{ life: number }> = ({ life }) => (
  <Card top={1120} width={880} life={life} height={170}>
    <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 48, color: CREAM, lineHeight: 1.2 }}>
      А які цінності у вас?
    </div>
  </Card>
);
