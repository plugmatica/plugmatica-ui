import * as React from "react";
import { Badge, Button, HStack, Stack } from "@plugmatica/ui-kit";

const categories = ["Payments", "Team access", "Billing", "Account security", "Reports"];

export default function HorizontalStackDemo() {
  const [wrap, setWrap] = React.useState(true);

  return (
    <Stack align="stretch" gap="sm" fullWidth className="max-w-md">
      <HStack align="center" gap="sm" justify="between" wrap>
        <strong className="text-sm">Responsive filter row</strong>
        <Button
          size="sm"
          variant="outlined"
          aria-pressed={wrap}
          onClick={() => setWrap((value) => !value)}
        >
          {wrap ? "Disable wrapping" : "Enable wrapping"}
        </Button>
      </HStack>
      <div className="w-full min-w-0 overflow-x-auto rounded-md border p-3">
        <HStack gap="sm" wrap={wrap}>
          {categories.map((category) => (
            <Badge key={category} variant="secondary">{category}</Badge>
          ))}
        </HStack>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {wrap ? "Wrap is on: tags can flow to another line." : "Wrap is off: the row scrolls horizontally when needed."}
      </p>
    </Stack>
  );
}
