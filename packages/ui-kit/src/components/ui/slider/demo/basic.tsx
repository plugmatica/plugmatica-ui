"use client";

import * as React from "react";
import { Slider } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [volume, setVolume] = React.useState([50]);
  const [price, setPrice] = React.useState([25, 75]);

  return (
    <div className="max-w-sm space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium">Volume</p>
        <Slider aria-label="Volume" value={volume} onValueChange={setVolume} min={0} max={100} step={1} />
        <output className="block text-sm text-muted-foreground">Volume: {volume[0]}%</output>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Price filter</p>
        <Slider
          value={price}
          onValueChange={setPrice}
          min={0}
          max={100}
          step={5}
          minStepsBetweenThumbs={1}
          thumbAriaLabels={["Minimum price", "Maximum price"]}
        />
        <output className="block text-sm text-muted-foreground">
          Price: ${price[0]} – ${price[1]}
        </output>
      </div>
    </div>
  );
};

export default App;
