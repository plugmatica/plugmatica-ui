import * as React from "react";
import { Button, Rate } from "@plugmatica/ui-kit";

/** Selecting an already-selected star clears when allowClear is enabled. */
export default function App() {
  const [rating, setRating] = React.useState(4);
  return (
    <div className="grid max-w-sm gap-3">
      <Rate aria-label="Clearable rating" value={rating} onValueChange={setRating} allowClear />
      <p className="text-sm text-muted-foreground">Click the selected star again to clear the selection.</p>
      <Button type="button" variant="outlined" onClick={() => setRating(0)}>Clear rating explicitly</Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Current value: {rating === 0 ? "Not rated" : `${rating} stars`}
      </p>
    </div>
  );
}
