/** Basic notification and actionable recovery (simulated locally). */
import * as React from "react";
import {
  AppToastProvider,
  useToast,
  Button,
  Icons,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

function Controls() {
  const { toast, dismiss } = useToast();
  const [lastAction, setLastAction] = React.useState("No action yet");
  const showError = () => {
    const id = toast({
      id: "basic-error",
      variant: "destructive",
      title: "Upload failed",
      description: "This is a local demo: no upload was attempted.",
      actions: (
        <Button
          variant="outlined"
          size="sm"
          onClick={() => {
            dismiss(id);
            setLastAction("Retry simulated locally");
          }}
        >
          Retry locally
        </Button>
      ),
    });
    setLastAction("Failure notification shown");
  };
  return (
    <Stack gap="md" align="start">
      <Stack direction="row" wrap gap="sm">
        <Button
          variant="outlined"
          onClick={() => {
            toast({
              id: "basic-confirmation",
              title: "Draft saved",
              description: "Local demo confirmation",
              icon: <Icons.Check aria-hidden="true" />,
            });
            setLastAction("Local draft saved");
          }}
        >
          Show confirmation
        </Button>
        <Button variant="outlined" onClick={showError}>
          Show recoverable error
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {lastAction}
      </Typography.Text>
    </Stack>
  );
}
export default function App() {
  return (
    <AppToastProvider>
      <Controls />
    </AppToastProvider>
  );
}
