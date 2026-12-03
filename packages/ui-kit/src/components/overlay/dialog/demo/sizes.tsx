import {
  Button,
  Dialog,
  Stack,
  Typography,
  type DialogSize,
} from "@plugmatica/ui-kit";
import * as React from "react";

function SizeExample({ size }: { size: DialogSize }) {
  const [open, setOpen] = React.useState(false);
  const [lastAction, setLastAction] = React.useState("");
  return (
    <Stack gap="xs" align="start">
      <Dialog
        extension="dialog-demo.size"
        instanceKey={size}
        open={open}
        onOpenChange={setOpen}
        size={size}
        title={`${size.toUpperCase()} dialog`}
        description="This width preset still fits a narrow viewport."
        trigger={<Button variant="outlined">Open {size}</Button>}
        actions={[{ key: "continue", label: "Continue", color: "primary" }]}
        onAction={({ key }) => {
          if (key === "continue") {
            setLastAction(`${size} dialog completed locally`);
            setOpen(false);
          }
        }}
      >
        <Typography.Text color="muted">
          Choose the size for a blocking decision. Persistent editing belongs in
          Sheet.
        </Typography.Text>
      </Dialog>
      {lastAction && (
        <Typography.Text role="status" color="muted">
          {lastAction}
        </Typography.Text>
      )}
    </Stack>
  );
}

export default function DialogSizesDemo() {
  return (
    <Stack direction="row" gap="sm" wrap>
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <SizeExample key={size} size={size} />
      ))}
    </Stack>
  );
}
