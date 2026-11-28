import * as React from "react";
import { Card, Grid, Text, type GridCols } from "@plugmatica/ui-kit";

const options: GridCols[] = [1, 2, 3, 4];
const teamCards = [
  { title: "Orders", detail: "Live order summary" },
  { title: "Revenue", detail: "Quarterly revenue" },
  { title: "Inventory", detail: "Products in stock" },
  { title: "Customers", detail: "Customer segments" },
];

export default function GridBasicDemo() {
  const [columns, setColumns] = React.useState<GridCols>(2);
  const controlId = React.useId();
  const gridId = React.useId();

  return (
    <section className="grid gap-3" aria-label="Fixed-column Grid example">
      <label htmlFor={controlId} className="flex flex-wrap items-center gap-2 text-sm">
        Fixed columns
        <select
          id={controlId}
          value={columns}
          onChange={(event) => setColumns(Number(event.currentTarget.value) as GridCols)}
          aria-controls={gridId}
          className="rounded border bg-background px-2 py-1"
        >
          {options.map((count) => (
            <option key={count} value={count}>{count} {count === 1 ? "column" : "columns"}</option>
          ))}
        </select>
      </label>
      <Text color="muted">Fixed columns follow the count you choose. For container-aware sizing, use the adaptive example.</Text>
      <Grid id={gridId} cols={columns} gap="md" aria-label={`${columns}-column team metrics`}>
        {teamCards.map((card) => (
          <Card key={card.title} title={card.title} className="min-w-0 p-3">
            <Text>{card.detail}</Text>
          </Card>
        ))}
      </Grid>
    </section>
  );
}
