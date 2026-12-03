import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { DemoExtensionHost } from "../../../../demo-support/DemoExtensionHost";

const runtime = {
  renderUi: ({ point }: { point: string }) =>
    point === "content.after" ? (
      <Typography.Text aria-label="Extension badge" color="inherit" size="sm">
        {" "}
        + Audit
      </Typography.Text>
    ) : null,
};

export default function ButtonSemanticDefaultDemo() {
  const [plainCount, setPlainCount] = React.useState(0);
  const [extendedCount, setExtendedCount] = React.useState(0);

  return (
    <Stack gap="md">
      <Typography.Text as="p" size="sm">
        Button is always the Plugmatica action component. The same public API
        works normally when no runtime contribution is present and becomes
        extension-aware automatically when compiler/runtime context exists.
      </Typography.Text>
      <Stack direction="row" wrap gap="sm">
        <Button onClick={() => setPlainCount((value) => value + 1)}>
          Local action
        </Button>
        <DemoExtensionHost surface="action" runtime={runtime}>
          <Button
            extension="preview.save"
            action={() => setExtendedCount((value) => value + 1)}
          >
            Save draft
          </Button>
        </DemoExtensionHost>
      </Stack>
      <Typography.Text as="p" size="sm" role="status">
        Local: {plainCount}; extension-aware: {extendedCount}.
      </Typography.Text>
    </Stack>
  );
}
