import { Button, Dialog, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [outcome, setOutcome] = React.useState("Not published in this demo");
  return (
    <Stack align="start" gap="sm">
      <Dialog
        extension="dialog-demo.publish"
        open={open}
        onOpenChange={setOpen}
        title="Publish workflow?"
        description="Publishing creates a new workflow version after validation."
        trigger={<Button variant="outlined">Publish workflow</Button>}
        actions={[
          { key: "cancel" },
          { key: "publish", label: "Publish", color: "primary" },
        ]}
        onAction={({ key }) => {
          if (key === "publish") {
            setOutcome("Workflow published locally (demo only)");
            setOpen(false);
          }
        }}
      />
      <Typography.Text color="muted" role="status">
        {outcome}
      </Typography.Text>
    </Stack>
  );
}
