import * as React from "react";
import { Button, NumberRange, Stack, Typography } from "@plugmatica/ui-kit";

/** defaultValue controls initial state; a key remount deliberately resets it. */
export default function App() {
  const [version, reset] = React.useReducer((n: number) => n + 1, 0);
  const [committed, setCommitted] = React.useState<
    [number | null, number | null]
  >([25, 75]);
  const handleReset = () => {
    setCommitted([25, 75]);
    reset();
  };
  return (
    <Stack width={384} gap="md">
      <NumberRange
        key={version}
        aria-label="Quantity"
        defaultValue={[25, 75]}
        onValueChange={setCommitted}
        min={0}
        max={100}
      />
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        Last committed range: {committed[0] ?? "empty"} to{" "}
        {committed[1] ?? "empty"}
      </Typography.Text>
      <Button type="button" variant="outlined" onClick={handleReset}>
        Reset uncontrolled example
      </Button>
    </Stack>
  );
}
