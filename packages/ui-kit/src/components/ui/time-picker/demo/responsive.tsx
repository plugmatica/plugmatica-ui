import { TimeRangePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimeRangePickerResponsiveDemo() {
  const [range, setRange] = useState<[string, string]>(["08:00", "17:00"]);
  return (
    <div className="max-w-xs space-y-3">
      <p className="text-sm text-muted-foreground">
        This narrow containing panel stacks the start and end fields. It is container-responsive, not viewport-responsive.
      </p>
      <TimeRangePicker
        value={range}
        onValueChange={setRange}
        placeholder={["Workday begins", "Workday ends"]}
        minuteStep={30}
      />
      <p role="status" aria-live="polite" className="text-sm">
        Local hours: {range[0]}–{range[1]}
      </p>
    </div>
  );
}
