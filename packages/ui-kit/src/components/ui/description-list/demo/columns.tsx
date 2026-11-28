import { Badge, DescriptionList } from "@plugmatica/ui-kit";
import { useState } from "react";

type Columns = 1 | 2 | 3 | 4;

export default function DescriptionListColumnsDemo() {
  const [columns, setColumns] = useState<Columns>(2);
  return (
    <div className="max-w-3xl space-y-3">
      <label className="flex items-center gap-2 text-sm">
        Columns
        <select aria-label="Number of metadata columns" className="rounded border border-border bg-background p-2" value={columns} onChange={(event) => setColumns(Number(event.target.value) as Columns)}>
          {[1, 2, 3, 4].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <DescriptionList orientation="vertical" columns={columns} items={[
        { label: "Issuer reachable", value: <Badge variant="success">Yes</Badge> },
        { label: "Admin API usable", value: <Badge variant="success">Yes</Badge> },
        { label: "Issuer", value: "https://identity.example.org/realms/plugmatica", span: "full" },
        { label: "Instance notes", value: "Shared across the selected columns", span: 2 },
      ]} />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{columns} column(s) requested; narrow containers stack items automatically.</p>
    </div>
  );
}
