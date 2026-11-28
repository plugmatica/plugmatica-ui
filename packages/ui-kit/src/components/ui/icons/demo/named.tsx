import { Icon, Icons } from "@plugmatica/ui-kit";
import { useState } from "react";

const iconChoices = ["Home", "Settings", "Building2", "FileSpreadsheet"] as const;

type Choice = (typeof iconChoices)[number];

export default function NamedIconsDemo() {
  const [selected, setSelected] = useState<Choice>("Home");

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex items-center gap-2">
        <Icons.Search aria-hidden="true" className="h-5 w-5" />
        <span>Static icon: <code>Icons.Search</code> (known at compile time)</span>
      </div>
      <label className="flex flex-wrap items-center gap-2" htmlFor="icon-choice">
        <span>Runtime icon name</span>
        <select
          id="icon-choice"
          value={selected}
          onChange={(event) => setSelected(event.target.value as Choice)}
          className="rounded-md border border-border bg-background p-2 text-foreground"
        >
          {iconChoices.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <div className="flex items-center gap-2" role="status" aria-live="polite">
        <Icon name={selected} size={24} />
        <code>{selected}</code>
        <span>resolved from the selected string</span>
      </div>
    </div>
  );
}
