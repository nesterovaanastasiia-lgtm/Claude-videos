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
import { BigText, QuestionCard, ShotCard, Soft, StageModel, Sticker } from "./Cards";
import { FPS } from "../gc/theme";
import map from "../../pn-overlays.json";

const EASE = Easing.bezier(0.42, 0, 0.58, 1);

/** Brighter and busier than the earlier reels: she asked for more movement. */
const useScale = () => {
  const frame = useCurrentFrame();
  const CYCLE = 8 * FPS;
  const phase = (frame % (CYCLE * 2)) / CYCLE;
  const base =
    phase < 1
      ? interpolate(phase, [0, 1], [1.0, 1.06], { easing: EASE })
      : interpolate(phase - 1, [0, 1], [1.06, 1.0], { easing: EASE });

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
    case "big":
      return (
        <BigText
          lines={b.lines as string[]}
          top={b.top as number}
          size={"size" in b ? (b.size as number) : undefined}
          accent={"accent" in b ? (b.accent as boolean) : false}
          life={life}
        />
      );
    case "sticker":
      return (
        <Sticker
          emoji={b.emoji as string}
          x={b.x as number}
          y={b.y as number}
          size={"size" in b ? (b.size as number) : undefined}
          tilt={"tilt" in b ? (b.tilt as number) : 0}
          life={life}
        />
      );
    case "shot":
      return (
        <ShotCard
          file={b.file as string}
          x={b.x as number}
          y={b.y as number}
          w={b.w as number}
          h={"h" in b ? (b.h as number) : undefined}
          tilt={"tilt" in b ? (b.tilt as number) : 0}
          credit={"credit" in b ? (b.credit as string) : undefined}
          life={life}
        />
      );
    case "stage":
      return (
        <StageModel life={life} step={b.step as number} highlight={b.highlight as number} />
      );
    case "question":
      return <QuestionCard life={life} />;
    default:
      return (
        <Soft
          lines={b.lines as string[]}
          top={b.top as number}
          size={"size" in b ? (b.size as number) : undefined}
          kicker={"kicker" in b ? (b.kicker as string) : undefined}
          serif={"serif" in b ? (b.serif as boolean) : undefined}
          life={life}
        />
      );
  }
};

export const PinkReel: React.FC = () => {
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

export const PN_FRAMES = map.durationInFrames;
