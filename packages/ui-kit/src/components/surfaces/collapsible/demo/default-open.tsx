import {
  Stack,
  Typography,
  Icon,
  Card,
  Button,
  Collapsible,
} from "@plugmatica/ui-kit";

export default function CollapsibleDefaultOpenDemo() {
  return (
    <Stack width={384}>
      <Card variant="outline">
        <Collapsible
          defaultOpen
          trigger={
            <Button variant="text" trailing={<Icon name="ChevronDown" />}>
              Advanced export settings
            </Button>
          }
        >
          <Stack paddingBlock="sm">
            <Typography.Text as="p" size="sm" color="muted">
              This disclosure starts expanded without a controlled React state.
              Click the button to collapse or reopen it. Long names wrap safely:
              customer-export-superlong-identifier-ABCDEFGHIJKLMNOPQRSTUVWXYZ.
            </Typography.Text>
          </Stack>
        </Collapsible>
      </Card>
    </Stack>
  );
}
