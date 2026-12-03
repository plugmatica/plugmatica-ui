/** Placement and collision-avoidance via the public Radix placement props. */
import * as React from "react";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const App = () => {
  const [lastOpened, setLastOpened] = React.useState("none");
  return (
    <Stack gap="lg">
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Last requested side: {lastOpened}
      </Typography.Text>
      <Stack direction="row" wrap justify="center" gap="md" paddingBlock="xl">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Popover
            key={side}
            onOpenChange={(open) => {
              if (open) setLastOpened(side);
            }}
          >
            <PopoverTrigger asChild>
              <Button variant="outlined" size="sm">
                Open {side}
              </Button>
            </PopoverTrigger>
            <PopoverContent side={side} align="center" sideOffset={8}>
              <Stack gap="xs">
                <Typography.Text as="p" size="sm">
                  Requested side:{" "}
                  <Typography.Text size="sm" weight="semibold">
                    {side}
                  </Typography.Text>
                  .
                </Typography.Text>
                <Typography.Text as="p" size="sm" color="muted">
                  Radix may flip or shift to avoid viewport edges.
                </Typography.Text>
              </Stack>
            </PopoverContent>
          </Popover>
        ))}
      </Stack>
    </Stack>
  );
};
export default App;
