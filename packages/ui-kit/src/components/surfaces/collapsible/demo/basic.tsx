import * as React from "react";
import {
  Stack,
  Typography,
  Icon,
  List,
  Button,
  Collapsible,
} from "@plugmatica/ui-kit";

export default function CollapsibleControlledDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <Stack width={384} gap="sm">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        trigger={
          <Button
            variant="text"
            size="sm"
            trailing={<Icon name="ChevronsUpDown" />}
          >
            {open ? "Hide starred repositories" : "Show starred repositories"}
          </Button>
        }
      >
        <Stack paddingBlock="sm">
          <List
            items={[
              "@radix-ui/primitives",
              "@radix-ui/react-collapsible",
              "@stitches/react",
            ].map((name) => ({ id: name, title: name }))}
          />
        </Stack>
      </Collapsible>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {open
          ? "Three repositories are visible."
          : "Repository details are hidden."}
      </Typography.Text>
    </Stack>
  );
}
