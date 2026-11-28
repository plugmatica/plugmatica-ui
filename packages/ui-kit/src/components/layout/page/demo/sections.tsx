import * as React from "react";
import { Button, Card, Page, PageHeader } from "@plugmatica/ui-kit";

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
  const order: SectionKey[] = first === "inbound" ? ["inbound", "outbound"] : ["outbound", "inbound"];

  return (
    <Page role="region" aria-label="Warehouse operations example">
      <PageHeader
        title="Warehouse operations"
        description="Reorder owner sections or hide exceptions without adding layout wrappers."
      />
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={firstId}>First section</label>
        <select
          id={firstId}
          value={first}
          onChange={(event) => setFirst(event.currentTarget.value as SectionKey)}
          className="rounded border bg-background px-2 py-1 text-sm"
        >
          <option value="inbound">Inbound</option>
          <option value="outbound">Outbound</option>
        </select>
        <Button type="button" variant="outlined" onClick={() => setShowExceptions((value) => !value)}>
          {showExceptions ? "Hide exceptions" : "Show exceptions"}
        </Button>
      </div>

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
      <p role="status" className="text-sm text-muted-foreground">
        Visible owner sections: {showExceptions ? 3 : 2}. First: {sections[first].title}.
      </p>
    </Page>
  );
}
