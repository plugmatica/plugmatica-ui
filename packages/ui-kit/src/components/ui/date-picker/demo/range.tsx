import { Button, RangePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function RangePickerDemo() {
  const [range, setRange] = useState<[Date, Date]>([new Date(2026, 8, 8), new Date(2026, 8, 22)]);
  return (
    <div className="max-w-sm space-y-3">
      <p className="text-sm text-muted-foreground">
        Choose two endpoints in either order. The controlled range changes after the second click; OK only closes the calendar.
      </p>
      <RangePicker value={range} onValueChange={setRange} aria-label="Reporting period" />
      <Button type="button" variant="outlined" onClick={() => setRange([new Date(2026, 8, 8), new Date(2026, 8, 22)])}>
        Restore reporting period
      </Button>
      <p role="status" aria-live="polite" className="text-sm">
        Local period: {range[0].toLocaleDateString("en-GB")} – {range[1].toLocaleDateString("en-GB")}
      </p>
    </div>
  );
}
