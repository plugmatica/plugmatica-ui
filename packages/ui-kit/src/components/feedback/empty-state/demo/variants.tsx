import { Button, EmptyState, Icons } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [integrationAdded, setIntegrationAdded] = React.useState(false);
  const [inboxMessage, setInboxMessage] = React.useState("Choose an inbox action to see its local outcome.");

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section aria-label="Integration empty state">
        {integrationAdded ? (
          <div className="grid gap-3">
            <p role="status">Sample integration added in this example. No external connection was made.</p>
            <Button variant="outlined" onClick={() => setIntegrationAdded(false)}>Reset example</Button>
          </div>
        ) : (
          <EmptyState
            variant="info"
            size="sm"
            icon={<Icons.Info aria-hidden="true" />}
            title="No integrations configured"
            description="Add a sample integration to see the owning view update."
            actions={[{ key: "add-integration", label: "Add sample integration" }]}
            onAction={(action) => {
              if (action.key === "add-integration") setIntegrationAdded(true);
            }}
          />
        )}
      </section>
      <section aria-label="Ordered inbox actions" className="grid gap-3">
        <EmptyState
          size="lg"
          icon={<Icons.Inbox aria-hidden="true" />}
          title="Inbox is clear"
          description="Actions are rendered in the order declared below, with stable keys."
          actions={[
            { key: "view-history", label: "View history", variant: "text" },
            { key: "refresh", label: "Refresh", color: "primary" },
            { key: "show-help", label: "Show help", variant: "outlined" },
          ]}
          onAction={(action) => {
            if (action.key === "view-history") setInboxMessage("No earlier items in this sample.");
            if (action.key === "refresh") setInboxMessage("Sample inbox checked: no new items.");
            if (action.key === "show-help") setInboxMessage("Items appear here when they need attention.");
          }}
        />
        <p role="status" className="text-sm">{inboxMessage}</p>
      </section>
    </div>
  );
};

export default App;
