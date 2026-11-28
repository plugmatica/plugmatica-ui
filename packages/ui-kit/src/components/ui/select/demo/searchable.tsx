import { Button, Select } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  { value: "apex", label: "Apex Manufacturing", description: "Industry · Manufacturing" },
  { value: "atlas", label: "Atlas Components", description: "Industry · Logistics" },
  { value: "bluewave", label: "Bluewave Electronics", description: "Industry · Technology" },
  { value: "cedar", label: "Cedar Health Supplies", description: "Industry · Healthcare" },
  { value: "evergreen", label: "Evergreen Distribution", description: "Industry · Wholesale" },
  { value: "harbour", label: <strong>Harbour Foods</strong>, textValue: "Harbour Foods", description: "Industry · Food" },
];

export default function App() {
  const [value, setValue] = React.useState("");
  const labelId = React.useId();
  const selection = options.find((option) => option.value === value);

  return (
    <div className="grid max-w-sm gap-3">
      <span id={labelId} className="text-sm font-medium">Customer (local search)</span>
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
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" color="default" variant="outlined" size="sm" disabled={!value} onClick={() => setValue("")}>Clear selection</Button>
        <span role="status" className="text-sm text-muted-foreground">
          {selection ? `Selected: ${selection.textValue ?? selection.label}` : "No customer selected"}
        </span>
      </div>
    </div>
  );
}
