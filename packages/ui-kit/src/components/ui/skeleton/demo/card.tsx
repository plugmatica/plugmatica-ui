"use client";

import * as React from "react";
import {
  Avatar,
  Button,
  Card,
  Container,
  SkeletonAvatar,
  SkeletonText,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Replace a composed loading skeleton with local example content on demand. */
export default function App() {
  const [loading, setLoading] = React.useState(true);
  return (
    <Container size="sm" padding="none">
      <Stack gap="md">
        <Stack direction="row">
          <Button
            size="sm"
            variant="outlined"
            onClick={() => setLoading((current) => !current)}
          >
            {loading ? "Show loaded profile" : "Reload preview"}
          </Button>
        </Stack>
        <Typography.Text
          as="p"
          role="status"
          aria-live="polite"
          size="sm"
          color="muted"
        >
          {loading
            ? "Profile preview is loading."
            : "Profile preview is ready."}
        </Typography.Text>
        <Card
          role="region"
          aria-label="Profile card preview"
          aria-busy={loading}
          variant="outline"
        >
          <Stack gap="md">
            {loading ? (
              <>
                <Stack direction="row" align="center" gap="md">
                  <SkeletonAvatar />
                  <Stack grow gap="sm" align="start">
                    <SkeletonText height={16} width={128} />
                    <SkeletonText width={96} />
                  </Stack>
                </Stack>
                <Stack gap="sm">
                  <SkeletonText />
                  <SkeletonText width="83%" />
                  <SkeletonText width="67%" />
                </Stack>
              </>
            ) : (
              <>
                <Stack direction="row" align="center" gap="md">
                  <Avatar alt="" fallback="AC" size="lg" />
                  <Stack gap="xs" shrink>
                    <Typography.Text as="h4" weight="semibold">
                      Alex Chen
                    </Typography.Text>
                    <Typography.Text size="sm" color="muted">
                      Product design
                    </Typography.Text>
                  </Stack>
                </Stack>
                <Typography.Text as="p" size="sm">
                  Alex works with the team on reusable interface patterns and
                  accessible loading states.
                </Typography.Text>
              </>
            )}
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}
