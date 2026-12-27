import React from "react";
import { Composition } from "remotion";
import { ExplainerShort } from "./ExplainerShort";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ExplainerShort"
      component={ExplainerShort}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        topic: "Bottle Lens Projector",
        ray_color: "#FFD60A",
        prop_type: "bottle_lens",
      }}
    />
  );
};
