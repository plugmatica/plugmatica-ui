import * as React from "react";
import {
  Badge,
  Button,
  Card,
  Container,
  HStack,
  ScrollArea,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const categories = [
  "Payments",
  "Team access",
  "Billing",
  "Account security",
  "Reports",
];

export default function HorizontalStackDemo() {
  const [wrap, setWrap] = React.useState(true);

  return (
    <Container size="sm" padding="none">
      <Stack gap="sm">
        <HStack align="center" gap="sm" justify="between" wrap>
          <Typography.Text weight="semibold" size="sm">
            Responsive filter row
          </Typography.Text>
          <Button
            size="sm"
            variant="outlined"
            aria-pressed={wrap}
            onClick={() => setWrap((value) => !value)}
          >
            {wrap ? "Disable wrapping" : "Enable wrapping"}
          </Button>
        </HStack>
        <Card variant="outline" density="compact">
          {wrap ? (
            <HStack gap="sm" wrap>
              {categories.map((category) => (
                <Badge key={category} variant="secondary">
                  {category}
                </Badge>
              ))}
            </HStack>
          ) : (
            <ScrollArea orientation="horizontal" showShadow>
              <HStack gap="sm" wrap={false}>
                {categories.map((category) => (
                  <Badge key={category} variant="secondary">
                    {category}
                  </Badge>
                ))}
              </HStack>
            </ScrollArea>
          )}
        </Card>
        <Typography.Text as="p" role="status" size="sm" color="muted">
          {wrap
            ? "Wrap is on: tags can flow to another line."
            : "Wrap is off: the row scrolls horizontally when needed."}
        </Typography.Text>
      </Stack>
    </Container>
  );
}
