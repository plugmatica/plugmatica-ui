import { Card, Typography } from "@plugmatica/ui-kit";

export default function BasicCardDemo() {
  return (
    <Card
      title="Basic card"
      description="A simple card with a title, description and body content."
    >
      <Typography.Text as="p" size="sm" color="muted">
        Use cards to group related content and actions. They are ideal for small
        dashboards, settings panels, and feature highlights.
      </Typography.Text>
    </Card>
  );
}
