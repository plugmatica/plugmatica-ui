/** Compare all public size presets (no hidden CSS overrides). */
import * as React from "react";
import {
  AppToastProvider,
  Button,
  useToast,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

function Controls() {
  const { toast, dismiss } = useToast();
  const [last, setLast] = React.useState("None");
  return (
    <Stack gap="md" align="start">
      <Stack direction="row" wrap gap="sm">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Button
            key={size}
            size="sm"
            variant="outlined"
            onClick={() => {
              toast({
                id: `size-${size}`,
                size,
                title: `${size.toUpperCase()} notification`,
                description:
                  "Padding and title/description text follow this size.",
                duration: 0,
              });
              setLast(size);
            }}
          >
            Show {size}
          </Button>
        ))}
        <Button
          size="sm"
          variant="outlined"
          onClick={() => {
            dismiss();
            setLast("None");
          }}
        >
          Dismiss examples
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Last size shown: {last}; notifications persist for comparison.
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
