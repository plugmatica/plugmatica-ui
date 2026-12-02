import { Button, Tabs } from "@plugmatica/ui-kit";
import { useState } from "react";

const items = [
  { value: "overview", label: "Overview", content: <p>Overview is selected.</p> },
  { value: "configuration", label: "Extended configuration", content: <p>Configuration is selected.</p> },
  { value: "permissions", label: "Permissions and access", content: <p>Permissions are selected.</p> },
  { value: "notifications", label: "Notification preferences", content: <p>Notifications are selected.</p> },
];

export default function TabsOverflowDemo() {
  const [narrow, setNarrow] = useState(true);
  const [value, setValue] = useState("overview");
  const [rtl, setRtl] = useState(false);

  return (
    <div className="w-full space-y-3">
      <Button
        variant="outlined"
        size="sm"
        aria-pressed={narrow}
        onClick={() => setNarrow((current) => !current)}
      >
        {narrow ? "Expand preview" : "Constrain preview"}
      </Button>
      <Button variant="outlined" size="sm" aria-pressed={rtl} onClick={() => setRtl(current => !current)}>
        {rtl ? "Use LTR" : "Use RTL"}
      </Button>
      <div dir={rtl ? "rtl" : "ltr"} className={narrow ? "w-64 max-w-full" : "w-full"}>
        <Tabs
          items={items}
          value={value}
          onValueChange={setValue}
          tabListAriaLabel="Scrollable application sections"
        />
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Selected: {value}. Use scroll arrows or More tabs to reach later sections. Scrolling alone does not change the selection.
      </p>
    </div>
  );
}
