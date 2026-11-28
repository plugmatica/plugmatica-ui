import { Button, Cascader } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  {
    label: "Europe",
    value: "europe",
    children: [
      {
        label: "United Kingdom",
        value: "uk",
        children: [
          { label: "North Hub", value: "north-hub" },
          { label: "South Hub", value: "south-hub" },
        ],
      },
      {
        label: "Netherlands",
        value: "nl",
        children: [{ label: "Central Hub", value: "central-hub" }],
      },
    ],
  },
];

const App = () => {
  const [value, setValue] = React.useState<string[]>([
    "europe",
    "uk",
    "north-hub",
  ]);
  return (
    <div className="max-w-sm space-y-3">
      <Cascader options={options} value={value} onValueChange={setValue} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outlined" onClick={() => setValue(["europe", "nl", "central-hub"])}>Choose Central Hub externally</Button>
        <Button size="sm" variant="outlined" onClick={() => setValue([])}>Clear selection</Button>
      </div>
      <p role="status">Controlled path: <code>{value.join(" / ") || "None"}</code></p>
    </div>
  );
};

export default App;
