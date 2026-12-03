import { Stack, Timeline } from "@plugmatica/ui-kit";
import type * as React from "react";

const events = [
  {
    id: 1,
    title: "Project Kickoff",
    description: "Initial meeting with the stakeholders.",
    timestamp: "Oct 12, 2023",
  },
  {
    id: 2,
    title: "Design Phase",
    description: "Finalizing the UI/UX designs.",
    timestamp: "Oct 20, 2023",
  },
  {
    id: 3,
    title: "Development Started",
    description: "Core features implementation underway.",
    timestamp: "Nov 05, 2023",
  },
];

const App: React.FC = () => (
  <Stack gap="sm" padding="lg">
    <Timeline events={events} />
  </Stack>
);

export default App;
