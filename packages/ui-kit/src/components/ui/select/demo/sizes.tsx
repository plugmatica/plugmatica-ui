import * as React from "react";
import { Select, Stack, Typography } from "@plugmatica/ui-kit";

const sizes = ["sm", "md", "lg"] as const;
const options = [
  { value: "standard", label: "Standard priority" },
  { value: "urgent", label: "Urgent priority" },
  { value: "deferred", label: "Deferred priority" },
];

export default function App() {
  const [selections, setSelections] = React.useState<Record<string, string>>({
    sm: "standard",
    md: "standard",
    lg: "standard",
  });
  const baseId = React.useId();

  return (
    <Stack width={384} gap="lg">
      {sizes.map((size) => (
        <Stack key={size} gap="sm">
          <Typography.Text id={`${baseId}-${size}`} size="sm" weight="medium">
            {size.toUpperCase()} trigger
          </Typography.Text>
          <Select
            size={size}
            value={selections[size]}
            onValueChange={(next) =>
              setSelections((current) => ({ ...current, [size]: next }))
            }
            options={options}
            aria-labelledby={`${baseId}-${size}`}
          />
          <Typography.Text role="status" as="p" size="xs" color="muted">
            {size.toUpperCase()}: {selections[size]}
          </Typography.Text>
        </Stack>
      ))}
    </Stack>
  );
}
