import { Button, Cascader, Stack, Typography } from "@plugmatica/ui-kit";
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
    <Stack width={384} gap="md">
      <Cascader options={options} value={value} onValueChange={setValue} />
      <Stack direction="row" wrap align="center" gap="sm">
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setValue(["europe", "nl", "central-hub"])}
        >
          Choose Central Hub externally
        </Button>
        <Button size="sm" variant="outlined" onClick={() => setValue([])}>
          Clear selection
        </Button>
      </Stack>
      <Typography.Text as="p" role="status">
        Controlled path: {value.join(" / ") || "None"}
      </Typography.Text>
    </Stack>
  );
};

export default App;
