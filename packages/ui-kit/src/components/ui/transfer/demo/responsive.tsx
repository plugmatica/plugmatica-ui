import { Button, Transfer, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const permissions = [
  { key: "create", title: "Create and update customers" },
  { key: "delete", title: "Delete customers" },
  { key: "manage", title: "Manage customer documents" },
  { key: "read", title: "Read customer records" },
];

export default function TransferResponsiveDemo() {
  const [narrow, setNarrow] = React.useState(true);
  return (
    <Stack shrink gap="md">
      <Stack direction="row" wrap>
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setNarrow((value) => !value)}
        >
          {narrow ? "Show wide container" : "Show narrow container"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {narrow ? "Narrow" : "Wide"} container; the arrow controls point down/up
        when the panels stack.
      </Typography.Text>
      <Stack width={narrow ? 380 : 760} shrink>
        <Transfer
          dataSource={permissions}
          defaultValue={["read"]}
          titles={["Available", "Assigned"]}
        />
      </Stack>
    </Stack>
  );
}
