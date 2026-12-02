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
import { Collage } from "./ui";
import { FinalCard, GapChart, NameCard, RankList, TestCard, TwoCols } from "./Charts";
import { FPS } from "./theme";
import map from "../../values-overlays.json";

const EASE = Easing.bezier(0.42, 0, 0.58, 1);

/**
 * More movement than the earlier reels, which she found monotonous: the base
 * drift turns around every nine seconds instead of thirteen, and seven PUNCH
 * moments snap to 1.10 for two seconds on the lines that carry the argument.
 */
const useScale = () => {
  const frame = useCurrentFrame();
  const CYCLE = 9 * FPS;
  const phase = (frame % (CYCLE * 2)) / CYCLE;
  const base =
    phase < 1
      ? interpolate(phase, [0, 1], [1.0, 1.055], { easing: EASE })
      : interpolate(phase - 1, [0, 1], [1.055, 1.0], { easing: EASE });

  for (const p of map.punch) {
    const hold = Math.round(p.holdSec * FPS);
    const back = Math.round(0.8 * FPS);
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

const chartFor = (kind: string, life: number, stepSec?: number) => {
  const step = Math.round((stepSec ?? 1) * FPS);
  switch (kind) {
    case "name":
      return <NameCard life={life} />;
    case "twocols":
      return <TwoCols life={life} />;
    case "test":
      return <TestCard life={life} />;
    case "rank":
      return <RankList life={life} step={step} />;
    case "gap":
      return <GapChart life={life} step={step} />;
    default:
      return <FinalCard life={life} />;
  }
};

export const ValuesReel: React.FC = () => {
  const scale = useScale();

  return (
    <AbsoluteFill style={{ backgroundColor: "#101012", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(scale) }}>
        <OffthreadVideo src={staticFile(map.source)} />
      </AbsoluteFill>

      {map.collage.map((c) => (
        <Sequence key={c.anchor} name={c.anchor} from={c.from} durationInFrames={c.to - c.from}>
          <Collage num={c.num} caption={c.caption} items={c.items} life={c.to - c.from} />
        </Sequence>
      ))}

      {map.charts.map((c) => (
        <Sequence
          key={`${c.kind}${c.from}`}
          name={c.kind}
          from={c.from}
          durationInFrames={c.to - c.from}
        >
          {chartFor(c.kind, c.to - c.from, "stepSec" in c ? c.stepSec : undefined)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const VALUES_FRAMES = map.durationInFrames;
