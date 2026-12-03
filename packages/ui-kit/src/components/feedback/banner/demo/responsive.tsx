import { Banner, Button, Stack, Typography, Slider } from "@plugmatica/ui-kit";
import * as React from "react";

/** Adjustable *container* width. The viewport need not change. */
export default function BannerResponsiveDemo() {
  const [width, setWidth] = React.useState(280);
  const [visible, setVisible] = React.useState(true);
  const [reviewed, setReviewed] = React.useState(false);
  const widthControlId = React.useId();

  return (
    <Stack gap="md">
      <Typography.Text id={widthControlId} weight="medium" size="sm">
        Banner container width
      </Typography.Text>
      <Slider
        aria-labelledby={widthControlId}
        value={[width]}
        min={240}
        max={720}
        step={20}
        onValueChange={([value]) => setWidth(value)}
      />
      <Typography.Text size="sm" color="muted">
        {width} px
      </Typography.Text>
      {visible ? (
        <Stack width={width} shrink>
          <Banner
            variant="info"
            title="Connection configuration changed"
            description="Review the example endpoint before publishing a production configuration."
            action={
              <Button
                size="sm"
                variant="outlined"
                onClick={() => setReviewed((value) => !value)}
              >
                {reviewed ? "Hide review" : "Review configuration"}
              </Button>
            }
            onClose={() => setVisible(false)}
          />
        </Stack>
      ) : (
        <Stack direction="row">
          <Button size="sm" onClick={() => setVisible(true)}>
            Show banner again
          </Button>
        </Stack>
      )}
      {reviewed && visible && (
        <Typography.Text as="p" role="status">
          Sample endpoint: https://example.invalid/api (no request is made).
        </Typography.Text>
      )}
    </Stack>
  );
}
