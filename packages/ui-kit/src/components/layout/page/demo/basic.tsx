import * as React from "react";
import { Button, Card, Grid, Page, PageHeader } from "@plugmatica/ui-kit";

const reports = {
  current: { customers: "1,284", newCustomers: 48, attention: 12, activity: "12 account notes and 4 status changes" },
  previous: { customers: "1,236", newCustomers: 35, attention: 9, activity: "8 account notes and 2 status changes" },
} as const;

type Period = keyof typeof reports;

/** A real local reporting-period switch inside a semantic page composition. */
export default function BasicPageDemo() {
  const [period, setPeriod] = React.useState<Period>("current");
  const [showActivity, setShowActivity] = React.useState(false);
  const periodId = React.useId();
  const report = reports[period];

  return (
    <Page role="region" aria-label="Customer overview example">
      <PageHeader
        title="Customer overview"
        description="A sample view of account activity and health. Figures are local demo data."
      />

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={periodId}>Reporting period</label>
        <select
          id={periodId}
          value={period}
          onChange={(event) => setPeriod(event.currentTarget.value as Period)}
          className="rounded border bg-background px-2 py-1 text-sm"
        >
          <option value="current">This month</option>
          <option value="previous">Last month</option>
        </select>
      </div>

      <Grid layout="auto-fit" gap="md">
        <Card title="Active customers">{report.customers}</Card>
        <Card title={period === "current" ? "New this month" : "New last month"}>{report.newCustomers}</Card>
        <Card title="Needs attention">{report.attention}</Card>
      </Grid>

      <Card title="Recent activity">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setShowActivity((value) => !value)}
          aria-expanded={showActivity}
        >
          {showActivity ? "Hide activity" : "Show activity"}
        </Button>
        {showActivity ? (
          <p className="mt-2" role="status">
            {report.activity} in {period === "current" ? "this" : "last"} month.
          </p>
        ) : null}
      </Card>
    </Page>
  );
}
