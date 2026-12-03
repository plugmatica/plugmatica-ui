import { Button, Transfer, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const modules = [
  { key: "home", title: "Home" },
  { key: "reports", title: "Reports" },
  { key: "admin", title: "Administration" },
];

export default function TransferDisabledDemo() {
  const [locked, setLocked] = React.useState(true);
  const [enabled, setEnabled] = React.useState(["home"]);
  return (
    <Stack shrink gap="md">
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setLocked((value) => !value)}
        >
          {locked ? "Unlock editing" : "Lock editing"}
        </Button>
      </Stack>
      <Transfer
        dataSource={modules}
        disabled={locked}
        value={enabled}
        onValueChange={setEnabled}
        titles={["Available", "Enabled"]}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {locked
          ? "All checkboxes and transfer actions are disabled."
          : "Editing enabled; select a module to transfer it."}
      </Typography.Text>
    </Stack>
  );
}
