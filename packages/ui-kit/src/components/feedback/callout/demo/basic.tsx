import { Callout, Icons, Stack } from "@plugmatica/ui-kit";

/** Each intent uses the same public Callout API. These are static sample messages. */
export default function CalloutVariantsDemo() {
  return (
    <Stack gap="md">
      <Callout
        variant="neutral"
        title="Workspace note"
        description="This example is informational and does not require an action."
      />
      <Callout
        variant="info"
        icon={<Icons.Info />}
        title="New capability"
        description="A team administrator can invite collaborators from workspace settings."
      />
      <Callout
        variant="success"
        icon={<Icons.Check />}
        title="Sample checks complete"
        description="The example configuration satisfies its local checks."
      />
      <Callout
        variant="warning"
        icon={<Icons.AlertTriangle />}
        title="Review access"
        description="Only workspace administrators should change these sample permissions."
      />
      <Callout
        variant="danger"
        icon={<Icons.AlertCircle />}
        title="Invalid sample value"
        description="Enter a supported value before proceeding with this example."
      />
    </Stack>
  );
}
