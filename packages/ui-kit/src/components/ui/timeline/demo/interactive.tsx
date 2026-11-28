import { Timeline, Button, type TimelineEvent } from "@plugmatica/ui-kit";
import * as React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

const events: TimelineEvent[] = [
  {
    id: 1,
    marker: <CheckCircle2 className="text-success" size={20} />,
    status: "success",
    title: "Build Successful",
    description: "All tests passed and build completed.",
    timestamp: "2 mins ago",
    isExpandable: true,
    content: (
      <div className="bg-muted p-2 rounded text-xs font-mono">
        [INFO] Build started...
        <br />
        [INFO] Running tests...
        <br />
        [INFO] Tests passed.
        <br />
        [INFO] Build successful.
      </div>
    ),
  },
  {
    id: 2,
    marker: <AlertCircle className="text-warning" size={20} />,
    status: "warning",
    title: "Deployment Warning",
    description: "High CPU usage detected during rollout.",
    timestamp: "10 mins ago",
    isExpandable: true,
    defaultExpanded: true,
    content: (
      <p className="text-sm text-muted-foreground">
        The deployment was successful, but we noticed a spike in resource
        consumption. Monitoring is active.
      </p>
    ),
  },
  {
    id: 3,
    marker: <Info className="text-info" size={20} />,
    status: "info",
    title: "New Plugin Installed",
    description: "Standard WASM runtime plugin added.",
    timestamp: "1 hour ago",
    actionLabel: "Open plugin details",
  },
];

const App: React.FC = () => {
  const [selected, setSelected] = React.useState<TimelineEvent | null>(null);
  return (
    <div className="p-4 max-w-md">
      <Timeline
        events={events.map((event) =>
          event.id === 3 ? { ...event, onClick: setSelected } : event,
        )}
      />
      {selected ? (
        <section aria-label="Plugin details" className="mt-3 border rounded-md p-3" role="status">
          <h3>{selected.title}</h3>
          <p>{selected.description}</p>
          <Button size="sm" variant="outlined" onClick={() => setSelected(null)}>Close details</Button>
        </section>
      ) : <p className="text-sm text-muted-foreground mt-3">Expand build logs or open plugin details using the event action buttons.</p>}
    </div>
  );
};

export default App;
