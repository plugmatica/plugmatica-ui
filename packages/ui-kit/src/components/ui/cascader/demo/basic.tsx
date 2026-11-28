import { Cascader } from "@plugmatica/ui-kit";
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
    <div className="max-w-xs">
      <Cascader
        defaultValue={[]}
        options={options}
        onValueChange={setLastCommitted}
        placeholder="Please select address"
      />
      <p role="status">Last committed path: {lastCommitted.join(" / ") || "None"}</p>
    </div>
  );
};

export default App;
