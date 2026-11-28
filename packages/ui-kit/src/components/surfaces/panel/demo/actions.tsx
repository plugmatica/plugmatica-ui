import { Button, Panel } from "@plugmatica/ui-kit";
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
      <p role="status">{events.length} recorded events.</p>
      <ol>
        {(history ? events : events.slice(-2)).map((event, index) => (
          <li key={index}>{event}</li>
        ))}
      </ol>
    </Panel>
  );
}
