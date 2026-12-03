import {
  Button,
  Card,
  Collapsible,
  Container,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** A realistic content composition, not a second size-selector example. */
export default function BasicContainerDemo() {
  return (
    <Card
      variant="subtle"
      contentInset="none"
      aria-label="Centered article preview"
    >
      <Container>
        <Stack gap="md">
          <Stack gap="xs">
            <Typography.Text as="p" size="sm" color="muted">
              Product guide · Sample article
            </Typography.Text>
            <Typography.Text as="h3" size="lg" weight="semibold">
              A readable, centered article
            </Typography.Text>
          </Stack>
          <Typography.Text as="p" size="sm">
            Container centers a content region, applies the default lg maximum
            width, and keeps its horizontal gutters responsive.
          </Typography.Text>
          <Card variant="outline" density="compact">
            <Collapsible
              trigger={
                <Button variant="text" size="sm">
                  Show the article notes
                </Button>
              }
            >
              <Stack paddingBlock="sm">
                <Typography.Text as="p" size="sm" color="muted">
                  Compose a centered guide using Container, Card, Stack and
                  Collapsible. Each component owns its own presentation and
                  behaviour.
                </Typography.Text>
              </Stack>
            </Collapsible>
          </Card>
        </Stack>
      </Container>
    </Card>
  );
}
