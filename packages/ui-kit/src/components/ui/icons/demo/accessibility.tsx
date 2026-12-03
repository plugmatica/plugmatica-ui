import { Button, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function IconAccessibilityDemo() {
  const [missing, setMissing] = useState(false);
  return (
    <Stack gap="lg">
      <Stack direction="row" align="center" gap="sm">
        <Icon name="Check" tone="success" aria-hidden={false} />
        <Typography.Text size="sm">
          Decorative icon: remains hidden even when conflicting
          aria-hidden=false is forwarded; adjacent text carries the meaning.
        </Typography.Text>
      </Stack>
      <Stack direction="row" align="center" gap="sm">
        <Icon
          name="TriangleAlert"
          decorative={false}
          role="img"
          aria-label="Warning: check configuration"
          tone="warning"
        />
        <Typography.Text size="sm">
          Meaningful standalone SVG has a role and accessible label.
        </Typography.Text>
      </Stack>
      <Stack direction="row">
        <Button
          variant="outlined"
          onClick={() => setMissing((value) => !value)}
        >
          {missing ? "Restore known icon" : "Show missing icon"}
        </Button>
      </Stack>
      <Stack direction="row" align="center" gap="sm" wrap aria-live="polite">
        <Icon
          name={missing ? "MissingIcon" : "Check"}
          renderFallback={() => (
            <Typography.Text role="status" size="sm">
              Custom text fallback: icon unavailable
            </Typography.Text>
          )}
        />
        {!missing && (
          <Typography.Text size="sm">
            Known icon (custom fallback not called)
          </Typography.Text>
        )}
      </Stack>
    </Stack>
  );
}
