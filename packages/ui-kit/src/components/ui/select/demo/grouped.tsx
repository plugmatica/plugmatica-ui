import * as React from "react";
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectLabel,
  SelectSeparator, SelectGroup,
} from "@plugmatica/ui-kit";

const descriptions: Record<string, string> = {
  instant: "Every new notification", daily: "One summary per day",
  paused: "Pause notifications temporarily", none: "Turn off notifications",
};

export default function App() {
  const [value, setValue] = React.useState("daily");
  const labelId = React.useId();

  return (
    <div className="grid max-w-sm gap-3">
      <span id={labelId} className="text-sm font-medium">Notification delivery</span>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-labelledby={labelId} placeholder="Choose delivery schedule" />
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Active delivery</SelectLabel>
            <SelectItem value="instant">Immediately</SelectItem>
            <SelectItem value="daily">Daily digest</SelectItem>
            <SelectItem value="weekly" disabled>Weekly digest (unavailable)</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Quiet mode</SelectLabel>
            <SelectItem value="paused">Pause temporarily</SelectItem>
            <SelectItem value="none">Off</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <p role="status" className="text-sm text-muted-foreground">{descriptions[value]}</p>
    </div>
  );
}
