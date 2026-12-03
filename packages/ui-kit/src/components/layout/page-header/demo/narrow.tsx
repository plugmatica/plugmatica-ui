import * as React from "react";
import { Typography, Slider, PageHeader, Stack } from "@plugmatica/ui-kit";

/** The resizable wrapper is demo-only; PageHeader responds to its container. */
export default function PageHeaderNarrowDemo() {
  const [previewWidth, setPreviewWidth] = React.useState(305);

  return (
    <Stack align="stretch" gap="sm">
      <Typography.Text size="sm">
        Preview container width: {previewWidth} px
      </Typography.Text>
      <Slider
        aria-label="Preview container width"
        min={260}
        max={760}
        step={5}
        value={[previewWidth]}
        onValueChange={([value]) => setPreviewWidth(value)}
      />
      <Stack width={previewWidth} shrink>
        <PageHeader
          title="Customer import"
          description="Resize this preview to see actions wrap and then stack within the header's own container."
          actions={[
            {
              key: "compact",
              label: "Use compact preview",
              variant: "outlined",
            },
            {
              key: "expanded",
              label: "Use expanded preview",
              color: "primary",
            },
          ]}
          onAction={(action) =>
            setPreviewWidth(action.key === "compact" ? 305 : 760)
          }
        />
      </Stack>
      <Typography.Text as="p" role="status">
        The sample wrapper is {previewWidth} px wide (capped by available
        space).
      </Typography.Text>
    </Stack>
  );
}
