import * as React from "react";
import {
  Card,
  Container,
  Select,
  Stack,
  Typography,
  type ContainerPadding,
} from "@plugmatica/ui-kit";

const paddingPresets: ContainerPadding[] = ["none", "sm", "md", "lg"];

export default function ContainerPaddingDemo() {
  const [padding, setPadding] = React.useState<ContainerPadding>("md");
  const selectId = React.useId();
  const previewId = React.useId();
  return (
    <Stack gap="md" role="region" aria-label="Vertical padding preview">
      <Stack gap="xs" align="start">
        <Typography.Text
          as="label"
          htmlFor={selectId}
          size="sm"
          weight="medium"
        >
          Vertical padding
        </Typography.Text>
        <Select
          aria-label="Vertical padding"
          triggerProps={{ id: selectId }}
          value={padding}
          options={paddingPresets.map((value) => ({ value, label: value }))}
          onValueChange={(value) => setPadding(value as ContainerPadding)}
        />
      </Stack>
      <Card variant="subtle" contentInset="none">
        <Container id={previewId} size="sm" padding={padding}>
          <Card variant="outline" density="compact">
            <Typography.Text as="p" size="sm">
              The space around this card shows the Container's vertical padding.
            </Typography.Text>
          </Card>
        </Container>
      </Card>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Active vertical preset: {padding}. Horizontal gutters do not change with
        this prop. The default sm and md presets currently share the same
        spacing token.
      </Typography.Text>
    </Stack>
  );
}
