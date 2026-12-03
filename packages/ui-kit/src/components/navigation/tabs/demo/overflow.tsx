import { Stack, Typography, Button, Tabs } from "@plugmatica/ui-kit";
import { useState } from "react";

const items = [
  {
    value: "overview",
    label: "Overview",
    content: <Typography.Text as="p">Overview is selected.</Typography.Text>,
  },
  {
    value: "configuration",
    label: "Extended configuration",
    content: (
      <Typography.Text as="p">Configuration is selected.</Typography.Text>
    ),
  },
  {
    value: "permissions",
    label: "Permissions and access",
    content: (
      <Typography.Text as="p">Permissions are selected.</Typography.Text>
    ),
  },
  {
    value: "notifications",
    label: "Notification preferences",
    content: (
      <Typography.Text as="p">Notifications are selected.</Typography.Text>
    ),
  },
];

export default function TabsOverflowDemo() {
  const [narrow, setNarrow] = useState(true);
  const [value, setValue] = useState("overview");
  const [rtl, setRtl] = useState(false);

  return (
    <Stack gap="md">
      <Stack direction="row" wrap gap="sm">
        <Button
          variant="outlined"
          size="sm"
          aria-pressed={narrow}
          onClick={() => setNarrow((current) => !current)}
        >
          {narrow ? "Expand preview" : "Constrain preview"}
        </Button>
        <Button
          variant="outlined"
          size="sm"
          aria-pressed={rtl}
          onClick={() => setRtl((current) => !current)}
        >
          {rtl ? "Use LTR" : "Use RTL"}
        </Button>
      </Stack>
      <Stack dir={rtl ? "rtl" : "ltr"} width={narrow ? 256 : "100%"} shrink>
        <Tabs
          items={items}
          value={value}
          onValueChange={setValue}
          tabListAriaLabel="Scrollable application sections"
        />
      </Stack>
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        Selected: {value}. Use scroll arrows or More tabs to reach later
        sections. Scrolling alone does not change the selection.
      </Typography.Text>
    </Stack>
  );
}
