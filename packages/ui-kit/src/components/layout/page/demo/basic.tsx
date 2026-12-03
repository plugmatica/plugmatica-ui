import * as React from "react";
import {
  Stack,
  Typography,
  Select,
  Button,
  Card,
  Grid,
  Page,
  PageHeader,
} from "@plugmatica/ui-kit";

const reports = {
  current: {
    customers: "1,284",
    newCustomers: 48,
    attention: 12,
    activity: "12 account notes and 4 status changes",
  },
  previous: {
    customers: "1,236",
    newCustomers: 35,
    attention: 9,
    activity: "8 account notes and 2 status changes",
  },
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

      <Stack direction="row" align="center" gap="sm" wrap>
        <Typography.Text as="label" htmlFor={periodId} size="sm">
          Reporting period
        </Typography.Text>
        <Stack width={224}>
          <Select
            value={period}
            onValueChange={(value) => setPeriod(value as Period)}
            triggerProps={{ id: periodId }}
            options={[
              { value: "current", label: "This month" },
              { value: "previous", label: "Last month" },
            ]}
          />
        </Stack>
      </Stack>

      <Grid layout="auto-fit" gap="md">
        <Card title="Active customers">{report.customers}</Card>
        <Card
          title={period === "current" ? "New this month" : "New last month"}
        >
          {report.newCustomers}
        </Card>
        <Card title="Needs attention">{report.attention}</Card>
      </Grid>

      <Card title="Recent activity">
        <Stack gap="sm" align="start">
          <Button
            type="button"
            variant="outlined"
            onClick={() => setShowActivity((value) => !value)}
            aria-expanded={showActivity}
          >
            {showActivity ? "Hide activity" : "Show activity"}
          </Button>
          {showActivity ? (
            <Typography.Text as="p" role="status">
              {report.activity} in {period === "current" ? "this" : "last"}{" "}
              month.
            </Typography.Text>
          ) : null}
        </Stack>
      </Card>
    </Page>
  );
}
