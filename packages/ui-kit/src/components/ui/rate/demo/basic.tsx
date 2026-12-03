import * as React from "react";
import { Rate, Stack, Typography } from "@plugmatica/ui-kit";

/** Controlled feedback and a non-interactive prior score. */
export default function App() {
  const [rating, setRating] = React.useState(3);
  return (
    <Stack width={384} gap="lg">
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          How useful was this page?
        </Typography.Text>
        <Rate
          aria-label="Page usefulness"
          value={rating}
          onValueChange={setRating}
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Previous rating (disabled)
        </Typography.Text>
        <Rate aria-label="Previous rating" value={4} disabled />
      </Stack>
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        Your selection: {rating === 0 ? "Not rated" : `${rating} of 5 stars`}{" "}
        (local preview)
      </Typography.Text>
    </Stack>
  );
}
