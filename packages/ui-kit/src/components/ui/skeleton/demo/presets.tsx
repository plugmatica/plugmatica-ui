"use client";

import * as React from "react";
import {
  Button,
  Card,
  Grid,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonText,
  SkeletonTitle,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Compare token presets with their public width and height props. */
export default function App() {
  const [larger, setLarger] = React.useState(false);
  return (
    <Stack gap="md">
      <Stack direction="row">
        <Button
          size="sm"
          variant="outlined"
          aria-pressed={larger}
          onClick={() => setLarger((value) => !value)}
        >
          {larger ? "Restore preset sizes" : "Show larger overrides"}
        </Button>
      </Stack>
      <Card variant="outline">
        <Grid cols={2} gap="md">
          <Stack gap="sm" aria-label="Avatar placeholder">
            <Typography.Text size="sm" weight="medium">
              Avatar
            </Typography.Text>
            <SkeletonAvatar
              width={larger ? 48 : undefined}
              height={larger ? 48 : undefined}
            />
          </Stack>
          <Stack gap="sm" aria-label="Title placeholder">
            <Typography.Text size="sm" weight="medium">
              Title
            </Typography.Text>
            <SkeletonTitle
              width={larger ? "100%" : undefined}
              height={larger ? 32 : undefined}
            />
          </Stack>
          <Stack gap="sm" aria-label="Text placeholder">
            <Typography.Text size="sm" weight="medium">
              Text
            </Typography.Text>
            <SkeletonText height={larger ? 16 : undefined} />
          </Stack>
          <Stack gap="sm" aria-label="Button placeholder">
            <Typography.Text size="sm" weight="medium">
              Button
            </Typography.Text>
            <SkeletonButton
              width={larger ? "100%" : undefined}
              height={larger ? 40 : undefined}
            />
          </Stack>
        </Grid>
      </Card>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {larger
          ? "Public width and height props enlarge the placeholders without changing shared token defaults."
          : "Each placeholder uses its default component tokens."}
      </Typography.Text>
    </Stack>
  );
}
