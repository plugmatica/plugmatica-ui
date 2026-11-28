import * as React from "react";
import { Rate } from "@plugmatica/ui-kit";

/** Different counts are independent controlled inputs; ten stars may wrap narrowly. */
export default function App() {
  const [confidence, setConfidence] = React.useState(2);
  const [score, setScore] = React.useState(7);
  return (
    <div className="grid max-w-sm gap-4">
      <section className="grid gap-2">
        <p className="text-sm font-medium">Three-point confidence</p>
        <Rate aria-label="Confidence" count={3} value={confidence} onValueChange={setConfidence} />
        <span className="text-sm text-muted-foreground">{confidence} / 3</span>
      </section>
      <section className="grid gap-2">
        <p className="text-sm font-medium">Ten-point score</p>
        <Rate aria-label="Quality score" count={10} value={score} onValueChange={setScore} />
        <span className="text-sm text-muted-foreground">{score} / 10</span>
      </section>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Confidence {confidence} of 3; quality {score} of 10.
      </p>
    </div>
  );
}
