/** Semantic state colours and the public toast variant API. */
import * as React from "react";
import {
  AppToastProvider,
  Button,
  useToast,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

function Controls() {
  const { toast } = useToast();
  const [last, setLast] = React.useState("None");
  return (
    <Stack gap="md" align="start">
      <Stack direction="row" wrap gap="sm">
        {(["success", "warning", "info", "destructive"] as const).map(
          (variant) => (
            <Button
              key={variant}
              variant="outlined"
              size="sm"
              onClick={() => {
                toast({
                  id: `variant-${variant}`,
                  variant,
                  title: `${variant} notification`,
                  description: "The accent communicates its semantic state.",
                });
                setLast(variant);
              }}
            >
              {variant}
            </Button>
          ),
        )}
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Last variant: {last}.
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
