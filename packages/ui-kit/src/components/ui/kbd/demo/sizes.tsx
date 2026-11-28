import { Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  return (
    <div className="grid max-w-lg gap-4">
      <p className="text-sm text-muted-foreground">
        Compare the three proportional keycap sizes. Long shortcut labels can be scrolled inside a constrained row.
      </p>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-20 text-sm font-medium">{size === "sm" ? "Small" : size === "md" ? "Medium" : "Large"}</span>
          <Kbd size={size} aria-label={`${size} Control plus K`}>Ctrl+K</Kbd>
        </div>
      ))}
      <div className="grid min-w-0 gap-2">
        <span className="text-sm font-medium">Long label in a narrow container</span>
        <div className="max-w-xs overflow-x-auto rounded-md border border-border p-2">
          <Kbd size="md">SuperLongShortcutIdentifierWithoutSpaces+K</Kbd>
        </div>
      </div>
      <div className="grid max-w-48 gap-2 rounded-md border border-border p-2">
        <span className="text-xs text-muted-foreground">Wrapping one unusually long key</span>
        <Kbd separator="" data-wrap="true">ExtraordinarilyLongSingleShortcutKeyName</Kbd>
      </div>
    </div>
  );
}
