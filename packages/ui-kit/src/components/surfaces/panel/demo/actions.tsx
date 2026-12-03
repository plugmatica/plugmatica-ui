import { Typography, Stack, List, Button, Panel } from "@plugmatica/ui-kit";
import * as React from "react";
export default function ActivityPanelDemo() {
  const [events, setEvents] = React.useState([
    "Customer created",
    "Contact verified",
  ]);
  const [history, setHistory] = React.useState(false);
  return (
    <Panel
      title="Customer activity"
      actions={
        <Button
          onClick={() =>
            setEvents((items) => [
              ...items,
              `Refresh ${items.length - 1}: customer synchronized`,
            ])
          }
        >
          Refresh
        </Button>
      }
      footer={
        <Button
          variant="outlined"
          onClick={() => setHistory((value) => !value)}
        >
          {history ? "Recent events" : "Open history"}
        </Button>
      }
    >
      <Stack gap="sm">
        <Typography.Text as="p" role="status">
          {events.length} recorded events.
        </Typography.Text>
        <List
          items={(history ? events : events.slice(-2)).map((event) => ({
            id: event,
            title: event,
          }))}
        />
      </Stack>
    </Panel>
  );
}
