import { Button, Mentions } from "@plugmatica/ui-kit";
import * as React from "react";

const teams = [
  { label: "Platform Team", value: "platform" },
  { label: "UI Kit Team", value: "ui-kit" },
];

export default function MentionsControlledDemo() {
  const [value, setValue] = React.useState("Please review ");
  return (
    <div className="grid max-w-md gap-3">
      <label htmlFor="mentions-controlled" className="text-sm font-medium">Message (parent-owned)</label>
      <Mentions id="mentions-controlled" options={teams} value={value}
        onValueChange={setValue} rows={3} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outlined"
          onClick={() => setValue("Please review @platform ")}>Insert a team</Button>
        <Button type="button" size="sm" variant="outlined"
          onClick={() => setValue("")} disabled={!value}>Clear</Button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        Parent value: {value || "(empty)"}
      </p>
    </div>
  );
}
