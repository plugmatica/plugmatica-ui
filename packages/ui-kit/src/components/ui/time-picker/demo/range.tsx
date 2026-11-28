import { Button, TimeRangePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimeRangePickerDemo() {
  const [range, setRange] = useState<[string, string]>(["08:00", "17:00"]);
  const isValid = Boolean(range[0] && range[1] && range[0] < range[1]);

  return (
    <div className="max-w-sm space-y-3">
      <p id="time-range-label" className="text-sm font-medium">Shift start and end</p>
      <TimeRangePicker
        value={range}
        onValueChange={setRange}
        placeholder={["Shift start", "Shift end"]}
        minuteStep={30}
      />
      <Button type="button" variant="outlined" onClick={() => setRange(["08:00", "17:00"])}>
        Restore standard shift
      </Button>
      <p id="time-range-status" role="status" aria-live="polite" className="text-sm">
        {isValid
          ? `Local shift: ${range[0]}–${range[1]}.`
          : "Choose an end time later than the start time."}
      </p>
      <p className="text-sm text-muted-foreground">
        The range picker exposes both values; the form owns ordering and business validation.
      </p>
    </div>
  );
}
