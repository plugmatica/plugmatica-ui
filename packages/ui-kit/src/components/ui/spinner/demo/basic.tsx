import { Spinner, Stack, Typography } from "@plugmatica/ui-kit";

// Minimal decorative loading indicator with a single visible status message.
export default function App() {
  return (
    <Stack direction="row" align="center" gap="sm" aria-busy="true">
      <Spinner />
      <Typography.Text role="status">Loading example content…</Typography.Text>
    </Stack>
  );
}
