import { Stack, Typography, Stepper } from "@plugmatica/ui-kit";

const stages = [
  { title: "Configure", description: "Workspace preferences" },
  { title: "Connect", description: "Credentials and integrations" },
  { title: "Ready", description: "Activation complete" },
];

/** Compare orientation and indicator sizes without introducing click handlers. */
export default function StepperOrientationDemo() {
  return (
    <Stack gap="xl" fullWidth>
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Horizontal • small indicators
        </Typography.Text>
        <Stepper
          items={stages}
          value={1}
          size="sm"
          aria-label="Compact horizontal progress"
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Vertical • large indicators
        </Typography.Text>
        <Stepper
          items={stages}
          value={1}
          size="lg"
          direction="vertical"
          aria-label="Large vertical progress"
        />
      </Stack>
    </Stack>
  );
}
