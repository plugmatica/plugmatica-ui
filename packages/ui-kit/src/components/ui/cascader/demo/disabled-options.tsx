import { Cascader, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  {
    value: "uk",
    label: "United Kingdom",
    children: [
      { value: "ni", label: "Northern Ireland" },
      { value: "gb", label: "Great Britain · offline", disabled: true },
      { value: "isle", label: "Isle of Man" },
    ],
  },
];
export default function CascaderDisabledOptionsDemo() {
  const [chosen, setChosen] = React.useState<string[]>([]);
  return (
    <Stack width={384} gap="md">
      <Typography.Text as="p">
        Offline destinations remain visible but cannot be selected. Arrow keys
        skip disabled choices.
      </Typography.Text>
      <Cascader
        options={options}
        placeholder="Choose an available destination"
        onValueChange={setChosen}
      />
      <Typography.Text as="p" role="status">
        Selected destination: {chosen.join(" / ") || "None"}
      </Typography.Text>
    </Stack>
  );
}
