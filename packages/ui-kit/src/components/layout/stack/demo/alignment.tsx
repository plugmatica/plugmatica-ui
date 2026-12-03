import * as React from "react";
import {
  Badge,
  Card,
  Container,
  Select,
  Stack,
  Typography,
  type StackAlign,
  type StackJustify,
} from "@plugmatica/ui-kit";

const alignOptions = (
  ["start", "center", "end", "stretch", "baseline"] as const
).map((value) => ({ value, label: value }));
const justifyOptions = (
  ["start", "center", "end", "between", "around", "evenly"] as const
).map((value) => ({ value, label: value }));

export default function StackAlignmentDemo() {
  const [align, setAlign] = React.useState<StackAlign>("center");
  const [justify, setJustify] = React.useState<StackJustify>("between");
  return (
    <Container size="sm" padding="none">
      <Stack gap="md">
        <Stack direction="row" gap="md" wrap>
          <Stack gap="xs" grow>
            <Typography.Text size="sm" weight="medium">
              Cross axis (align)
            </Typography.Text>
            <Select
              aria-label="Cross axis (align)"
              value={align}
              options={alignOptions}
              onValueChange={(value) => setAlign(value as StackAlign)}
            />
          </Stack>
          <Stack gap="xs" grow>
            <Typography.Text size="sm" weight="medium">
              Main axis (justify)
            </Typography.Text>
            <Select
              aria-label="Main axis (justify)"
              value={justify}
              options={justifyOptions}
              onValueChange={(value) => setJustify(value as StackJustify)}
            />
          </Stack>
        </Stack>
        <Card variant="outline">
          <Stack direction="row" gap="sm" align={align} justify={justify} wrap>
            <Badge>Short</Badge>
            <Card density="compact" variant="subtle">
              <Typography.Text size="sm">Taller label</Typography.Text>
            </Card>
            <Badge variant="secondary">Third</Badge>
          </Stack>
        </Card>
        <Typography.Text as="p" size="sm" color="muted" role="status">
          Row: align="{align}", justify="{justify}". For columns, justify
          controls vertical spacing.
        </Typography.Text>
      </Stack>
    </Container>
  );
}
