import { Grid, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";

const sharedProps = {
  value: 96.8,
  format: { type: "percent" as const },
  supportingText: "Delivered within SLA",
  meta: "Target 97%",
  icon: <Icon name="Truck" />,
  variant: "panel" as const,
};

export default function StatIconLayoutsDemo() {
  return (
    <Grid layout="auto-fit" minItemWidth={250} gap="lg" align="stretch">
      <Stack gap="sm">
        <Typography.Text weight="semibold">Inline (default)</Typography.Text>
        <Stat
          value={sharedProps.value}
          format={sharedProps.format}
          supportingText={sharedProps.supportingText}
          meta={sharedProps.meta}
          icon={sharedProps.icon}
          variant={sharedProps.variant}
          label="On-time delivery"
          footer="Icon stays in the label row"
        />
      </Stack>

      <Stack gap="sm">
        <Typography.Text weight="semibold">Leading · top</Typography.Text>
        <Stat
          value={sharedProps.value}
          format={sharedProps.format}
          supportingText={sharedProps.supportingText}
          meta={sharedProps.meta}
          icon={sharedProps.icon}
          variant={sharedProps.variant}
          label="On-time delivery"
          iconLayout="leading"
          iconAlign="top"
          footer="Icon aligns with the start of the metric body"
        />
      </Stack>

      <Stack gap="sm">
        <Typography.Text weight="semibold">Leading · center</Typography.Text>
        <Stat
          value={sharedProps.value}
          format={sharedProps.format}
          supportingText={sharedProps.supportingText}
          meta={sharedProps.meta}
          icon={sharedProps.icon}
          variant={sharedProps.variant}
          label="On-time delivery"
          iconLayout="leading"
          iconAlign="center"
          footer="Icon centres beside the complete metric body"
        />
      </Stack>
    </Grid>
  );
}
