import { Icon, Input, Stack, Typography, hasIcon } from "@plugmatica/ui-kit";
import { useId, useState } from "react";

export default function IconRecoveryDemo() {
  const [name, setName] = useState("file-spreadsheet");
  const id = useId();
  const found = hasIcon(name);
  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Typography.Text as="label" htmlFor={id} size="sm" weight="medium">
          Icon name from a local plugin setting
        </Typography.Text>
        <Input
          id={id}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Try: home, file-spreadsheet or an unknown name"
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
        <Icon
          name={name}
          fallbackIcon="CircleHelp"
          size={24}
          tone={found ? "success" : "warning"}
        />
        <Typography.Text size="sm">
          {found
            ? `Resolved: ${name.trim()}`
            : "Unknown name: displaying CircleHelp fallback"}
        </Typography.Text>
      </Stack>
      <Stack direction="row" align="center" gap="sm" wrap>
        <Icon name="NotARealIcon" fallbackIcon={null} />
        <Typography.Text size="sm">
          fallbackIcon={"{null}"} suppresses a missing glyph entirely.
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
