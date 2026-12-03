import { Stack, Typography, Timeline, Button } from "@plugmatica/ui-kit";
import * as React from "react";
import { subDays, subHours } from "date-fns";

const events = [
  {
    id: 1,
    group: "Today",
    title: "Morning Standup",
    description: "Daily team synchronization.",
    timestamp: subHours(new Date(), 2).toISOString(),
  },
  {
    id: 2,
    group: "Today",
    title: "Feature Review",
    description: "Reviewing the new Timeline component.",
    timestamp: subHours(new Date(), 1).toISOString(),
  },
  {
    id: 3,
    group: "Yesterday",
    title: "Sprint Planning",
    description: "Planning tasks for the next sprint.",
    timestamp: subDays(new Date(), 1).toISOString(),
  },
  {
    id: 4,
    group: "October 2023",
    title: "Project Initiation",
    description: "Project scope and goals defined.",
    timestamp: "2023-10-01T10:00:00Z",
  },
];

const App: React.FC = () => {
  const [reverse, setReverse] = React.useState(false);
  return (
    <Stack gap="sm" padding="lg">
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setReverse((value) => !value)}
        >
          {reverse ? "Show newest first" : "Show oldest first"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {reverse ? "Oldest-first" : "Newest-first"} order, grouped by event
        category.
      </Typography.Text>
      <Timeline events={events} groupBy="group" reverse={reverse} />
    </Stack>
  );
};

export default App;
