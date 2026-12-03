import * as React from "react";
import {
  Card,
  Stack,
  Typography,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** A minimal split view; drag the separator or focus it and use arrow keys. */
const App: React.FC = () => (
  <Stack gap="sm">
    <Typography.Text as="p" size="sm" color="muted">
      Drag the divider, or focus it with Tab and press Left/Right Arrow.
    </Typography.Text>
    <Card variant="outline" contentInset="none">
      <Stack gap="none" fullWidth height={200} shrink>
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize="50%" minSize="20%">
            <Stack
              direction="row"
              align="center"
              justify="center"
              grow
              shrink
              gap="sm"
              padding="lg"
            >
              <Typography.Text weight="semibold">Files</Typography.Text>
            </Stack>
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize files and preview" />
          <ResizablePanel defaultSize="50%" minSize="20%">
            <Stack
              direction="row"
              align="center"
              justify="center"
              grow
              shrink
              gap="sm"
              padding="lg"
            >
              <Typography.Text weight="semibold">Preview</Typography.Text>
            </Stack>
          </ResizablePanel>
        </ResizablePanelGroup>
      </Stack>
    </Card>
  </Stack>
);

export default App;
