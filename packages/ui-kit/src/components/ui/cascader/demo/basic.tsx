import { Cascader, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
          },
        ],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua Men",
          },
        ],
      },
    ],
  },
];

const App: React.FC = () => {
  const [lastCommitted, setLastCommitted] = React.useState<string[]>([]);

  return (
    <Stack width={320} gap="md">
      <Cascader
        defaultValue={[]}
        options={options}
        onValueChange={setLastCommitted}
        placeholder="Please select address"
      />
      <Typography.Text as="p" role="status">
        Last committed path: {lastCommitted.join(" / ") || "None"}
      </Typography.Text>
    </Stack>
  );
};

export default App;
