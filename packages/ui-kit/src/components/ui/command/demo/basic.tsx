import * as React from "react";
import {
  Command,
  type CommandGroupProp,
  Card,
  Icon,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const App = () => {
  const [chosen, setChosen] = React.useState("None");
  const item = (
    label: string,
    icon: React.ReactNode,
    shortcut: string,
    destructive = false,
  ) => ({
    label,
    icon,
    shortcut,
    variant: destructive ? ("destructive" as const) : ("default" as const),
    onSelect: () => setChosen(label),
  });
  const groups: CommandGroupProp[] = [
    {
      heading: "Suggestions",
      items: [
        item("Calendar", <Icon name="Calendar" />, "⌘C"),
        item("Search Emoji", <Icon name="Smile" />, "⌘E"),
        item("Calculator", <Icon name="Calculator" />, "⌘K"),
      ],
    },
    {
      heading: "Settings",
      items: [
        item("Profile", <Icon name="User" />, "⌘P"),
        item("Billing", <Icon name="CreditCard" />, "⌘B"),
        item("Settings", <Icon name="Settings" />, "⌘S"),
        item("Delete Account", <Icon name="Trash2" />, "⌘⇧D", true),
      ],
    },
  ];
  return (
    <Stack width={448} gap="md">
      <Card variant="outline" contentInset="none">
        <Command placeholder="Search local actions..." groups={groups} />
      </Card>
      <Typography.Text as="p" role="status" aria-live="polite">
        Last selected action: {chosen}. This demo does not execute account
        changes.
      </Typography.Text>
    </Stack>
  );
};
export default App;
