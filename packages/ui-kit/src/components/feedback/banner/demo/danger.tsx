import { Banner, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** A deterministic retry/diagnostics workflow. No server is contacted. */
export default function BannerDangerDemo() {
  const [connected, setConnected] = React.useState(false);
  const [showDetails, setShowDetails] = React.useState(false);
  const diagnosticsId = React.useId();

  return (
    <Stack gap="md" align="start">
      <Banner
        variant={connected ? "success" : "danger"}
        title={connected ? "Connection restored (demo)" : "Sync failed"}
        description={
          connected
            ? "The simulated retry succeeded. No request was sent."
            : "The example connection is offline. You can retry or view the local error details."
        }
        action={
          connected ? (
            <Button
              size="sm"
              variant="outlined"
              onClick={() => setConnected(false)}
            >
              Simulate failure again
            </Button>
          ) : (
            <Stack direction="row" wrap gap="sm">
              <Button
                size="sm"
                onClick={() => {
                  setConnected(true);
                  setShowDetails(false);
                }}
              >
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
            </Stack>
          )
        }
      />
      {!connected && (
        <Typography.Text
          as="p"
          id={diagnosticsId}
          hidden={!showDetails}
          size="sm"
        >
          Simulated timeout: the remote endpoint did not respond. This is local
          sample data.
        </Typography.Text>
      )}
      <Typography.Text as="p" role="status">
        {connected
          ? "Demo connection is restored."
          : "Demo connection is offline."}
      </Typography.Text>
    </Stack>
  );
}
