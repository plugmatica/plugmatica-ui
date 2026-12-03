import { Card, ScrollArea, Stack, Typography } from "@plugmatica/ui-kit";

export default function BothAxesScrollAreaDemo() {
  return (
    <Stack gap="sm" align="start">
      <Card variant="outline" density="compact">
        <ScrollArea
          orientation="both"
          showShadow
          width={256}
          height={192}
          viewportProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Two-dimensional scrollable schedule",
          }}
        >
          <Stack direction="row" gap="sm" align="stretch">
            {Array.from({ length: 5 }, (_, column) => (
              <Stack key={column} gap="sm">
                {Array.from({ length: 5 }, (_, row) => (
                  <Card key={row} variant="subtle" density="compact">
                    <Stack gap="xs" paddingBlock="sm" align="center">
                      <Typography.Text size="sm" nowrap>
                        Row {row + 1}, Col {column + 1}
                      </Typography.Text>
                      <Typography.Text size="xs" color="muted">
                        Scheduled
                      </Typography.Text>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            ))}
          </Stack>
        </ScrollArea>
      </Card>
      <Typography.Text as="p" size="sm" color="muted">
        Scroll in both directions to inspect the schedule.
      </Typography.Text>
    </Stack>
  );
}
