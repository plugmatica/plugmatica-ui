import { Toolbar } from "@plugmatica/ui-kit";
import { BoldIcon, ItalicIcon, UnderlineIcon, SaveIcon, TrashIcon } from "lucide-react";
import * as React from "react";

export default function ToolbarBasicDemo() {
  const [status, setStatus] = React.useState("Changes are local to this demo.");
  const [format, setFormat] = React.useState<string[]>([]);

  return (
    <div className="w-full space-y-3">
      <Toolbar
        aria-label="Quick formatting actions"
        items={[
          { type: "action", key: "save", label: "Save", icon: <SaveIcon className="size-4" aria-hidden="true" /> },
          { type: "action", key: "clear-formatting", label: "Clear formatting", icon: <TrashIcon className="size-4" aria-hidden="true" /> },
          { type: "separator", key: "format-separator" },
          {
            type: "group",
            key: "format",
            ariaLabel: "Text styles",
            selectionType: "multiple",
            value: format,
            items: [
              { key: "bold", icon: <BoldIcon className="size-4" aria-hidden="true" />, label: "Bold" },
              { key: "italic", icon: <ItalicIcon className="size-4" aria-hidden="true" />, label: "Italic" },
              { key: "underline", icon: <UnderlineIcon className="size-4" aria-hidden="true" />, label: "Underline" },
            ],
          },
        ]}
        onAction={(action) => {
          if (action.key === "save") setStatus(`Saved local formatting: ${format.join(", ") || "plain"}.`);
          if (action.key === "clear-formatting") {
            setFormat([]);
            setStatus("Formatting cleared locally.");
          }
        }}
        onGroupValueChange={(group, value) => {
          if (group.key === "format" && Array.isArray(value)) {
            setFormat(value);
            setStatus("Formatting changed; select Save to confirm locally.");
          }
        }}
      />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{status}</p>
      <p className="text-sm">Active formats: {format.join(", ") || "none"}</p>
    </div>
  );
}
