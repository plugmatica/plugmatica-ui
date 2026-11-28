import { Timeline } from "@plugmatica/ui-kit";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { subMinutes } from "date-fns";

const events = [
  {
    id: 1,
    status: "success" as const,
    markerSize: "lg" as const,
    marker: <CheckCircle2 className="text-success" size={24} />,
    title: "Deployment Successful",
    description: "Production environment updated.",
    timestamp: subMinutes(new Date(), 5).toISOString(),
    isExpandable: true,
    content: (
      <p className="mt-2 text-sm">
        All services are healthy and monitoring is active.
      </p>
    ),
  },
  {
    id: 2,
    status: "warning" as const,
    markerSize: "md" as const,
    marker: <AlertCircle className="text-warning" size={20} />,
    title: "Latency Spike",
    description: "Increased response times in EU region.",
    timestamp: subMinutes(new Date(), 30).toISOString(),
  },
  {
    id: 3,
    status: "error" as const,
    markerSize: "sm" as const,
    marker: <XCircle className="text-destructive" size={16} />,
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
  <div className="p-8 flex flex-col gap-12 max-w-4xl mx-auto">
    <section>
      <h3 className="text-lg font-bold mb-4">
        Alternating Layout (Dashed Line)
      </h3>
      <Timeline
        events={events}
        layout="alternate"
        lineStyle="dashed"
        relativeTime={true}
      />
    </section>

    <section>
      <h3 className="text-lg font-bold mb-4">Standard Layout (Dotted Line)</h3>
      <p className="text-sm text-muted-foreground mb-4">Compare the dotted connector and fixed timestamps with the alternating activity feed above.</p>
      <Timeline events={events} lineStyle="dotted" relativeTime={false} />
    </section>
  </div>
);

export default App;
