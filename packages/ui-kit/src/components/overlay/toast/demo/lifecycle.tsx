/** Persistent notification life cycle, individual and batch dismissal. */
import * as React from "react";
import {
  AppToastProvider,
  Button,
  useToast,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

function Controls() {
  const { toast, dismiss, toasts } = useToast();
  const [lastId, setLastId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState("No persistent toast created");
  return (
    <Stack gap="md" align="start">
      <Stack direction="row" wrap gap="sm">
        <Button
          onClick={() => {
            const id = toast({
              title: "Persistent notification",
              description: "Stays open until dismissed",
              duration: 0,
            });
            setLastId(id);
            setFeedback("Persistent toast added");
          }}
        >
          Add persistent toast
        </Button>
        <Button
          variant="outlined"
          disabled={!lastId || !toasts.some((item) => item.id === lastId)}
          onClick={() => {
            if (lastId) dismiss(lastId);
            setFeedback("Latest notification dismissed");
          }}
        >
          Dismiss latest
        </Button>
        <Button
          variant="outlined"
          disabled={!toasts.length}
          onClick={() => {
            dismiss();
            setFeedback("All notifications dismissed");
          }}
        >
          Dismiss all
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Active toasts: {toasts.length}. {feedback}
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
