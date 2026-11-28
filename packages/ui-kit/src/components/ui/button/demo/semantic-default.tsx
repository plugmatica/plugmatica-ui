import { Button } from "@plugmatica/ui-kit";
import * as React from "react";
import { DemoExtensionHost } from "../../../../demo-support/DemoExtensionHost";

const runtime = {
  renderUi: ({ point }: { point: string }) =>
    point === "content.after" ? (
      <span aria-label="Extension badge"> + Audit</span>
    ) : null,
};

export default function ButtonSemanticDefaultDemo() {
  const [plainCount, setPlainCount] = React.useState(0);
  const [extendedCount, setExtendedCount] = React.useState(0);

  return (
    <div className="space-y-3">
      <p>
        Button is always the Plugmatica action component. The same public API
        works normally when no runtime contribution is present and becomes
        extension-aware automatically when compiler/runtime context exists.
      </p>
      <div className="flex gap-2">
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
      </div>
      <p role="status">
        Local: {plainCount}; extension-aware: {extendedCount}.
      </p>
    </div>
  );
}
