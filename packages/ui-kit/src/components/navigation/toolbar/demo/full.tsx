import { Stack, Typography, Icon, Card, Toolbar } from "@plugmatica/ui-kit";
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
    <Stack gap="md">
      <Toolbar
        aria-label="Editor formatting and history"
        items={[
          {
            type: "action",
            key: "undo",
            label: "Undo",
            icon: <Icon name="Undo2" />,
            disabled: position === 0,
          },
          {
            type: "action",
            key: "redo",
            label: "Redo",
            icon: <Icon name="Redo2" />,
            disabled: position === history.length - 1,
          },
          { type: "separator", key: "history-format-separator" },
          {
            type: "group",
            key: "format",
            ariaLabel: "Text formatting",
            selectionType: "multiple",
            value: current.format,
            items: [
              { key: "bold", label: "Bold", icon: <Icon name="Bold" /> },
              { key: "italic", label: "Italic", icon: <Icon name="Italic" /> },
              { key: "link", label: "Link", icon: <Icon name="Link" /> },
            ],
          },
          { type: "separator", key: "format-alignment-separator" },
          {
            type: "group",
            key: "alignment",
            ariaLabel: "Paragraph alignment",
            selectionType: "single",
            value: current.alignment,
            items: [
              {
                key: "left",
                label: "Align left",
                icon: <Icon name="AlignLeft" />,
              },
              {
                key: "center",
                label: "Align center",
                icon: <Icon name="AlignCenter" />,
              },
              {
                key: "right",
                label: "Align right",
                icon: <Icon name="AlignRight" />,
              },
            ],
          },
        ]}
        onAction={(action) => {
          if (action.key === "undo")
            setPosition((previous) => Math.max(0, previous - 1));
          if (action.key === "redo")
            setPosition((previous) =>
              Math.min(history.length - 1, previous + 1),
            );
        }}
        onGroupValueChange={(group, value) => {
          if (group.key === "format" && Array.isArray(value))
            commit({ ...current, format: value });
          if (
            group.key === "alignment" &&
            (value === "left" || value === "center" || value === "right")
          ) {
            commit({ ...current, alignment: value });
          }
        }}
      />
      <Card variant="outline">
        <Typography.Text
          as="p"
          weight={current.format.includes("bold") ? "bold" : "regular"}
          italic={current.format.includes("italic")}
          underline={current.format.includes("link")}
          align={current.alignment}
        >
          A local editor preview — use Undo and Redo to replay changes.
        </Typography.Text>
      </Card>
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        Revision {position + 1} of {history.length}; {current.alignment}{" "}
        aligned; {current.format.join(", ") || "plain"}.
      </Typography.Text>
    </Stack>
  );
}
