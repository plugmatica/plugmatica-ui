import { Button, Select, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  {
    value: "apex",
    label: "Apex Manufacturing",
    description: "Industry · Manufacturing",
  },
  {
    value: "atlas",
    label: "Atlas Components",
    description: "Industry · Logistics",
  },
  {
    value: "bluewave",
    label: "Bluewave Electronics",
    description: "Industry · Technology",
  },
  {
    value: "cedar",
    label: "Cedar Health Supplies",
    description: "Industry · Healthcare",
  },
  {
    value: "evergreen",
    label: "Evergreen Distribution",
    description: "Industry · Wholesale",
  },
  {
    value: "harbour",
    label: (
      <Typography.Text as="strong" size="sm" weight="semibold" color="inherit">
        Harbour Foods
      </Typography.Text>
    ),
    textValue: "Harbour Foods",
    description: "Industry · Food",
  },
];

export default function App() {
  const [value, setValue] = React.useState("");
  const labelId = React.useId();
  const selection = options.find((option) => option.value === value);

  return (
    <Stack width={384} gap="md">
      <Typography.Text id={labelId} size="sm" weight="medium">
        Customer (local search)
      </Typography.Text>
      <Select
        searchable
        value={value}
        onValueChange={setValue}
        options={options}
        aria-labelledby={labelId}
        placeholder="Choose a customer"
        searchPlaceholder="Filter customers by name"
        emptyContent="No customers match that search"
      />
      <Stack direction="row" wrap align="center" gap="sm">
        <Button
          type="button"
          color="default"
          variant="outlined"
          size="sm"
          disabled={!value}
          onClick={() => setValue("")}
        >
          Clear selection
        </Button>
        <Typography.Text role="status" size="sm" color="muted">
          {selection
            ? `Selected: ${selection.textValue ?? selection.label}`
            : "No customer selected"}
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
