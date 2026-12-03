import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const channels = ["Email", "Push", "SMS"] as const;

type Channel = (typeof channels)[number];

const App: React.FC = () => {
  const [selected, setSelected] = React.useState<Channel[]>(["Email"]);
  const selectAllState: boolean | "indeterminate" =
    selected.length === channels.length
      ? true
      : selected.length === 0
        ? false
        : "indeterminate";

  return (
    <Stack gap="md">
      <Checkbox
        checked={selectAllState}
        onCheckedChange={(checked) =>
          setSelected(checked === true ? [...channels] : [])
        }
        label="Select all channels"
        description="Mixed when some, but not all, channels are selected."
      />
      <Stack gap="sm">
        {channels.map((channel) => (
          <Checkbox
            key={channel}
            label={channel}
            checked={selected.includes(channel)}
            onCheckedChange={(checked) =>
              setSelected((previous) =>
                checked === true
                  ? previous.includes(channel)
                    ? previous
                    : [...previous, channel]
                  : previous.filter((item) => item !== channel),
              )
            }
          />
        ))}
      </Stack>
      <Typography.Text as="p" role="status" aria-live="polite">
        {selected.length} of {channels.length} selected; select-all state:{" "}
        {selectAllState === "indeterminate"
          ? "mixed"
          : selectAllState
            ? "checked"
            : "unchecked"}
        .
      </Typography.Text>
    </Stack>
  );
};

export default App;
