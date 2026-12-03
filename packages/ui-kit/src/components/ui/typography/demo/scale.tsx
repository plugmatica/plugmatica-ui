import * as React from "react";
import { Container, Input, Stack, Typography } from "@plugmatica/ui-kit";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;

const App = () => {
  const inputId = React.useId();
  const [sample, setSample] = React.useState(
    "Release notes for workspace administrators",
  );

  return (
    <Container size="sm" padding="none">
      <Stack gap="sm">
        <Typography.Text as="label" htmlFor={inputId} size="sm" weight="medium">
          Preview text
        </Typography.Text>
        <Input
          id={inputId}
          value={sample}
          onChange={(event) => setSample(event.target.value)}
          placeholder="Enter text to compare the scale"
          aria-describedby={`${inputId}-help`}
        />
        <Typography.Text id={`${inputId}-help`} as="p" size="xs" color="muted">
          Editing this field updates every size. Long values wrap naturally.
        </Typography.Text>
        <Stack align="stretch" gap="sm">
          {sizes.map((size) => (
            <Stack key={size} gap="xs" shrink>
              <Typography.Text as="p" color="muted" size="xs" weight="medium">
                {size}
              </Typography.Text>
              <Typography.Text as="p" size={size} leading="base">
                {sample || "Sample text"}
              </Typography.Text>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Container>
  );
};

export default App;
