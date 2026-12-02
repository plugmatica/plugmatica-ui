import * as React from "react";
import { PageHeader, Stack } from "@plugmatica/ui-kit";

/** The resizable wrapper is demo-only; PageHeader responds to its container. */
export default function PageHeaderNarrowDemo() {
  const [previewWidth, setPreviewWidth] = React.useState(305);
  const widthId = React.useId();

  return (
    <Stack align="stretch" gap="sm">
      <label htmlFor={widthId}>Preview container width: {previewWidth} px</label>
      <input
        id={widthId}
        type="range"
        min={260}
        max={760}
        step={5}
        value={previewWidth}
        onChange={(event) => setPreviewWidth(Number(event.currentTarget.value))}
      />
      <div style={{ width: `${previewWidth}px`, maxWidth: "100%" }}>
        <PageHeader
          title="Customer import"
          description="Resize this preview to see actions wrap and then stack within the header's own container."
          actions={[
            { key: "compact", label: "Use compact preview", variant: "outlined" },
            { key: "expanded", label: "Use expanded preview", color: "primary" },
          ]}
          onAction={(action) => setPreviewWidth(action.key === "compact" ? 305 : 760)}
        />
      </div>
      <p role="status">The sample wrapper is {previewWidth} px wide (capped by available space).</p>
    </Stack>
  );
}
