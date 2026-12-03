import { Stack, Typography, Select, Kbd } from "@plugmatica/ui-kit";
import type { KbdVariant } from "@plugmatica/ui-kit";
import * as React from "react";

const variants: KbdVariant[] = [
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
];

export default function App() {
  const [selected, setSelected] = React.useState<KbdVariant>("primary");
  const fieldId = React.useId();
  return (
    <Stack gap="lg" width={512}>
      <Stack
        direction="row"
        wrap
        gap="md"
        aria-label="Available keycap semantic variants"
      >
        {variants.map((variant) => (
          <Kbd key={variant} variant={variant}>
            {variant}
          </Kbd>
        ))}
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="label" size="sm" weight="medium" htmlFor={fieldId}>
          Preview a semantic variant
        </Typography.Text>
        <Select
          triggerProps={{ id: fieldId }}
          aria-label="Preview a semantic variant"
          value={selected}
          onValueChange={(value) => setSelected(value as KbdVariant)}
          options={variants.map((variant) => ({
            value: variant,
            label: variant,
          }))}
        />
        <Stack direction="row" wrap align="center" gap="md">
          <Kbd variant={selected}>Ctrl+S</Kbd>
          <Typography.Text size="sm" color="muted" role="status">
            Selected: {selected}
          </Typography.Text>
        </Stack>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        Variants change presentation only; they do not change which keys are
        detected or activate commands.
      </Typography.Text>
    </Stack>
  );
}
