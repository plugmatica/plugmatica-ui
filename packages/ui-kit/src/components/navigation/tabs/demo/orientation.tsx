import { Stack, Typography, Tabs } from "@plugmatica/ui-kit";

const items = [
  {
    label: "General",
    value: "general",
    content: (
      <Typography.Text as="p">Language and locale preferences.</Typography.Text>
    ),
  },
  {
    label: "Security",
    value: "security",
    content: (
      <Typography.Text as="p">
        Multi-factor authentication and sign-in policies.
      </Typography.Text>
    ),
  },
  {
    label: "Notification preferences",
    value: "notifications",
    content: (
      <Typography.Text as="p">
        Choose which product events generate notifications.
      </Typography.Text>
    ),
  },
];

export default function TabsOrientationDemo() {
  return (
    <Stack width={672}>
      <Tabs
        items={items}
        defaultValue="general"
        orientation="vertical"
        variant="underline"
        tabListAriaLabel="Settings categories"
      />
    </Stack>
  );
}
