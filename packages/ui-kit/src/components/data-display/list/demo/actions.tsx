import { Stack, Typography, Badge, Icons, List } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ListActionsDemo() {
  const [message, setMessage] = React.useState("Choose a row action.");
  return (
    <Stack gap="sm">
      <List
        aria-label="Plugin releases"
        items={[
          {
            id: "customers",
            title: "Customer Accounts",
            description: "plugmatica.customer-accounts · 1.0.0",
            metadata: <Badge variant="success">Active</Badge>,
            actions: [
              {
                key: "open",
                label: "Open",
                variant: "outlined",
                trailing: <Icons.ArrowRight aria-hidden="true" />,
              },
              { key: "inspect", label: "Inspect", variant: "text" },
            ],
          },
          {
            id: "locked",
            title: "Legacy connector",
            description: "Administrator access required",
            disabled: true,
            actions: [{ key: "open", label: "Open", variant: "outlined" }],
          },
        ]}
        onAction={(item, action) =>
          setMessage(`${action.label}: ${item.title} (local only)`)
        }
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {message}
      </Typography.Text>
    </Stack>
  );
}
