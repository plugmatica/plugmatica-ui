/** A simple uncontrolled popover with real, locally editable content. */
import * as React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
  Input,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const App = () => {
  const [width, setWidth] = React.useState("100%");
  const [height, setHeight] = React.useState("25px");
  return (
    <Stack align="start" gap="md">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outlined">Edit layer dimensions</Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <Stack gap="md">
            <Stack gap="xs">
              <Typography.Text as="h4" weight="medium">
                Layer dimensions
              </Typography.Text>
              <Typography.Text as="p" size="sm" color="muted">
                Values update the local preview below.
              </Typography.Text>
            </Stack>
            <Stack gap="xs">
              <Typography.Text
                as="label"
                size="sm"
                htmlFor="popover-layer-width"
              >
                Width
              </Typography.Text>
              <Input
                id="popover-layer-width"
                value={width}
                onChange={(event) => setWidth(event.target.value)}
              />
            </Stack>
            <Stack gap="xs">
              <Typography.Text
                as="label"
                size="sm"
                htmlFor="popover-layer-height"
              >
                Height
              </Typography.Text>
              <Input
                id="popover-layer-height"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
              />
            </Stack>
          </Stack>
        </PopoverContent>
      </Popover>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Draft layer: {width || "—"} × {height || "—"} (local preview only)
      </Typography.Text>
    </Stack>
  );
};
export default App;
