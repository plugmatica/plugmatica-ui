import { Banner, Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** Adjustable *container* width. The viewport need not change. */
export default function BannerResponsiveDemo() {
  const [width, setWidth] = React.useState(280);
  const [visible, setVisible] = React.useState(true);
  const [reviewed, setReviewed] = React.useState(false);
  const widthControlId = React.useId();

  return (
    <div>
      <label htmlFor={widthControlId}>Banner container width</label>{" "}
      <input
        id={widthControlId}
        type="range"
        min={240}
        max={720}
        step={20}
        value={width}
        onChange={(event) => setWidth(Number(event.target.value))}
      />{" "}
      <output htmlFor={widthControlId}>{width} px</output>
      {visible ? (
        <div style={{ width, maxWidth: "100%" }}>
          <Banner
            variant="info"
            title="Connection configuration changed"
            description="Review the example endpoint before publishing a production configuration."
            action={
              <Button size="sm" variant="outlined" onClick={() => setReviewed((value) => !value)}>
                {reviewed ? "Hide review" : "Review configuration"}
              </Button>
            }
            onClose={() => setVisible(false)}
          />
        </div>
      ) : (
        <Button size="sm" onClick={() => setVisible(true)}>Show banner again</Button>
      )}
      {reviewed && visible && (
        <p role="status">Sample endpoint: https://example.invalid/api (no request is made).</p>
      )}
    </div>
  );
}
