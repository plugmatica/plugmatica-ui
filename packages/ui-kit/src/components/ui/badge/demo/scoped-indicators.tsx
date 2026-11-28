import { Badge } from "@plugmatica/ui-kit";
import type * as React from "react";

/** Style-only local overrides: no component API or global theme mutation. */
export default function BadgeScopedIndicatorsDemo() {
  const indicatorOverride = {
    "--pm-badge-indicator-dot-size-md": "var(--pm-space-2)",
    "--pm-badge-indicator-gap": "var(--pm-space-2)",
  } as React.CSSProperties;

  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">Default token values</span>
        <Badge variant="success" indicator="dot">Connected</Badge>
      </div>
      <div className="flex flex-col gap-2" style={indicatorOverride}>
        <span className="text-xs text-muted-foreground">Scoped indicator size and gap</span>
        <Badge variant="success" indicator="dot">Connected</Badge>
      </div>
    </div>
  );
}
