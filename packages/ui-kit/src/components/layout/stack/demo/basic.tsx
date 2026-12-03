import {
  Badge,
  Button,
  Callout,
  Card,
  Container,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function BasicStackDemo() {
  return (
    <Container size="sm" padding="none">
      <Stack gap="lg">
        <Card
          id="stack-content-sized-example"
          title="Content-sized children"
          variant="outline"
        >
          <Stack gap="sm" align="start">
            <Typography.Text as="p">
              Explicit start alignment keeps actions at their natural width.
            </Typography.Text>
            <Stack direction="row" gap="xs" wrap>
              <Badge variant="secondary">UI Kit</Badge>
              <Badge variant="secondary">React</Badge>
            </Stack>
            <Button variant="link" asChild>
              <a href="#stack-stretch-example">See full-width example</a>
            </Button>
            <Button variant="outlined" fullWidth asChild>
              <a href="#stack-stretch-example">Explicit full-width action</a>
            </Button>
          </Stack>
        </Card>
        <Card
          id="stack-stretch-example"
          title="Default column: stretched children"
          variant="outline"
        >
          <Stack gap="sm">
            <Callout
              variant="success"
              title="Saved locally"
              description="The callout and action share the available column width."
            />
            <Button variant="outlined" asChild>
              <a href="#stack-content-sized-example">
                Return to content-sized example
              </a>
            </Button>
            <Stack direction="row" gap="sm">
              <Button variant="link" asChild>
                <a href="#stack-content-sized-example">
                  Content-sized action in a row
                </a>
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}
