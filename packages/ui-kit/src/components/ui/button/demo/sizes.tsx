import { Button } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonSizesDemo() {
  const [selected, setSelected] = useState("Choose a size preset");
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => setSelected("Small (sm)")}>Small</Button>
        <Button size="md" onClick={() => setSelected("Medium (md)")}>Medium</Button>
        <Button size="lg" onClick={() => setSelected("Large (lg)")}>Large</Button>
      </div>
      <p role="status" aria-live="polite">{selected} (local demo)</p>
    </div>
  );
}
