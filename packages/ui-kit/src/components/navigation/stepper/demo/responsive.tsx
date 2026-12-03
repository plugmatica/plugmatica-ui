import { Stack, Typography, Button, Stepper } from "@plugmatica/ui-kit";
import { useState } from "react";

const stages = [
  { title: "Customer details", description: "Identity and legal information" },
  { title: "Operations", description: "Warehouses, transport, service rules" },
  {
    title: "Connectivity",
    description: "Credentials and channel verification",
  },
  { title: "Activation", description: "Approval and production readiness" },
];

/** Container queries follow the Stepper width, not the browser viewport. */
export default function StepperResponsiveDemo() {
  const [narrow, setNarrow] = useState(true);

  return (
    <Stack gap="lg" fullWidth>
      <Stack direction="row" wrap gap="md">
        <Button
          variant={narrow ? "solid" : "outlined"}
          onClick={() => setNarrow(true)}
        >
          Narrow container
        </Button>
        <Button
          variant={narrow ? "outlined" : "solid"}
          onClick={() => setNarrow(false)}
        >
          Available width
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        {narrow
          ? "Constrained to a small container; steps stack."
          : "Using available width; steps align horizontally when the container is wider than 40rem."}
      </Typography.Text>
      <Stack width={narrow ? 384 : "100%"} shrink>
        <Stepper
          items={stages}
          value={1}
          aria-label="Responsive activation progress"
        />
      </Stack>
    </Stack>
  );
}
