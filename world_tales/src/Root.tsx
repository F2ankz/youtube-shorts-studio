import React from "react";
import { Composition, Still } from "remotion";
import { Ep01Thumbnail, Ep01Ww1Short } from "./Ep01Ww1Short";
import { Ep02LouisianaShort, Ep02Thumbnail } from "./Ep02LouisianaShort";
import { Ep03Thumbnail, Ep03TordesillasShort } from "./Ep03TordesillasShort";
import { Ep04Thumbnail, Ep04TulipManiaShort } from "./Ep04TulipManiaShort";
import { Ep05AlaskaShort, Ep05Thumbnail } from "./Ep05AlaskaShort";
import { Ep06CovidShort, Ep06Thumbnail } from "./Ep06CovidShort";
import { Ep07ComputerShort, Ep07Thumbnail } from "./Ep07ComputerShort";
import { Ep08PanamaCanalShort, Ep08Thumbnail } from "./Ep08PanamaCanalShort";
import { Ep09Korea38thShort, Ep09Thumbnail } from "./Ep09Korea38thShort";
import { Ep10BerlinWallShort, Ep10Thumbnail } from "./Ep10BerlinWallShort";
import { Ep11CubanMissileShort, Ep11Thumbnail } from "./Ep11CubanMissileShort";
import { Ep12SiamSurvivalShort, Ep12Thumbnail } from "./Ep12SiamSurvivalShort";
import { Ep13JapanTsunamiShort, Ep13Thumbnail } from "./Ep13JapanTsunamiShort";
import { Ep14ChernobylShort, Ep14Thumbnail } from "./Ep14ChernobylShort";
import { Ep15AralSeaShort, Ep15Thumbnail } from "./Ep15AralSeaShort";
import timelineEp01 from "./ep01_timeline.json";
import timelineEp02 from "./ep02_timeline.json";
import timelineEp03 from "./ep03_timeline.json";
import timelineEp04 from "./ep04_timeline.json";
import timelineEp05 from "./ep05_timeline.json";
import timelineEp06 from "./ep06_timeline.json";
import timelineEp07 from "./ep07_timeline.json";
import timelineEp08 from "./ep08_timeline.json";
import timelineEp09 from "./ep09_timeline.json";
import timelineEp10 from "./ep10_timeline.json";
import timelineEp11 from "./ep11_timeline.json";
import timelineEp12 from "./ep12_timeline.json";
import timelineEp13 from "./ep13_timeline.json";
import timelineEp14 from "./ep14_timeline.json";
import timelineEp15 from "./ep15_timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep15AralSeaShort"
        component={Ep15AralSeaShort}
        durationInFrames={timelineEp15.totalFrames}
        fps={timelineEp15.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep15Thumbnail" component={Ep15Thumbnail} width={1080} height={1920} />
      <Composition
        id="Ep14ChernobylShort"
        component={Ep14ChernobylShort}
        durationInFrames={timelineEp14.totalFrames}
        fps={timelineEp14.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep14Thumbnail" component={Ep14Thumbnail} width={1080} height={1920} />
      <Composition
        id="Ep13JapanTsunamiShort"
        component={Ep13JapanTsunamiShort}
        durationInFrames={timelineEp13.totalFrames}
        fps={timelineEp13.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep13Thumbnail" component={Ep13Thumbnail} width={1080} height={1920} />
      <Composition
        id="Ep12SiamSurvivalShort"
        component={Ep12SiamSurvivalShort}
        durationInFrames={timelineEp12.totalFrames}
        fps={timelineEp12.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep12Thumbnail" component={Ep12Thumbnail} width={1080} height={1920} />
      <Composition
        id="Ep11CubanMissileShort"
        component={Ep11CubanMissileShort}
        durationInFrames={timelineEp11.totalFrames}
        fps={timelineEp11.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep11Thumbnail" component={Ep11Thumbnail} width={1080} height={1920} />
      <Composition
        id="Ep10BerlinWallShort"
        component={Ep10BerlinWallShort}
        durationInFrames={timelineEp10.totalFrames}
        fps={timelineEp10.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep10Thumbnail" component={Ep10Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep09Korea38thShort"
        component={Ep09Korea38thShort}
        durationInFrames={timelineEp09.totalFrames}
        fps={timelineEp09.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep09Thumbnail" component={Ep09Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep08PanamaCanalShort"
        component={Ep08PanamaCanalShort}
        durationInFrames={timelineEp08.totalFrames}
        fps={timelineEp08.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep08Thumbnail" component={Ep08Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep07ComputerShort"
        component={Ep07ComputerShort}
        durationInFrames={timelineEp07.totalFrames}
        fps={timelineEp07.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep07Thumbnail" component={Ep07Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep06CovidShort"
        component={Ep06CovidShort}
        durationInFrames={timelineEp06.totalFrames}
        fps={timelineEp06.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep06Thumbnail" component={Ep06Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep05AlaskaShort"
        component={Ep05AlaskaShort}
        durationInFrames={timelineEp05.totalFrames}
        fps={timelineEp05.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep05Thumbnail" component={Ep05Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep04TulipManiaShort"
        component={Ep04TulipManiaShort}
        durationInFrames={timelineEp04.totalFrames}
        fps={timelineEp04.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep04Thumbnail" component={Ep04Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep03TordesillasShort"
        component={Ep03TordesillasShort}
        durationInFrames={timelineEp03.totalFrames}
        fps={timelineEp03.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep03Thumbnail" component={Ep03Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep02LouisianaShort"
        component={Ep02LouisianaShort}
        durationInFrames={timelineEp02.totalFrames}
        fps={timelineEp02.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep02Thumbnail" component={Ep02Thumbnail} width={1080} height={1920} />

      <Composition
        id="Ep01Ww1Short"
        component={Ep01Ww1Short}
        durationInFrames={timelineEp01.totalFrames}
        fps={timelineEp01.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep01Thumbnail" component={Ep01Thumbnail} width={1080} height={1920} />
    </>
  );
};
