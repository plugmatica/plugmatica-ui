import { Card, Grid, Typography } from "@plugmatica/ui-kit";

export default function NestedPanelCardDemo() {
  return (
    <Card
      title="Workspace dashboard"
      description="Nested surfaces keep distinct ownership of chrome and content."
      density="relaxed"
    >
      <Grid layout="auto-fit" minItemWidth={200} gap="sm">
        <Card
          variant="panel"
          title="Import status"
          density="compact"
          dividers="none"
        >
          <Typography.Text as="p" size="sm">
            12 records scanned in this local example.
          </Typography.Text>
        </Card>
        <Card variant="panel" title="Queue" density="compact" dividers="none">
          <Typography.Text as="p" size="sm">
            2 jobs awaiting review.
          </Typography.Text>
        </Card>
      </Grid>
    </Card>
  );
}
