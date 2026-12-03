import { Button, Dialog, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function DestructiveDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);
  return (
    <Stack align="start" gap="sm">
      <Dialog
        extension="dialog-demo.delete-account"
        open={open}
        onOpenChange={setOpen}
        title="Delete sample account?"
        description="This action cannot be undone in a real application."
        trigger={
          <Button color="destructive" disabled={deleted}>
            Delete sample account
          </Button>
        }
        actions={[{ key: "cancel" }, { key: "delete" }]}
        onAction={({ key }) => {
          if (key === "delete") {
            setDeleted(true);
            setOpen(false);
          }
        }}
      >
        <Typography.Text color="muted">
          Confirming changes only this demo's local state. No account or service
          is touched.
        </Typography.Text>
      </Dialog>
      <Typography.Text role="status" color="muted">
        {deleted ? "Sample account deleted locally" : "Sample account active"}
      </Typography.Text>
    </Stack>
  );
}
