import { Typography, Stack, Checkbox, Panel } from "@plugmatica/ui-kit";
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
    <Stack gap="md">
      <Typography.Text as="p">
        Close retains the heading and exposes Open. Both controls pass through
        the same operation lifecycle.
      </Typography.Text>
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
          <Typography.Text as="p">Contextual activity content.</Typography.Text>
        </Panel>
      </DemoExtensionHost>
      <Typography.Text as="p" role="status">
        {status}
      </Typography.Text>
    </Stack>
  );
}
