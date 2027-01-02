import { Composition, Still } from "remotion";
import { Reel } from "./Reel";
import { COFFEE_DURATION, CoffeeReel } from "./coffee/CoffeeReel";
import { BL_DURATION, BlReel } from "./bl/BlReel";
import { CrPart, partDuration } from "./cr/CrReel";
import { AristotleReel } from "./aristotle/AristotleReel";
import { AR_DURATION } from "./aristotle/ui";
import { NvidiaReel } from "./nvidia/NvidiaReel";
import { NVIDIA_DURATION } from "./nvidia/theme";
import { TRADES_DURATION, TradesReel } from "./trades/TradesReel";
import { JB_DURATION, JbReel } from "./jb/JbReel";
import { BK_DURATION, BkReel } from "./bk/BkReel";
import { BkCover } from "./bk/BkCover";
import { GI1_DURATION, GI2_DURATION, GiCover1, GiCover2, GiPart1, GiPart2 } from "./gi/GiReel";
import { RL_DURATION, RlReel } from "./rl/RlReel";
import { CARD_DURATION, CardReel } from "./card/CardReel";
import { HL_DURATION, HlReel } from "./hl/HlReel";
import { ARC_DURATION, ArcReel } from "./arc/ArcReel";
import { ARC2_DURATION, Arc2Reel } from "./arc/Arc2Reel";
import { PATSY_DURATION, PatsyReel } from "./patsy/PatsyReel";
import { MAMA_DURATION, MamaReel } from "./mama/MamaReel";
import { TT_DURATION, TtReel } from "./tt/TtReel";
import { RilsReel, rilsDuration } from "./rils/RilsReel";

export const MyComposition = () => {
  return (
    <>
      <Composition id="BkReel" component={BkReel} durationInFrames={BK_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="CardReel" component={CardReel} durationInFrames={CARD_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HlReel" component={HlReel} durationInFrames={HL_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ArcReel" component={ArcReel} durationInFrames={ARC_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Arc2Reel" component={Arc2Reel} durationInFrames={ARC2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RilsA" component={RilsReel} defaultProps={{ v: "A" as const }} durationInFrames={rilsDuration("A")} fps={30} width={1080} height={1920} />
      <Composition id="RilsB" component={RilsReel} defaultProps={{ v: "B" as const }} durationInFrames={rilsDuration("B")} fps={30} width={1080} height={1920} />
      <Composition id="RlReel" component={RlReel} durationInFrames={RL_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="GiPart1" component={GiPart1} durationInFrames={GI1_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="GiPart2" component={GiPart2} durationInFrames={GI2_DURATION} fps={30} width={1080} height={1920} />
      <Still id="GiCover1" component={GiCover1} width={1080} height={1920} />
      <Still id="GiCover2" component={GiCover2} width={1080} height={1920} />
      <Still id="BkCover" component={BkCover} width={1080} height={1920} />
      <Composition
        id="JbReel"
        component={JbReel}
        durationInFrames={JB_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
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
          <Composition id="TtReel" component={TtReel} durationInFrames={TT_DURATION} fps={30} width={1080} height={1920} />
          <Composition id="MamaReel" component={MamaReel} durationInFrames={MAMA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="PatsyReel" component={PatsyReel} durationInFrames={PATSY_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};
