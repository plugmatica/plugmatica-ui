import {
  Card,
  ScrollArea,
  Separator,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function ShadowScrollAreaDemo() {
  return (
    <Stack align="start">
      <Card
        title="Shadow Overlay Example"
        description="Scroll to see the shadow overlays appear or disappear at the boundaries."
        variant="outline"
        density="compact"
      >
        <ScrollArea
          showShadow
          width={256}
          height={192}
          viewportProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Scrollable list with shadows",
          }}
        >
          <Stack gap="sm" paddingBlock="sm">
            {Array.from({ length: 20 }, (_, index) => (
              <React.Fragment key={index}>
                <Typography.Text size="sm">
                  List Item {index + 1}
                </Typography.Text>
                {index !== 19 && <Separator decorative />}
              </React.Fragment>
            ))}
          </Stack>
        </ScrollArea>
      </Card>
    </Stack>
  );
}
