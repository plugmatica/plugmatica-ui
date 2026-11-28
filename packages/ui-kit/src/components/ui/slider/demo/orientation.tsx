"use client";

import * as React from "react";
import { Slider } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [standard, setStandard] = React.useState([50]);
  const [inverted, setInverted] = React.useState([50]);
  const [range, setRange] = React.useState([20, 80]);

  return (
    <div className="flex min-h-48 flex-wrap gap-8">
      <div className="flex flex-col items-center gap-3">
        <span className="text-xs font-bold uppercase text-muted-foreground">Standard</span>
        <Slider aria-label="Vertical level" value={standard} onValueChange={setStandard} orientation="vertical" />
        <output className="text-xs">{standard[0]}%</output>
      </div>
      <div className="flex flex-col items-center gap-3">
        <span className="text-xs font-bold uppercase text-muted-foreground">Inverted</span>
        <Slider aria-label="Inverted vertical level" value={inverted} onValueChange={setInverted} orientation="vertical" inverted />
        <output className="text-xs">{inverted[0]}%</output>
      </div>
      <div className="flex flex-col items-center gap-3">
        <span className="text-xs font-bold uppercase text-muted-foreground">Range</span>
        <Slider
          value={range}
          onValueChange={setRange}
          orientation="vertical"
          thumbAriaLabels={["Minimum vertical level", "Maximum vertical level"]}
        />
        <output className="text-xs">{range[0]}–{range[1]}%</output>
      </div>
    </div>
  );
};

export default App;
