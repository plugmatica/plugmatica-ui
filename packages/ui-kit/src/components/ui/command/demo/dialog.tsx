import {
  Button,
  CommandDialog,
  Icon,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [open, setOpen] = React.useState(false);
  const [chosen, setChosen] = React.useState("None");
  React.useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, []);
  const choice = (label: string, icon: React.ReactNode) => ({
    label,
    icon,
    onSelect: () => {
      setChosen(label);
      setOpen(false);
    },
  });
  const groups = [
    {
      heading: "Suggestions",
      items: [
        choice("Calendar", <Icon name="Calendar" />),
        choice("Search Emoji", <Icon name="Smile" />),
        choice("Calculator", <Icon name="Calculator" />),
      ],
    },
    {
      heading: "Settings",
      items: [
        choice("Profile", <Icon name="User" />),
        choice("Billing", <Icon name="CreditCard" />),
        choice("Settings", <Icon name="Settings" />),
      ],
    },
  ];
  return (
    <Stack align="start" gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Use Ctrl+K or ⌘K to open the command dialog; Escape closes it.
      </Typography.Text>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <Typography.Text as="p" role="status" aria-live="polite">
        Last selected command: {chosen}. Navigation is simulated locally.
      </Typography.Text>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        accessibleTitle="Search commands"
        placeholder="Type a command or search..."
        groups={groups}
      />
    </Stack>
  );
};
export default App;
