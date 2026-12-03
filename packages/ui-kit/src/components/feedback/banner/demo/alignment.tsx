import * as React from "react";
import { Banner, Button, Icon, Stack } from "@plugmatica/ui-kit";

/** Compare message alignment with an action, a close control and no icon. */
export default function BannerAlignmentDemo() {
  const [checked, setChecked] = React.useState(false);
  const [visible, setVisible] = React.useState(true);

  return (
    <Stack gap="md" align="stretch">
      <Banner
        variant="info"
        icon={<Icon name="Radio" />}
        description={
          checked ? "Local example checked." : "Local example ready for review."
        }
        action={
          <Button
            size="sm"
            variant="text"
            onClick={() => setChecked((value) => !value)}
          >
            {checked ? "Reset check" : "Check example"}
          </Button>
        }
      />
      {visible ? (
        <Banner
          variant="warning"
          title="Example details"
          description="The title and description stay together beside the icon. In narrow containers, the close control wraps below the message."
          onClose={() => setVisible(false)}
        />
      ) : (
        <Stack direction="row">
          <Button size="sm" onClick={() => setVisible(true)}>
            Restore example
          </Button>
        </Stack>
      )}
      <Banner
        icon={null}
        description="A persistent notice without a leading icon or action."
      />
    </Stack>
  );
}
