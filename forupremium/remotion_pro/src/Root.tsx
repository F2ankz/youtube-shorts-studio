import React from "react";
import { Composition, Still } from "remotion";
import { ProEp01Showcase, ProEp01Thumbnail } from "./ProEp01Showcase";
import { SERIES_EPISODES } from "./SeriesData";
import { SeriesEpisodeComp, SeriesThumbnailComp } from "./SeriesTemplate";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ProEp01Showcase"
        component={ProEp01Showcase}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still id="ProEp01Thumbnail" component={ProEp01Thumbnail} width={1080} height={1920} />

      {Object.entries(SERIES_EPISODES).map(([key, cfg]) => (
        <React.Fragment key={key}>
          <Composition
            id={`Pro${key}Showcase`}
            component={() => <SeriesEpisodeComp cfg={cfg} />}
            durationInFrames={cfg.totalFrames}
            fps={30}
            width={1080}
            height={1920}
          />
          <Still
            id={`Pro${key}Thumbnail`}
            component={() => <SeriesThumbnailComp cfg={cfg} />}
            width={1080}
            height={1920}
          />
        </React.Fragment>
      ))}
    </>
  );
};
