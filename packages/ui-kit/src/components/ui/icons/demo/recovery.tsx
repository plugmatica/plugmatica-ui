import { Icon, hasIcon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function IconRecoveryDemo() {
  const [name, setName] = useState("file-spreadsheet");
  const found = hasIcon(name);

  return (
    <div className="flex flex-col gap-4 text-sm">
      <label className="flex flex-col gap-2" htmlFor="plugin-icon-name">
        <span>Icon name from a local plugin setting</span>
        <input
          id="plugin-icon-name"
          className="w-full rounded-md border border-border bg-background p-2 text-foreground"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Try: home, file-spreadsheet or an unknown name"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2" role="status" aria-live="polite">
        <Icon name={name} fallbackIcon="CircleHelp" size={24} />
        <span>{found ? `Resolved: ${name.trim()}` : "Unknown name: displaying CircleHelp fallback"}</span>
      </div>
      <div className="flex items-center gap-2">
        <Icon name="NotARealIcon" fallbackIcon={null} />
        <span><code>fallbackIcon={"{null}"}</code> suppresses a missing glyph entirely.</span>
      </div>
    </div>
  );
}
