import { Badge, Card } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    <Card
      title="Structured panel"
      description="Header and footer are visually separated."
      dividers="both"
      footer={
        <span className="text-xs text-muted-foreground">Updated just now</span>
      }
    >
      <p className="text-sm text-muted-foreground">
        Use dividers when a card behaves like a plugin panel with persistent
        header, content, and footer regions.
      </p>
    </Card>

    <Card
      title="Soft grouping"
      description="Content reads as one grouped surface."
      dividers="none"
      footer={
        <span className="text-xs text-muted-foreground">Optional footer</span>
      }
    >
      <p className="text-sm text-muted-foreground">
        Disable dividers when the content should feel more editorial or less
        chrome-heavy.
      </p>
    </Card>

    <Card
      title="Footer-only history"
      dividers="footer"
      footer={<span className="text-xs text-muted-foreground">3 prior changes</span>}
    >
      <p className="text-sm text-muted-foreground">
        Footer separators can be independent of the header.
      </p>
    </Card>

    <Card
      dividers="header"
      actions={<Badge variant="warning">Service unavailable</Badge>}
    >
      <p className="text-sm text-muted-foreground">
        Header chrome belongs to the whole semantic row. The divider remains
        continuous even when only the right-side action region is populated.
      </p>
    </Card>
  </div>
);

export default App;
