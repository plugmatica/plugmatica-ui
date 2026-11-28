import { Mentions } from "@plugmatica/ui-kit";
import * as React from "react";

const projects = ["Atlas", "Bridge", "Canvas", "Delta"].map((label) => ({
  label, value: label.toLowerCase(),
}));

export default function MentionsCustomSearchDemo() {
  const [query, setQuery] = React.useState("");
  const matching = projects.filter((option) =>
    option.label.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="grid max-w-md gap-3">
      <label htmlFor="mentions-custom-prefix" className="text-sm font-medium">Reference a project</label>
      <Mentions id="mentions-custom-prefix" options={matching} onSearch={setQuery}
        trigger="#" placeholder="Type # followed by a project" rows={3} />
      <p role="status" className="text-xs text-muted-foreground">
        Current # query: {query || "(none)"}; matching projects: {matching.length}
      </p>
    </div>
  );
}
