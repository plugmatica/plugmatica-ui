import { Stack, Typography, ScrollArea, Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  return (
    <Stack gap="lg" width={512}>
      <Typography.Text as="p" size="sm" color="muted">
        Compare the three proportional keycap sizes. Long shortcut labels can be
        scrolled inside a constrained row.
      </Typography.Text>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Stack direction="row" wrap align="center" gap="md" key={size}>
          <Typography.Text size="sm" weight="medium">
            {size === "sm" ? "Small" : size === "md" ? "Medium" : "Large"}
          </Typography.Text>
          <Kbd size={size} aria-label={`${size} Control plus K`}>
            Ctrl+K
          </Kbd>
        </Stack>
      ))}
      <Stack gap="sm" shrink>
        <Typography.Text size="sm" weight="medium">
          Long label in a narrow container
        </Typography.Text>
        <ScrollArea
          width={320}
          orientation="horizontal"
          viewportProps={{
            role: "region",
            tabIndex: 0,
            "aria-label": "Long shortcut",
          }}
        >
          <Kbd size="md">SuperLongShortcutIdentifierWithoutSpaces+K</Kbd>
        </ScrollArea>
      </Stack>
      <Stack gap="sm" padding="sm" width={192}>
        <Typography.Text size="xs" color="muted">
          Wrapping one unusually long key
        </Typography.Text>
        <Kbd separator="" wrap>
          ExtraordinarilyLongSingleShortcutKeyName
        </Kbd>
      </Stack>
    </Stack>
  );
}
