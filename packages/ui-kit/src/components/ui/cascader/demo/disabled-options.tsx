import { Cascader } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  { value: "uk", label: "United Kingdom", children: [
    { value: "ni", label: "Northern Ireland" },
    { value: "gb", label: "Great Britain · offline", disabled: true },
    { value: "isle", label: "Isle of Man" },
  ] },
];
export default function CascaderDisabledOptionsDemo() {
  const [chosen, setChosen] = React.useState<string[]>([]);
  return (
    <div className="max-w-sm space-y-3">
      <p>Offline destinations remain visible but cannot be selected. Arrow keys skip disabled choices.</p>
      <Cascader options={options} placeholder="Choose an available destination" onValueChange={setChosen} />
      <p role="status">Selected destination: {chosen.join(" / ") || "None"}</p>
    </div>
  );
}
