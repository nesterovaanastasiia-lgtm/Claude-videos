import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FinalCard, QuietCard, ScandalCard, Shot, StepList, SwitchCard } from "./Cards";
import { FPS } from "../gc/theme";
import map from "../../pk-overlays.json";

const EASE = Easing.bezier(0.42, 0, 0.58, 1);

/**
 * The loud half moves harder than the calm one: a wider drift and a faster
 * turnaround before the switch, settling afterwards.
 */
const useScale = () => {
  const frame = useCurrentFrame();
  const loud = frame < map.switchAt;
  const CYCLE = (loud ? 7 : 11) * FPS;
  const span = loud ? 0.07 : 0.045;
  const phase = (frame % (CYCLE * 2)) / CYCLE;
  const base =
    phase < 1
      ? interpolate(phase, [0, 1], [1.0, 1 + span], { easing: EASE })
      : interpolate(phase - 1, [0, 1], [1 + span, 1.0], { easing: EASE });

  for (const p of map.punch) {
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

type Beat = (typeof map)["beats"][number];

const render = (b: Beat, life: number) => {
  switch (b.kind) {
    case "scandal":
      return (
        <ScandalCard
          lines={b.lines as string[]}
          kicker={"kicker" in b ? (b.kicker as string) : undefined}
          top={b.top as number}
          size={"size" in b ? (b.size as number) : undefined}
          life={life}
        />
      );
    case "shot":
      return (
        <Shot
          file={b.file as string}
          x={b.x as number}
          y={b.y as number}
          w={b.w as number}
          tilt={"tilt" in b ? (b.tilt as number) : 0}
          life={life}
        />
      );
    case "switch":
      return <SwitchCard life={life} />;
    case "steps":
      return (
        <StepList
          kicker={b.kicker as string}
          items={b.items as string[]}
          top={b.top as number}
          step={b.step as number}
          accentLast={"accentLast" in b ? (b.accentLast as boolean) : false}
          life={life}
        />
      );
    case "final":
      return <FinalCard life={life} />;
    default:
      return (
        <QuietCard
          lines={b.lines as string[]}
          kicker={"kicker" in b ? (b.kicker as string) : undefined}
          top={b.top as number}
          size={"size" in b ? (b.size as number) : undefined}
          serif={"serif" in b ? (b.serif as boolean) : undefined}
          life={life}
        />
      );
  }
};

export const PkReel: React.FC = () => {
  const scale = useScale();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0E10", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(scale) }}>
        <OffthreadVideo src={staticFile(map.source)} />
      </AbsoluteFill>
      {map.beats.map((b, i) => (
        <Sequence
          key={`${b.kind}${i}`}
          name={`${b.kind} ${(b.from / FPS).toFixed(1)}s`}
          from={b.from}
          durationInFrames={b.to - b.from}
        >
          {render(b, b.to - b.from)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const PK_FRAMES = map.durationInFrames;
