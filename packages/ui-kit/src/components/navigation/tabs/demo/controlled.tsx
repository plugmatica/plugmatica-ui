import { Button, Tabs } from "@plugmatica/ui-kit";
import { useState } from "react";

const items = [
  { value: "overview", label: "Overview", content: <p>Local customer summary.</p> },
  { value: "activity", label: "Activity", content: <p>Recent activity for this demo customer.</p> },
];

export default function TabsControlledDemo() {
  const [value, setValue] = useState("overview");

  return (
    <div className="w-full max-w-lg space-y-3">
      <Tabs
        extension="customer.detail.related"
        items={items}
        value={value}
        onValueChange={setValue}
        tabListAriaLabel="Customer detail sections"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setValue(value === "overview" ? "activity" : "overview")}
        >
          Switch section externally
        </Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          Controlled value: {value}
        </p>
      </div>
    </div>
  );
}
