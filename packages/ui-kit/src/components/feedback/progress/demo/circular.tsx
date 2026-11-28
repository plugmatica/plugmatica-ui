import { Button, Progress, type ProgressColor } from "@plugmatica/ui-kit";
import * as React from "react";

const colors: ProgressColor[] = ["primary", "success", "warning", "destructive"];

export default function CircularProgressDemo() {
  const [size, setSize] = React.useState(56);
  const [thickness, setThickness] = React.useState(2);

  return (
    <section className="flex flex-col gap-4" aria-label="Circular progress appearance">
      <div className="flex flex-wrap items-center gap-4">
        <Progress
          type="circular"
          value={75}
          size={size}
          thickness={thickness}
          showValue
          aria-label="Release readiness preview"
        />
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            Diameter: {size}px. Stroke: {thickness}px.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outlined" onClick={() => setSize((current) => current === 56 ? 80 : 56)}>
              Toggle diameter
            </Button>
            <Button size="sm" variant="outlined" onClick={() => setThickness((current) => current === 2 ? 6 : 2)}>
              Toggle stroke
            </Button>
          </div>
        </div>
      </div>
      <h4 className="text-sm font-semibold">Semantic ring colours at 75% completion</h4>
      <div className="flex flex-wrap items-center gap-4">
        {colors.map((color) => (
          <div key={color} className="flex flex-col items-center gap-2">
            <Progress type="circular" value={75} color={color} size={48} aria-label={`${color} sample progress`} />
            <span className="text-xs text-muted-foreground">{color}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
