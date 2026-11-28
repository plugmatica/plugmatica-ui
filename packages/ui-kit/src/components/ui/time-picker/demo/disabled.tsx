import { Button, TimePicker, TimeRangePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimePickerDisabledDemo() {
  const [locked, setLocked] = useState(true);
  const [time, setTime] = useState("09:00");
  const [range, setRange] = useState<[string, string]>(["10:00", "12:00"]);

  return (
    <div className="max-w-sm space-y-3">
      <TimePicker
        aria-label="Approved appointment time"
        value={time}
        onValueChange={setTime}
        disabled={locked}
      />
      <TimeRangePicker
        value={range}
        onValueChange={setRange}
        placeholder={["Window start", "Window end"]}
        disabled={locked}
      />
      <Button type="button" variant="outlined" onClick={() => setLocked((current) => !current)}>
        {locked ? "Unlock time controls" : "Lock time controls"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {locked ? "Locked: neither list can be opened." : `Unlocked: time ${time}, window ${range.join("–")}.`}
      </p>
    </div>
  );
}
