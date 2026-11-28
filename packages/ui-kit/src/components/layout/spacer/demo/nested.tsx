import { Badge, Button, Card, Spacer, Stack } from "@plugmatica/ui-kit";
import * as React from "react";

export default function NestedSpacerDemo() {
  const [showDetails, setShowDetails] = React.useState(false);

  return (
    <Card className="max-w-xl">
      <Stack direction="row" gap="none" align="center" className="min-w-0">
        <strong className="min-w-0 truncate text-sm">Project Atlas</strong>
        <Spacer axis="x" size="sm" />
        <Badge variant="secondary">Active</Badge>
        {/* In a Stack, a growing horizontal Spacer pushes the final action to the end. */}
        <Spacer axis="x" className="flex-1" />
        <Button
          size="sm"
          variant="outlined"
          aria-expanded={showDetails}
          aria-controls="spacer-project-details"
          onClick={() => setShowDetails((open) => !open)}
        >
          {showDetails ? "Hide" : "Details"}
        </Button>
      </Stack>
      <Spacer axis="y" size="lg" />
      <p className="text-sm text-muted-foreground">
        The header uses horizontal spacers for fixed and flexible separation;
        the content below uses a vertical spacer between sections.
      </p>
      <div id="spacer-project-details" hidden={!showDetails}>
        <Spacer axis="y" size="sm" />
        <p role="status" className="text-sm">
          Local preview: Atlas is active and has three collaborators.
        </p>
      </div>
    </Card>
  );
}
