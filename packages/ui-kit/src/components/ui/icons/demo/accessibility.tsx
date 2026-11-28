import { Button, Icon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function IconAccessibilityDemo() {
  const [missing, setMissing] = useState(false);

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Icon name="Check" className="text-success" aria-hidden={false} />
        <span>Decorative icon: remains hidden even when conflicting aria-hidden=false is forwarded; adjacent text carries the meaning.</span>
      </div>
      <div className="flex items-center gap-2">
        <Icon
          name="TriangleAlert"
          decorative={false}
          role="img"
          aria-label="Warning: check configuration"
          className="text-warning"
        />
        <span>Meaningful standalone SVG has a role and accessible label.</span>
      </div>
      <Button variant="outlined" onClick={() => setMissing((value) => !value)}>
        {missing ? "Restore known icon" : "Show missing icon"}
      </Button>
      <div aria-live="polite" className="flex items-center gap-2">
        <Icon
          name={missing ? "MissingIcon" : "Check"}
          renderFallback={() => <span role="status">Custom text fallback: icon unavailable</span>}
        />
        {!missing && <span>Known icon (custom fallback not called)</span>}
      </div>
    </div>
  );
}
