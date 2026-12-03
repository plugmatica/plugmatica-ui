import {
  Button,
  type ButtonColor,
  type ButtonVariant,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import { useState } from "react";

const colors: ButtonColor[] = [
  "default",
  "primary",
  "secondary",
  "destructive",
  "success",
  "warning",
  "info",
];
const variants: ButtonVariant[] = [
  "solid",
  "outlined",
  "dashed",
  "filled",
  "text",
  "link",
];

export default function ButtonBasicDemo() {
  const [chosen, setChosen] = useState(
    "Choose a variant to inspect its intent",
  );
  return (
    <Stack gap="xl">
      {colors.map((color) => (
        <Stack key={color} gap="md">
          <Typography.Text as="h4" size="sm" weight="semibold" color="muted">
            Color: {color}
          </Typography.Text>
          <Stack direction="row" align="center" wrap gap="md">
            {variants.map((variant) => (
              <Button
                key={variant}
                color={color}
                variant={variant}
                size="sm"
                onClick={() =>
                  setChosen(`${color} / ${variant} selected (local demo)`)
                }
              >
                {variant.charAt(0).toUpperCase() + variant.slice(1)}
              </Button>
            ))}
          </Stack>
        </Stack>
      ))}
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {chosen}
      </Typography.Text>
    </Stack>
  );
}
