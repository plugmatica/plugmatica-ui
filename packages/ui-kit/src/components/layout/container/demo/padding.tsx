import { Container, type ContainerPadding } from "@plugmatica/ui-kit";
import * as React from "react";

const paddingPresets: ContainerPadding[] = ["none", "sm", "md", "lg"];

export default function ContainerPaddingDemo() {
  const [padding, setPadding] = React.useState<ContainerPadding>("md");
  const selectId = React.useId();
  const previewId = React.useId();
  return (
    <section className="grid gap-3" aria-label="Vertical padding preview">
      <label className="flex flex-wrap items-center gap-2 text-sm" htmlFor={selectId}>
        Vertical padding
        <select
          id={selectId}
          className="rounded border bg-background px-2 py-1"
          value={padding}
          onChange={(event) => setPadding(event.currentTarget.value as ContainerPadding)}
          aria-controls={previewId}
        >
          {paddingPresets.map((preset) => <option key={preset} value={preset}>{preset}</option>)}
        </select>
      </label>
      <div className="rounded bg-muted/40 py-2">
        <Container
          id={previewId}
          size="sm"
          padding={padding}
          className="rounded border border-primary/40 bg-primary/10"
        >
          <div className="rounded border bg-background px-3 py-2 text-sm">
            The outer tinted band shows the Container's vertical padding.
          </div>
        </Container>
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        Active vertical preset: {padding}. Horizontal gutters do not change with this prop.
        The default sm and md presets currently share the same spacing token.
      </p>
    </section>
  );
}
