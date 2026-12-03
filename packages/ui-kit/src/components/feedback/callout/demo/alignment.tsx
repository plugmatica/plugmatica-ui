import * as React from "react";
import { Button, Callout, Icon, Stack } from "@plugmatica/ui-kit";

/** Compare plain and titled messages with different icon and action sizes. */
export default function CalloutAlignmentDemo() {
  const [checked, setChecked] = React.useState(false);

  return (
    <Stack gap="md" align="stretch">
      <Callout
        size="sm"
        icon={<Icon name="Radio" size={16} />}
        description={
          checked ? "Local example checked." : "Local example ready for review."
        }
        actions={
          <Button
            size="sm"
            variant="text"
            onClick={() => setChecked((value) => !value)}
          >
            {checked ? "Reset check" : "Check example"}
          </Button>
        }
      />
      <Callout
        variant="warning"
        icon={<Icon name="ShieldAlert" size={24} />}
        description="Use only public or synthetic data in this example."
      />
      <Callout
        variant="info"
        icon={<Icon name="Info" size={16} />}
        title="Example details"
        description="A title and description remain a single message group, even when the description wraps in a narrow container."
      />
    </Stack>
  );
}
