import {
  Card,
  ScrollArea,
  Separator,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicScrollAreaDemo() {
  return (
    <Stack align="start">
      <Card variant="outline" title="Tags" density="compact">
        <ScrollArea
          width={256}
          height={192}
          viewportProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Version tags",
          }}
        >
          <Stack gap="sm">
            {Array.from({ length: 50 }, (_, index) => (
              <React.Fragment key={index}>
                <Typography.Text size="sm">
                  v1.2.0-beta.{50 - index}
                </Typography.Text>
                {index !== 49 && <Separator decorative />}
              </React.Fragment>
            ))}
          </Stack>
        </ScrollArea>
      </Card>
    </Stack>
  );
}
