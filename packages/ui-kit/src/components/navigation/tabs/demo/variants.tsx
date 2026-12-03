import { Stack, Typography, Grid, Tabs } from "@plugmatica/ui-kit";

const items = [
  {
    label: "Summary",
    value: "summary",
    content: (
      <Typography.Text as="p">
        Summary panel for this presentation style.
      </Typography.Text>
    ),
  },
  {
    label: "Details",
    value: "details",
    content: (
      <Typography.Text as="p">
        Detailed panel for this presentation style.
      </Typography.Text>
    ),
  },
];

export default function TabsVariantsDemo() {
  return (
    <Grid layout="auto-fit" minItemWidth={280} gap="xl">
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Solid
        </Typography.Text>
        <Tabs
          items={items}
          defaultValue="summary"
          variant="solid"
          tabListAriaLabel="Solid example"
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Underline
        </Typography.Text>
        <Tabs
          items={items}
          defaultValue="summary"
          variant="underline"
          tabListAriaLabel="Underline example"
        />
      </Stack>
    </Grid>
  );
}
