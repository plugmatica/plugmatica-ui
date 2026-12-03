import * as React from "react";
import { NumberRange, Stack, Typography } from "@plugmatica/ui-kit";

/** Controlled price filter: both numeric endpoints drive one application range. */
export default function App() {
  const [price, setPrice] = React.useState<[number | null, number | null]>([
    10, 50,
  ]);
  return (
    <Stack width={384} gap="md">
      <Typography.Text as="p" size="sm" weight="medium">
        Price filter (£)
      </Typography.Text>
      <NumberRange
        aria-label="Price"
        value={price}
        onValueChange={setPrice}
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
        Showing results from £{price[0] ?? 0} to £{price[1] ?? 100} (local
        preview)
      </Typography.Text>
    </Stack>
  );
}
