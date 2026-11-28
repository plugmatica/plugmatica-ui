import { Toolbar } from "@plugmatica/ui-kit";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Link, Redo2, Undo2 } from "lucide-react";
import * as React from "react";

type Snapshot = { format: string[]; alignment: "left" | "center" | "right" };
const initial: Snapshot = { format: ["bold"], alignment: "left" };

export default function ToolbarEditorDemo() {
  const [history, setHistory] = React.useState<Snapshot[]>([initial]);
  const [position, setPosition] = React.useState(0);
  const current = history[position];

  const commit = (next: Snapshot) => {
    setHistory((previous) => [...previous.slice(0, position + 1), next]);
    setPosition((previous) => previous + 1);
  };

  return (
    <div className="w-full space-y-3">
      <Toolbar
        aria-label="Editor formatting and history"
        items={[
          { type: "action", key: "undo", label: "Undo", icon: <Undo2 className="size-4" aria-hidden="true" />, disabled: position === 0 },
          { type: "action", key: "redo", label: "Redo", icon: <Redo2 className="size-4" aria-hidden="true" />, disabled: position === history.length - 1 },
          { type: "separator", key: "history-format-separator" },
          {
            type: "group", key: "format", ariaLabel: "Text formatting", selectionType: "multiple", value: current.format,
            items: [
              { key: "bold", label: "Bold", icon: <Bold className="size-4" aria-hidden="true" /> },
              { key: "italic", label: "Italic", icon: <Italic className="size-4" aria-hidden="true" /> },
              { key: "link", label: "Link", icon: <Link className="size-4" aria-hidden="true" /> },
            ],
          },
          { type: "separator", key: "format-alignment-separator" },
          {
            type: "group", key: "alignment", ariaLabel: "Paragraph alignment", selectionType: "single", value: current.alignment,
            items: [
              { key: "left", label: "Align left", icon: <AlignLeft className="size-4" aria-hidden="true" /> },
              { key: "center", label: "Align center", icon: <AlignCenter className="size-4" aria-hidden="true" /> },
              { key: "right", label: "Align right", icon: <AlignRight className="size-4" aria-hidden="true" /> },
            ],
          },
        ]}
        onAction={(action) => {
          if (action.key === "undo") setPosition((previous) => Math.max(0, previous - 1));
          if (action.key === "redo") setPosition((previous) => Math.min(history.length - 1, previous + 1));
        }}
        onGroupValueChange={(group, value) => {
          if (group.key === "format" && Array.isArray(value)) commit({ ...current, format: value });
          if (group.key === "alignment" && (value === "left" || value === "center" || value === "right")) {
            commit({ ...current, alignment: value });
          }
        }}
      />
      <div className="rounded-md border border-border p-3">
        <p className={[
          current.format.includes("bold") ? "font-bold" : "font-normal",
          current.format.includes("italic") ? "italic" : "not-italic",
          current.format.includes("link") ? "underline" : "no-underline",
          current.alignment === "left" ? "text-left" : current.alignment === "center" ? "text-center" : "text-right",
        ].join(" ")}>
          A local editor preview — use Undo and Redo to replay changes.
        </p>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Revision {position + 1} of {history.length}; {current.alignment} aligned; {current.format.join(", ") || "plain"}.
      </p>
    </div>
  );
}
