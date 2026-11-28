import { Mentions } from "@plugmatica/ui-kit";
import { useState } from "react";

const options = [
  { value: "alex", label: "Alex" },
  { value: "offline", label: "Archived account (unavailable)", disabled: true },
  { value: "sam", label: "Sam" },
];

export default function MentionsInteractionDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="grid max-w-md gap-3">
      <p className="text-sm text-muted-foreground">
        Type @, use the arrow keys to move between enabled names, then press Enter. The archived account cannot be selected.
      </p>
      <Mentions
        aria-label="Mention someone with keyboard navigation"
        value={value}
        onValueChange={setValue}
        options={options}
        placeholder="Type @ to mention someone"
        rows={3}
      />
      <p role="status" className="text-sm text-muted-foreground">Message: {value || "No mentions selected"}</p>
    </div>
  );
}
