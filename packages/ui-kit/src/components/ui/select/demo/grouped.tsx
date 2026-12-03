import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectGroup,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const descriptions: Record<string, string> = {
  instant: "Every new notification",
  daily: "One summary per day",
  paused: "Pause notifications temporarily",
  none: "Turn off notifications",
};

export default function App() {
  const [value, setValue] = React.useState("daily");
  const labelId = React.useId();

  return (
    <Stack width={384} gap="md">
      <Typography.Text id={labelId} size="sm" weight="medium">
        Notification delivery
      </Typography.Text>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger
          aria-labelledby={labelId}
          placeholder="Choose delivery schedule"
        />
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Active delivery</SelectLabel>
            <SelectItem value="instant">Immediately</SelectItem>
            <SelectItem value="daily">Daily digest</SelectItem>
            <SelectItem value="weekly" disabled>
              Weekly digest (unavailable)
            </SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Quiet mode</SelectLabel>
            <SelectItem value="paused">Pause temporarily</SelectItem>
            <SelectItem value="none">Off</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Typography.Text role="status" as="p" size="sm" color="muted">
        {descriptions[value]}
      </Typography.Text>
    </Stack>
  );
}
