import { Stack, Typography, Button, Tabs } from "@plugmatica/ui-kit";
import { useState } from "react";

const items = [
  {
    value: "overview",
    label: "Overview",
    content: <Typography.Text as="p">Local customer summary.</Typography.Text>,
  },
  {
    value: "activity",
    label: "Activity",
    content: (
      <Typography.Text as="p">
        Recent activity for this demo customer.
      </Typography.Text>
    ),
  },
];

export default function TabsControlledDemo() {
  const [value, setValue] = useState("overview");

  return (
    <Stack width={512} gap="md">
      <Tabs
        extension="customer.detail.related"
        items={items}
        value={value}
        onValueChange={setValue}
        tabListAriaLabel="Customer detail sections"
      />
      <Stack direction="row" align="center" wrap gap="md">
        <Button
          variant="outlined"
          size="sm"
          onClick={() =>
            setValue(value === "overview" ? "activity" : "overview")
          }
        >
          Switch section externally
        </Button>
        <Typography.Text
          as="p"
          role="status"
          aria-live="polite"
          size="sm"
          color="muted"
        >
          Controlled value: {value}
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
