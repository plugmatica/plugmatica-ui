import * as React from "react";
import { Card, Grid, Text, type GridGap } from "@plugmatica/ui-kit";

const gapOptions: { value: GridGap; token: string }[] = [
  { value: "none", token: "0" },
  { value: "sm", token: "--pm-space-3" },
  { value: "md", token: "--pm-space-4" },
  { value: "lg", token: "--pm-space-6" },
  { value: "xl", token: "--pm-space-8" },
];

export default function GridGapsDemo() {
  const [gap, setGap] = React.useState<GridGap>("md");
  const fieldId = React.useId();
  const gridId = React.useId();
  const selected = gapOptions.find((option) => option.value === gap)!;

  return (
    <section className="grid gap-3" aria-label="Grid spacing tokens">
      <label htmlFor={fieldId} className="flex flex-wrap items-center gap-2 text-sm">
        Gap preset
        <select
          id={fieldId}
          value={gap}
          onChange={(event) => setGap(event.currentTarget.value as GridGap)}
          aria-controls={gridId}
          className="rounded border bg-background px-2 py-1"
        >
          {gapOptions.map((option) => <option key={option.value} value={option.value}>{option.value}</option>)}
        </select>
      </label>
      <Text color="muted">The <code>{gap}</code> preset uses <code>{selected.token}</code> for both row and column gaps.</Text>
      <Grid id={gridId} cols={3} gap={gap} aria-label={`Grid with ${gap} spacing`}>
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="flex min-w-0 items-center justify-center p-3 bg-muted/50">
            {index + 1}
          </Card>
        ))}
      </Grid>
    </section>
  );
}
