import {
  Icon,
  Card,
  Stack,
  Typography,
  Timeline,
  Button,
  type TimelineEvent,
} from "@plugmatica/ui-kit";
import * as React from "react";

const events: TimelineEvent[] = [
  {
    id: 1,
    marker: <Icon name="CheckCircle2" tone="success" size={20} />,
    status: "success",
    title: "Build Successful",
    description: "All tests passed and build completed.",
    timestamp: "2 mins ago",
    isExpandable: true,
    content: (
      <Card variant="outline" density="compact">
        <Stack gap="xs">
          {[
            "Build started...",
            "Running tests...",
            "Tests passed.",
            "Build successful.",
          ].map((line) => (
            <Typography.Text key={line} size="xs">
              [INFO] {line}
            </Typography.Text>
          ))}
        </Stack>
      </Card>
    ),
  },
  {
    id: 2,
    marker: <Icon name="AlertCircle" tone="warning" size={20} />,
    status: "warning",
    title: "Deployment Warning",
    description: "High CPU usage detected during rollout.",
    timestamp: "10 mins ago",
    isExpandable: true,
    defaultExpanded: true,
    content: (
      <Typography.Text as="p" size="sm" color="muted">
        The deployment was successful, but we noticed a spike in resource
        consumption. Monitoring is active.
      </Typography.Text>
    ),
  },
  {
    id: 3,
    marker: <Icon name="Info" tone="info" size={20} />,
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
    <Stack gap="sm" padding="lg" width={448}>
      <Timeline
        events={events.map((event) =>
          event.id === 3 ? { ...event, onClick: setSelected } : event,
        )}
      />
      {selected ? (
        <Card
          aria-label="Plugin details"
          role="status"
          title={selected.title}
          variant="outline"
        >
          <Stack gap="sm">
            <Typography.Text as="p">{selected.description}</Typography.Text>
            <Stack direction="row">
              <Button
                size="sm"
                variant="outlined"
                onClick={() => setSelected(null)}
              >
                Close details
              </Button>
            </Stack>
          </Stack>
        </Card>
      ) : (
        <Typography.Text as="p" size="sm" color="muted">
          Expand build logs or open plugin details using the event action
          buttons.
        </Typography.Text>
      )}
    </Stack>
  );
};

export default App;
