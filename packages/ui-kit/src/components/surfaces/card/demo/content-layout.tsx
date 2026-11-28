import * as React from "react";
import { Button, Card } from "@plugmatica/ui-kit";

export default function CardContentLayoutDemo() {
  const [refreshes, setRefreshes] = React.useState(0);
  const healthy = 8 + (refreshes % 2);
  const warnings = 3 - (refreshes % 2);
  return (
    <Card
      title="Embedded data surface"
      description="The body owns its full-bleed layout while Card owns header and footer chrome."
      actions={
        <Button size="sm" variant="text" onClick={() => setRefreshes((count) => count + 1)}>
          Refresh sample
        </Button>
      }
      contentInset="none"
      contentClassName="overflow-hidden"
      dividers="both"
      footer={<span role="status">12 local sample records · refreshed {refreshes} times</span>}
    >
      <div className="grid grid-cols-3 divide-x border-y bg-muted/30 text-center text-sm">
        <div className="p-3"><strong className="block text-lg">{healthy}</strong>Healthy</div>
        <div className="p-3"><strong className="block text-lg">{warnings}</strong>Warnings</div>
        <div className="p-3"><strong className="block text-lg">1</strong>Error</div>
      </div>
    </Card>
  );
}
