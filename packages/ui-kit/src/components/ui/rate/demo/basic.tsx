import * as React from "react";
import { Rate } from "@plugmatica/ui-kit";

/** Controlled feedback and a non-interactive prior score. */
export default function App() {
  const [rating, setRating] = React.useState(3);
  return (
    <div className="grid max-w-sm gap-4">
      <section className="grid gap-2">
        <p className="text-sm font-medium">How useful was this page?</p>
        <Rate aria-label="Page usefulness" value={rating} onValueChange={setRating} />
      </section>
      <section className="grid gap-2">
        <p className="text-sm font-medium">Previous rating (disabled)</p>
        <Rate aria-label="Previous rating" value={4} disabled />
      </section>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Your selection: {rating === 0 ? "Not rated" : `${rating} of 5 stars`} (local preview)
      </p>
    </div>
  );
}
