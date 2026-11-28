import { Checkbox, Panel } from "@plugmatica/ui-kit";
import { useMemo, useState } from "react";
import {
  DemoExtensionHost,
  type DemoExtensionRuntime,
} from "../../../../demo-support/DemoExtensionHost";
export default function PanelControlledOpenDemo() {
  const [open, setOpen] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [status, setStatus] = useState("");
  const runtime = useMemo<DemoExtensionRuntime>(
    () => ({
      runOperation: async ({ operation, payload, execute }) => {
        if (blocked && operation === "close") {
          setStatus("Close cancelled by the preview extension.");
          return { status: "cancelled", execution: "none", result: undefined };
        }
        const result = await execute(payload);
        setStatus(`Completed ${operation}.`);
        return { status: "completed", execution: "owner", result };
      },
    }),
    [blocked],
  );
  return (
    <div className="space-y-3">
      <p>
        Close retains the heading and exposes Open. Both controls pass through
        the same operation lifecycle.
      </p>
      <Checkbox
        checked={blocked}
        onCheckedChange={(checked) => setBlocked(checked === true)}
        label="Prevent close in extension hook"
      />
      <DemoExtensionHost surface="panel" runtime={runtime}>
        <Panel
          extension="activity"
          title="Activity"
          open={open}
          onOpenChange={setOpen}
        >
          <p>Contextual activity content.</p>
        </Panel>
      </DemoExtensionHost>
      <p role="status">{status}</p>
    </div>
  );
}
