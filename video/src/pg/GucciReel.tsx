import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Cut, Doc, Fact, Final, Punch, Soft, Tally } from "./Cards";
import { useReveal } from "../gc/ui";
import { FPS } from "../gc/theme";
import withP from "../../pg-overlays.json";
import without from "../../pt-overlays.json";

const EASE = Easing.bezier(0.42, 0, 0.58, 1);
type Map = typeof withP;
type Beat = Map["beats"][number];

const useScale = (m: Map) => {
  const frame = useCurrentFrame();
  const CYCLE = 8 * FPS;
  const phase = (frame % (CYCLE * 2)) / CYCLE;
  const base =
    phase < 1
      ? interpolate(phase, [0, 1], [1.0, 1.055], { easing: EASE })
      : interpolate(phase - 1, [0, 1], [1.055, 1.0], { easing: EASE });
  for (const p of m.punch) {
    const hold = Math.round(p.holdSec * FPS);
    const back = Math.round(0.7 * FPS);
    if (frame >= p.at && frame <= p.at + hold + back) {
      if (frame < p.at + hold) return p.to;
      return interpolate(frame, [p.at + hold, p.at + hold + back], [p.to, base], {
        extrapolateRight: "clamp",
        easing: EASE,
      });
    }
  }
  return base;
};

/** An abstract insert, used where the test cut has no archive material. */
const Ins: React.FC<{
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
  life: number;
}> = ({ file, x, y, w, h, tilt, life }) => {
  const frame = useCurrentFrame();
  const { o, dy } = useReveal(0, life);
  const scale = interpolate(frame, [0, Math.max(1, life)], [1, 1.06], {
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
        height: h,
        opacity: o * 0.92,
        rotate: `${tilt}deg`,
        translate: `0px ${dy}px`,
        overflow: "hidden",
        borderRadius: 8,
        boxShadow: "0 26px 70px rgba(10,10,12,0.5)",
      }}
    >
      <Img
        src={staticFile(file)}
        style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(scale) }}
      />
    </div>
  );
};

const render = (b: Beat, life: number) => {
  const g = <T,>(k: string, d?: T) => (k in b ? ((b as Record<string, unknown>)[k] as T) : d);
  switch (b.kind) {
    case "punch":
      return (
        <Punch lines={g<string[]>("lines", [])!} top={g<number>("top", 40)!}
          size={g<number>("size")} accent={g<boolean>("accent", false)} life={life} />
      );
    case "cut":
      return (
        <Cut file={g<string>("file")!} x={g<number>("x")!} y={g<number>("y")!}
          w={g<number>("w")!} h={g<number>("h")} tilt={g<number>("tilt", 0)}
          caption={g<string>("caption")} life={life} />
      );
    case "doc":
      return (
        <Doc kind={g<"cv" | "contract" | "share" | "years">("doc")!} x={g<number>("x")!}
          y={g<number>("y")!} w={g<number>("w")!} h={g<number>("h")!}
          tilt={g<number>("tilt", 0)} life={life} />
      );
    case "ins":
      return (
        <Ins file={g<string>("file")!} x={g<number>("x")!} y={g<number>("y")!}
          w={g<number>("w")!} h={g<number>("h")!} tilt={g<number>("tilt", 0)!} life={life} />
      );
    case "fact":
      return (
        <Fact year={g<string>("year")!} text={g<string>("text")!} x={g<number>("x")!}
          y={g<number>("y")!} w={g<number>("w")} life={life} />
      );
    case "tally":
      return (
        <Tally kicker={g<string>("kicker")!} items={g<string[]>("items", [])!}
          top={g<number>("top")!} step={g<number>("step")!} life={life} />
      );
    case "final":
      return <Final lines={g<string[]>("lines", [])!} life={life} />;
    default:
      return (
        <Soft lines={g<string[]>("lines", [])!} top={g<number>("top")!} size={g<number>("size")}
          kicker={g<string>("kicker")} serif={g<boolean>("serif")} width={g<number>("width")}
          life={life} />
      );
  }
};

const Stage: React.FC<{ m: Map }> = ({ m }) => {
  const scale = useScale(m);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0E10", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(scale) }}>
        <OffthreadVideo src={staticFile(m.source)} />
      </AbsoluteFill>
      {m.beats.map((b, i) => (
        <Sequence key={`${b.kind}${i}`} name={`${b.kind} ${(b.from / FPS).toFixed(1)}s`}
          from={b.from} durationInFrames={b.to - b.from}>
          {render(b, b.to - b.from)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const GucciReel: React.FC = () => <Stage m={withP} />;
export const TestReel: React.FC = () => <Stage m={without as unknown as Map} />;
export const PG_FRAMES = withP.durationInFrames;
export const PT_FRAMES = without.durationInFrames;
