import { Card } from "@plugmatica/ui-kit";

export default function NestedPanelCardDemo() {
  return (
    <Card title="Workspace dashboard" description="Nested surfaces keep distinct ownership of chrome and content." density="relaxed">
      <div className="grid gap-3 sm:grid-cols-2">
        <Card variant="panel" title="Import status" density="compact" dividers="none">
          <p>12 records scanned in this local example.</p>
        </Card>
        <Card variant="panel" title="Queue" density="compact" dividers="none">
          <p>2 jobs awaiting review.</p>
        </Card>
      </div>
    </Card>
  );
}
