"use client";

import * as React from "react";
import { Button, Spinner, Stack, Typography } from "@plugmatica/ui-kit";

const sizes = ["sm", "md", "lg"] as const;

/** Choose a size to see the actual `size` prop update. */
export default function App() {
  const [size, setSize] = React.useState<(typeof sizes)[number]>("md");

  return (
    <Stack gap="md" align="start">
      <Stack
        direction="row"
        wrap
        gap="sm"
        role="group"
        aria-label="Spinner size"
      >
        {sizes.map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant="outlined"
            aria-pressed={size === option}
            onClick={() => setSize(option)}
          >
            {option}
          </Button>
        ))}
      </Stack>
      <Stack direction="row" align="center" gap="md">
        <Spinner size={size} />
        <Typography.Text role="status" size="sm" color="muted">
          {size} visual indicator selected
        </Typography.Text>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        Size affects the ring geometry; the indicator remains decorative beside
        readable text.
      </Typography.Text>
    </Stack>
  );
}
