import { Badge, Button, Callout, Stack, Typography } from "@plugmatica/ui-kit";

export default function BasicStackDemo() {
  return (
    <Stack gap="lg" align="stretch" fullWidth className="max-w-lg">
      <Stack id="stack-content-sized-example" gap="sm" padding="md" className="rounded-md border">
        <strong>Default column: content-sized children</strong>
        <Typography.Text as="p">
          Actions keep their natural width without an extra horizontal Stack.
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
      <Stack id="stack-stretch-example" gap="sm" align="stretch" padding="md" className="rounded-md border">
        <strong>Opt-in column: stretched children</strong>
        <Callout
          variant="success"
          title="Saved locally"
          description="The callout and action share the available column width."
        />
        <Button variant="outlined" asChild>
          <a href="#stack-content-sized-example">Return to content-sized example</a>
        </Button>
      </Stack>
    </Stack>
  );
}
