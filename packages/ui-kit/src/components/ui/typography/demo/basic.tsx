import { Container, Stack, Typography } from "@plugmatica/ui-kit";

// A content-first example: Typography.Text controls presentation while `as`
// preserves the document structure for screen readers and keyboard navigation.
const App = () => (
  <Container size="sm" padding="none">
    <Stack gap="sm">
      <Typography.Text as="h2" size="xl" weight="semibold" leading="tight">
        Workspace overview
      </Typography.Text>
      <Typography.Text as="p" size="sm" color="muted" leading="relaxed">
        Monitor plugin activity, users and system health in one place.
      </Typography.Text>
      <Stack align="stretch" gap="xs">
        <Typography.Text as="h3" size="md" weight="medium">
          Connection status
        </Typography.Text>
        <Typography.Text as="p" color="success" size="sm">
          All monitored services are online.
        </Typography.Text>
      </Stack>
      <Typography.Text as="p" size="xs" color="subtle">
        Illustrative status only — no live service connection is used by this
        example.
      </Typography.Text>
    </Stack>
  </Container>
);

export default App;
