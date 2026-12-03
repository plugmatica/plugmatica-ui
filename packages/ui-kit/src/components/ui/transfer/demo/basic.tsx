import { Transfer, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const modules = Array.from({ length: 20 }, (_, index) => ({
  key: `module-${index + 1}`,
  title: `Module ${index + 1}`,
}));

export default function TransferBasicDemo() {
  const [enabled, setEnabled] = React.useState<string[]>([]);
  return (
    <Stack shrink gap="md">
      <Transfer
        dataSource={modules}
        value={enabled}
        onValueChange={setEnabled}
        titles={["Available modules", "Enabled modules"]}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {enabled.length} of {modules.length} modules enabled. Select a checkbox,
        then use the arrow button between lists.
      </Typography.Text>
    </Stack>
  );
}
