import React from "react";
import { Composition, Still } from "remotion";
import { Ep01CosmosThumbnail, Ep01MultiverseZoomShort } from "./Ep01MultiverseZoomShort";
import timelineEp01 from "./ep01_timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01MultiverseZoomShort"
        component={Ep01MultiverseZoomShort}
        durationInFrames={timelineEp01.totalFrames}
        fps={timelineEp01.fps}
        width={1080}
        height={1920}
      />
      <Still id="Ep01CosmosThumbnail" component={Ep01CosmosThumbnail} width={1080} height={1920} />
    </>
  );
};
