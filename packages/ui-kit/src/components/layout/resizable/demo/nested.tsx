import * as React from "react";
import {
  Card,
  Stack,
  Typography,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** Nested axes have independent percentages and constraints. */
const App: React.FC = () => (
  <Stack gap="sm">
    <Typography.Text as="p" size="sm" color="muted">
      The outer inspector stays between 20% and 40% of the width. Resize the
      editor and console independently along the vertical axis.
    </Typography.Text>
    <Card variant="outline" contentInset="none">
      <Stack gap="none" fullWidth height={400} shrink>
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize="30%" maxSize="40%" minSize="20%">
            <Stack
              direction="row"
              align="center"
              justify="center"
              grow
              shrink
              gap="sm"
              padding="lg"
            >
              <Typography.Text weight="semibold">Inspector</Typography.Text>
            </Stack>
          </ResizablePanel>
          <ResizableHandle
            withHandle
            aria-label="Resize inspector and workspace"
          />
          <ResizablePanel defaultSize="70%" minSize="40%">
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize="60%" minSize="25%">
                <Stack
                  direction="row"
                  align="center"
                  justify="center"
                  grow
                  shrink
                  gap="sm"
                  padding="lg"
                >
                  <Typography.Text weight="semibold">Editor</Typography.Text>
                </Stack>
              </ResizablePanel>
              <ResizableHandle
                withHandle
                aria-label="Resize editor and console"
              />
              <ResizablePanel defaultSize="40%" minSize="20%">
                <Stack
                  direction="row"
                  align="center"
                  justify="center"
                  grow
                  shrink
                  gap="sm"
                  padding="lg"
                >
                  <Typography.Text weight="semibold">Console</Typography.Text>
                </Stack>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </Stack>
    </Card>
  </Stack>
);

export default App;
