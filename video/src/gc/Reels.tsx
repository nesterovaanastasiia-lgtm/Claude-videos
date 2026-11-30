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
import { Collage, Lines, StackBlock, TextBlock } from "./ui";
import { FPS } from "./theme";
import map from "../../overlays.json";

const EASE = Easing.bezier(0.42, 0, 0.58, 1);

type Punch = { at: number; holdSec: number; to: number };

/**
 * Base move: a slow 1.00 -> 1.04 that turns around every 13 s. On a PUNCH the
 * scale jumps to 1.10 in one frame, holds two seconds, then eases back.
 */
const useScale = (punches: Punch[]) => {
  const frame = useCurrentFrame();
  const CYCLE = 13 * FPS;
  const phase = (frame % (CYCLE * 2)) / CYCLE;
  const base =
    phase < 1
      ? interpolate(phase, [0, 1], [1.0, 1.04], { easing: EASE })
      : interpolate(phase - 1, [0, 1], [1.04, 1.0], { easing: EASE });

  for (const p of punches) {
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

type Block = (typeof map)["blocks"][number];

const Stage: React.FC<{ block: Block }> = ({ block }) => {
  const scale = useScale((block.punch ?? []) as Punch[]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#101012", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(scale) }}>
        <OffthreadVideo src={staticFile(block.source)} />
      </AbsoluteFill>

      {block.text.map((t, i) => {
        const life = t.to - t.from;
        const key = `t${i}`;
        if ("steps" in t && t.steps) {
          const steps = t.steps.map((s) => ({
            at: s.at - t.from,
            line: s.line,
            gold: "gold" in s ? (s.gold as boolean) : undefined,
            size: "size" in s ? (s.size as number) : undefined,
            dx: "dx" in s ? (s.dx as number) : undefined,
          }));
          const end = ("holdTo" in t ? (t.holdTo as number) : t.to) - t.from;
          return (
            <Sequence key={key} from={t.from} durationInFrames={end} name={t.anchor}>
              <StackBlock steps={steps} life={end} />
            </Sequence>
          );
        }
        return (
          <Sequence key={key} from={t.from} durationInFrames={life} name={t.anchor}>
            <TextBlock
              lines={t.lines as string[]}
              note={"note" in t ? (t.note as string) : undefined}
              notePos={"notePos" in t ? (t.notePos as "under" | "side") : undefined}
              size={"size" in t ? (t.size as number) : undefined}
              align={"align" in t ? (t.align as "left" | "center") : undefined}
              serif={"serif" in t ? (t.serif as boolean) : undefined}
              top={"align" in t && t.align === "center" ? 430 : undefined}
              life={life}
            />
          </Sequence>
        );
      })}

      {(block.collage ?? []).map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.to - c.from} name={c.anchor}>
          <Collage num={c.num} caption={c.caption} items={c.items} life={c.to - c.from} />
        </Sequence>
      ))}

      {("svg" in block && block.svg ? block.svg : []).map((s, i) => (
        <Sequence key={`s${i}`} from={s.from} durationInFrames={s.to - s.from} name={s.anchor}>
          <Lines
            shapes={s.lines as { shape: "flat" | "up" | "down"; color: "cream" | "gold" }[]}
            life={s.to - s.from}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const GlassCliff: React.FC = () => <Stage block={map.blocks[0]} />;
export const Catwalk: React.FC = () => <Stage block={map.blocks[1]} />;

export const GC_FRAMES = map.blocks[0].durationInFrames;
export const CP_FRAMES = map.blocks[1].durationInFrames;
