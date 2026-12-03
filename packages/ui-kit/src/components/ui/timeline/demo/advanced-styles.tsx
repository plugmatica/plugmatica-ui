import { Icon, Typography, Stack, Timeline } from "@plugmatica/ui-kit";
import { subMinutes } from "date-fns";

const events = [
  {
    id: 1,
    status: "success" as const,
    markerSize: "lg" as const,
    marker: <Icon name="CheckCircle2" tone="success" size={24} />,
    title: "Deployment Successful",
    description: "Production environment updated.",
    timestamp: subMinutes(new Date(), 5).toISOString(),
    isExpandable: true,
    content: (
      <Typography.Text as="p" size="sm">
        All services are healthy and monitoring is active.
      </Typography.Text>
    ),
  },
  {
    id: 2,
    status: "warning" as const,
    markerSize: "md" as const,
    marker: <Icon name="AlertCircle" tone="warning" size={20} />,
    title: "Latency Spike",
    description: "Increased response times in EU region.",
    timestamp: subMinutes(new Date(), 30).toISOString(),
  },
  {
    id: 3,
    status: "error" as const,
    markerSize: "sm" as const,
    marker: <Icon name="XCircle" tone="danger" size={16} />,
    title: "API Error",
    description: "Database connection timeout.",
    timestamp: subMinutes(new Date(), 60).toISOString(),
  },
  {
    id: 4,
    status: "info" as const,
    title: "System Maintenance",
    description: "Scheduled backup in progress.",
    timestamp: subMinutes(new Date(), 120).toISOString(),
  },
];

const App = () => (
  <Stack gap="xl" padding="xl" width={896}>
    <Stack gap="sm">
      <Typography.Text as="h3" size="lg" weight="bold">
        Alternating Layout (Dashed Line)
      </Typography.Text>
      <Timeline
        events={events}
        layout="alternate"
        lineStyle="dashed"
        relativeTime={true}
      />
    </Stack>

    <Stack gap="sm">
      <Typography.Text as="h3" size="lg" weight="bold">
        Standard Layout (Dotted Line)
      </Typography.Text>
      <Typography.Text as="p" size="sm" color="muted">
        Compare the dotted connector and fixed timestamps with the alternating
        activity feed above.
      </Typography.Text>
      <Timeline events={events} lineStyle="dotted" relativeTime={false} />
    </Stack>
  </Stack>
);

export default App;
