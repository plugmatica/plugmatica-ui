import { Callout, Stack } from "@plugmatica/ui-kit";

export default function BasicStackDemo() {
  return (
    <Stack gap="lg" className="w-full max-w-lg">
      <Stack gap="sm" padding="md" className="rounded-md border">
        <strong>Default column: children stretch</strong>
        <div className="rounded bg-muted px-3 py-2 text-sm">Account summary</div>
        <Callout
          variant="success"
          title="Saved locally"
          description="The callout shares the available column width without width utilities."
        />
      </Stack>
      <Stack gap="sm" align="start" padding="md" className="rounded-md border">
        <strong>Opt-in content sizing</strong>
        <span className="rounded bg-muted px-3 py-2 text-sm">
          align="start" keeps this content-sized
        </span>
      </Stack>
    </Stack>
  );
}
