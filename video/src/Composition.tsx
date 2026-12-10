import { Composition } from "remotion";
import { Catwalk, CP_FRAMES, GC_FRAMES, GlassCliff } from "./gc/Reels";
import { VALUES_FRAMES, ValuesReel } from "./gc/ValuesReel";
import { PK_FRAMES, PkReel } from "./pk/PkReel";
import { PN_FRAMES, PinkReel } from "./pn/PinkReel";
import { GucciReel, PG_FRAMES, PT_FRAMES, TestReel } from "./pg/GucciReel";
import { Reel } from "./Reel";
import { COFFEE_DURATION, CoffeeReel } from "./coffee/CoffeeReel";
import { BL_DURATION, BlReel } from "./bl/BlReel";
import { CrPart, partDuration } from "./cr/CrReel";
import { AristotleReel } from "./aristotle/AristotleReel";
import { AR_DURATION } from "./aristotle/ui";
import { NvidiaReel } from "./nvidia/NvidiaReel";
import { NVIDIA_DURATION } from "./nvidia/theme";
import { TRADES_DURATION, TradesReel } from "./trades/TradesReel";

export const MyComposition = () => {
  return (
    <>
      <Composition id="GucciReel" component={GucciReel}
        durationInFrames={PG_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TestReel" component={TestReel}
        durationInFrames={PT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PinkReel" component={PinkReel}
        durationInFrames={PN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PkReel" component={PkReel}
        durationInFrames={PK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ValuesReel" component={ValuesReel}
        durationInFrames={VALUES_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GlassCliff" component={GlassCliff}
        durationInFrames={GC_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Catwalk" component={Catwalk}
        durationInFrames={CP_FRAMES} fps={30} width={1080} height={1920} />
      <Composition
        id="Reel"
        component={Reel}
        durationInFrames={4087}
        fps={30}
        width={720}
        height={1280}
      />
      <Composition
        id="TradesReel"
        component={TradesReel}
        durationInFrames={TRADES_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CoffeeReel"
        component={CoffeeReel}
        durationInFrames={COFFEE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NvidiaReel"
        component={NvidiaReel}
        durationInFrames={NVIDIA_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      {[1, 2, 3, 4, 5].map((n) => (
        <Composition
          key={n}
          id={`CrPart${n}`}
          component={CrPart}
          defaultProps={{ part: n }}
          durationInFrames={partDuration(n)}
          fps={30}
          width={1080}
          height={1920}
        />
      ))}
      <Composition
        id="BlReel"
        component={BlReel}
        durationInFrames={BL_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AristotleReel"
        component={AristotleReel}
        durationInFrames={AR_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
