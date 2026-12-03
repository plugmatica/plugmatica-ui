import * as React from "react";
import {
  Stack,
  Typography,
  Select,
  Button,
  Card,
  Page,
  PageHeader,
} from "@plugmatica/ui-kit";

const sections = {
  inbound: {
    title: "Inbound",
    detail: "Receipts, expected arrivals, and intake exceptions.",
  },
  outbound: {
    title: "Outbound",
    detail: "Despatch workload, carrier readiness, and loading exceptions.",
  },
} as const;

type SectionKey = keyof typeof sections;

/** Page orders direct owner children; this does not simulate third-party extensions. */
export default function PageSectionsDemo() {
  const [first, setFirst] = React.useState<SectionKey>("inbound");
  const [showExceptions, setShowExceptions] = React.useState(true);
  const firstId = React.useId();
  const order: SectionKey[] =
    first === "inbound" ? ["inbound", "outbound"] : ["outbound", "inbound"];

  return (
    <Page role="region" aria-label="Warehouse operations example">
      <PageHeader
        title="Warehouse operations"
        description="Reorder owner sections or hide exceptions without adding layout wrappers."
      />
      <Stack direction="row" align="center" gap="md" wrap>
        <Typography.Text as="label" htmlFor={firstId} size="sm">
          First section
        </Typography.Text>
        <Stack width={224}>
          <Select
            value={first}
            onValueChange={(value) => setFirst(value as SectionKey)}
            triggerProps={{ id: firstId }}
            options={[
              { value: "inbound", label: "Inbound" },
              { value: "outbound", label: "Outbound" },
            ]}
          />
        </Stack>
        <Button
          type="button"
          variant="outlined"
          onClick={() => setShowExceptions((value) => !value)}
        >
          {showExceptions ? "Hide exceptions" : "Show exceptions"}
        </Button>
      </Stack>

      {order.map((key) => (
        <Card key={key} title={sections[key].title}>
          {sections[key].detail}
        </Card>
      ))}
      {showExceptions ? (
        <Card key="exceptions" title="Exceptions">
          Three sample items need review. This section is a direct Page child.
        </Card>
      ) : null}
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Visible owner sections: {showExceptions ? 3 : 2}. First:{" "}
        {sections[first].title}.
      </Typography.Text>
    </Page>
  );
}
