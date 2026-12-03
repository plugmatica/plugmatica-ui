import * as React from "react";
import { Button, Rate, Stack, Typography } from "@plugmatica/ui-kit";

/** Selecting an already-selected star clears when allowClear is enabled. */
export default function App() {
  const [rating, setRating] = React.useState(4);
  return (
    <Stack width={384} gap="md">
      <Rate
        aria-label="Clearable rating"
        value={rating}
        onValueChange={setRating}
        allowClear
      />
      <Typography.Text as="p" size="sm" color="muted">
        Click the selected star again to clear the selection.
      </Typography.Text>
      <Button type="button" variant="outlined" onClick={() => setRating(0)}>
        Clear rating explicitly
      </Button>
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        Current value: {rating === 0 ? "Not rated" : `${rating} stars`}
      </Typography.Text>
    </Stack>
  );
}
