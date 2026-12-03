import { Icon, Icons, Select, Stack, Typography } from "@plugmatica/ui-kit";
import { useId, useState } from "react";

const iconChoices = [
  "Home",
  "Settings",
  "Building2",
  "FileSpreadsheet",
] as const;
type Choice = (typeof iconChoices)[number];

export default function NamedIconsDemo() {
  const [selected, setSelected] = useState<Choice>("Home");
  const id = useId();
  return (
    <Stack gap="lg">
      <Stack direction="row" align="center" gap="sm" wrap>
        <Icons.Search aria-hidden="true" size={20} />
        <Typography.Text size="sm">
          Static icon: Icons.Search (known at compile time)
        </Typography.Text>
      </Stack>
      <Stack gap="xs" align="start">
        <Typography.Text as="label" htmlFor={id} size="sm" weight="medium">
          Runtime icon name
        </Typography.Text>
        <Select
          triggerProps={{ id }}
          value={selected}
          options={iconChoices.map((name) => ({ value: name, label: name }))}
          onValueChange={(value) => setSelected(value as Choice)}
        />
      </Stack>
      <Stack
        direction="row"
        align="center"
        gap="sm"
        wrap
        role="status"
        aria-live="polite"
      >
        <Icon name={selected} size={24} />
        <Typography.Text size="sm">
          {selected} resolved from the selected string
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
