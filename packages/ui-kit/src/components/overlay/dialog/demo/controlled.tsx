import { Button, Dialog, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ControlledDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [preview, setPreview] = React.useState(false);
  const [outcome, setOutcome] = React.useState("No decision recorded");

  return (
    <Stack gap="sm" align="start">
      <Button
        onClick={() => {
          setPreview(false);
          setOpen(true);
        }}
      >
        Open controlled dialog
      </Button>
      <Typography.Text color="muted" role="status">
        {outcome}
      </Typography.Text>
      <Dialog
        extension="dialog-demo.controlled"
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title="Controlled decision"
        description="The parent controls opening, previewing and confirming."
        closeButtonLabel="Close controlled dialog"
        actions={[
          { key: "cancel" },
          { key: "preview", label: "Preview", variant: "outlined" },
          { key: "confirm", label: "Confirm", color: "primary" },
        ]}
        onAction={({ key }) => {
          if (key === "preview") setPreview(true);
          if (key === "confirm") {
            setOutcome("Decision confirmed locally");
            setOpen(false);
          }
        }}
      >
        <Stack gap="sm" align="stretch">
          <Typography.Text color="muted">
            Preview does not dismiss the dialog.
          </Typography.Text>
          {preview && (
            <Typography.Text role="status">
              Draft preview ready: 3 changes will be reviewed (sample data).
            </Typography.Text>
          )}
        </Stack>
      </Dialog>
    </Stack>
  );
}
