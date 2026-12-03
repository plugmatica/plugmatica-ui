import * as React from "react";
import {
  Card,
  Grid,
  Select,
  Stack,
  Text,
  type GridCols,
} from "@plugmatica/ui-kit";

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
    <Stack gap="md" role="region" aria-label="Fixed-column Grid example">
      <Stack align="start" gap="xs">
        <Text as="label" htmlFor={controlId} size="sm" weight="medium">
          Fixed columns
        </Text>
        <Select
          aria-label="Fixed columns"
          triggerProps={{ id: controlId }}
          value={String(columns)}
          options={options.map((count) => ({
            value: String(count),
            label: `${count} ${count === 1 ? "column" : "columns"}`,
          }))}
          onValueChange={(value) => setColumns(Number(value) as GridCols)}
        />
      </Stack>
      <Text color="muted">
        Fixed columns follow the count you choose. For container-aware sizing,
        use the adaptive example.
      </Text>
      <Grid
        id={gridId}
        cols={columns}
        gap="md"
        aria-label={`${columns}-column team metrics`}
      >
        {teamCards.map((card) => (
          <Card key={card.title} title={card.title} density="compact">
            <Text>{card.detail}</Text>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}
