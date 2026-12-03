import { Stack, Typography, Icon, Toolbar } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ToolbarBasicDemo() {
  const [status, setStatus] = React.useState("Changes are local to this demo.");
  const [format, setFormat] = React.useState<string[]>([]);

  return (
    <Stack gap="md">
      <Toolbar
        aria-label="Quick formatting actions"
        items={[
          {
            type: "action",
            key: "save",
            label: "Save",
            icon: <Icon name="Save" />,
          },
          {
            type: "action",
            key: "clear-formatting",
            label: "Clear formatting",
            icon: <Icon name="Trash" />,
          },
          { type: "separator", key: "format-separator" },
          {
            type: "group",
            key: "format",
            ariaLabel: "Text styles",
            selectionType: "multiple",
            value: format,
            items: [
              { key: "bold", icon: <Icon name="Bold" />, label: "Bold" },
              { key: "italic", icon: <Icon name="Italic" />, label: "Italic" },
              {
                key: "underline",
                icon: <Icon name="Underline" />,
                label: "Underline",
              },
            ],
          },
        ]}
        onAction={(action) => {
          if (action.key === "save")
            setStatus(
              `Saved local formatting: ${format.join(", ") || "plain"}.`,
            );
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
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        {status}
      </Typography.Text>
      <Typography.Text as="p" size="sm">
        Active formats: {format.join(", ") || "none"}
      </Typography.Text>
    </Stack>
  );
}
