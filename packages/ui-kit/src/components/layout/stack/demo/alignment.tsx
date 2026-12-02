import * as React from "react";
import { Badge, Stack, type StackAlign, type StackJustify } from "@plugmatica/ui-kit";

export default function StackAlignmentDemo() {
  const [align, setAlign] = React.useState<StackAlign>("center");
  const [justify, setJustify] = React.useState<StackJustify>("between");

  return (
    <Stack align="stretch" gap="md" className="w-full max-w-lg">
      <Stack direction="row" gap="md" wrap>
        <label className="flex flex-col gap-1 text-sm" htmlFor="stack-align-demo">
          Cross axis (align)
          <select
            id="stack-align-demo"
            className="rounded-md border bg-background p-2"
            value={align}
            onChange={(event) => setAlign(event.target.value as StackAlign)}
          >
            {(["start", "center", "end", "stretch", "baseline"] as const).map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm" htmlFor="stack-justify-demo">
          Main axis (justify)
          <select
            id="stack-justify-demo"
            className="rounded-md border bg-background p-2"
            value={justify}
            onChange={(event) => setJustify(event.target.value as StackJustify)}
          >
            {(["start", "center", "end", "between", "around", "evenly"] as const).map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
      </Stack>
      <Stack direction="row" gap="sm" align={align} justify={justify} className="min-h-32 rounded-md border border-dashed p-3">
        <Badge>Short</Badge>
        <span className="rounded bg-muted px-2 py-3 text-sm">Taller label</span>
        <Badge variant="secondary">Third</Badge>
      </Stack>
      <p className="text-sm text-muted-foreground" role="status">
        Row: align="{align}", justify="{justify}". For columns, justify controls vertical spacing.
      </p>
    </Stack>
  );
}
