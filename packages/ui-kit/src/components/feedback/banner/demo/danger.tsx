import { Banner, Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** A deterministic retry/diagnostics workflow. No server is contacted. */
export default function BannerDangerDemo() {
  const [connected, setConnected] = React.useState(false);
  const [showDetails, setShowDetails] = React.useState(false);
  const diagnosticsId = React.useId();

  return (
    <div>
      <Banner
        variant={connected ? "success" : "danger"}
        title={connected ? "Connection restored (demo)" : "Sync failed"}
        description={connected
          ? "The simulated retry succeeded. No request was sent."
          : "The example connection is offline. You can retry or view the local error details."}
        action={connected ? (
          <Button size="sm" variant="outlined" onClick={() => setConnected(false)}>
            Simulate failure again
          </Button>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--pm-space-2)" }}>
            <Button size="sm" onClick={() => { setConnected(true); setShowDetails(false); }}>
              Retry (demo)
            </Button>
            <Button
              variant="outlined"
              size="sm"
              aria-expanded={showDetails}
              aria-controls={diagnosticsId}
              onClick={() => setShowDetails((value) => !value)}
            >
              {showDetails ? "Hide details" : "Details"}
            </Button>
          </div>
        )}
      />
      {!connected && (
        <p id={diagnosticsId} hidden={!showDetails}>
          Simulated timeout: the remote endpoint did not respond. This is local sample data.
        </p>
      )}
      <p role="status">{connected ? "Demo connection is restored." : "Demo connection is offline."}</p>
    </div>
  );
}
