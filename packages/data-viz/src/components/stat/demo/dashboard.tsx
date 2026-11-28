import { ColumnChart, DonutChart, LineChart, Stat } from "@plugmatica/data-viz";
import { Card, Grid } from "@plugmatica/ui-kit";

const trend = [
  { month: "Jan", cases: 82000 },
  { month: "Feb", cases: 91000 },
  { month: "Mar", cases: 97000 },
  { month: "Apr", cases: 103000 },
  { month: "May", cases: 108000 },
];
const sites = [
  { site: "North Hub", loads: 82 },
  { site: "Central Hub", loads: 64 },
  { site: "South Hub", loads: 39 },
];
const status = [
  { status: "On time", loads: 78 },
  { status: "At risk", loads: 14 },
  { status: "Late", loads: 8 },
];

export default function DataVizDashboardDemo() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Grid layout="auto-fit" minItemWidth="13rem" gap="lg">
        <Stat
          label="Cases today"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Across all sites"
          trend={{
            value: 7.2,
            format: { type: "percent" },
            direction: "up",
            tone: "success",
            label: "vs yesterday",
          }}
          variant="panel"
        />
        <Stat
          label="On-time"
          value={96.8}
          format={{ type: "percent" }}
          supportingText="Against 97% SLA"
          status={{ label: "Near target", tone: "warning" }}
          meta="Target 97%"
          tone="success"
          variant="panel"
          accent
        />
        <Stat
          label="Average dwell"
          value={43}
          format={{ type: "duration", unit: "minute" }}
          supportingText="Gate to release"
          trend={{
            value: -5,
            format: { type: "duration", unit: "minute" },
            direction: "down",
            tone: "success",
            label: "vs yesterday",
          }}
          tone="warning"
          variant="panel"
        />
      </Grid>
      <Card title="Monthly throughput">
        <LineChart
          label="Monthly throughput"
          description="Case volume for the current year."
          data={trend}
          height={240}
          x={{ field: "month", label: "Month" }}
          y={{
            label: "Cases",
            includeZero: false,
            format: { type: "integer", notation: "compact" },
          }}
          series={[
            {
              field: "cases",
              label: "Cases",
              format: { type: "integer", notation: "compact" },
            },
          ]}
        />
      </Card>
      <Grid layout="auto-fit" minItemWidth="20rem" gap="lg">
        <Card title="Loads by site">
          <ColumnChart
            label="Loads by site"
            description="Current load count by operating site."
            data={sites}
            height={240}
            x={{ field: "site", label: "Site" }}
            y={{ label: "Loads", min: 0 }}
            series={[{ field: "loads", label: "Loads" }]}
          />
        </Card>
        <Card title="Delivery status">
          <DonutChart
            label="Delivery status"
            description="Current delivery status composition."
            data={status}
            height={240}
            categoryField="status"
            valueField="loads"
            labels="percent"
          />
        </Card>
      </Grid>
    </div>
  );
}
