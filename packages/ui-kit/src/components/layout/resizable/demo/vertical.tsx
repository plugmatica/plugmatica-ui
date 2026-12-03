import * as React from "react";
import {
  Card,
  Stack,
  Typography,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** A height-bounded vertical workspace split with a keyboard operable separator. */
const App: React.FC = () => (
  <Stack gap="sm">
    <Typography.Text as="p" size="sm" color="muted">
      Drag the horizontal divider, or focus it and use Up/Down Arrow.
    </Typography.Text>
    <Card variant="outline" contentInset="none">
      <Stack gap="none" fullWidth height={240} shrink>
        <ResizablePanelGroup direction="vertical">
          <ResizablePanel defaultSize="35%" minSize="20%">
            <Stack
              direction="row"
              align="center"
              justify="center"
              grow
              shrink
              gap="sm"
              padding="lg"
            >
              <Typography.Text weight="semibold">Query editor</Typography.Text>
            </Stack>
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize editor and results" />
          <ResizablePanel defaultSize="65%" minSize="20%">
            <Stack
              direction="row"
              align="center"
              justify="center"
              grow
              shrink
              gap="sm"
              padding="lg"
            >
              <Typography.Text weight="semibold">Results</Typography.Text>
            </Stack>
          </ResizablePanel>
        </ResizablePanelGroup>
      </Stack>
    </Card>
  </Stack>
);

export default App;
