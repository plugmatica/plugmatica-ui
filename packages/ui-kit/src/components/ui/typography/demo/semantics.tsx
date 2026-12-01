import * as React from "react";
import { Button, Stack, Typography } from "@plugmatica/ui-kit";

const fullName = "Notifications service — production deployment for European workspace administrators";

const App = () => {
  const [showFull, setShowFull] = React.useState(false);
  const labelId = React.useId();

  return (
    <Stack align="stretch" gap="sm" className="max-w-md">
      <Typography.Text as="h3" size="lg" weight="semibold">
        Semantic status and overflow
      </Typography.Text>
      <Typography.Text as="p" color="success" size="sm">
        Connection healthy
      </Typography.Text>
      <Typography.Text as="p" color="warning" size="sm">
        Configuration needs review
      </Typography.Text>
      <Typography.Text as="p" color="danger" size="sm">
        Deployment failed
      </Typography.Text>
      <div className="w-full max-w-xs">
        <Typography.Text id={labelId} as="p" size="xs" weight="medium" color="muted">
          Plugin display name
        </Typography.Text>
        <Typography.Text
          as="div"
          truncate={!showFull}
          title={showFull ? undefined : fullName}
          aria-labelledby={labelId}
        >
          {fullName}
        </Typography.Text>
      </div>
      <Button variant="outlined" size="sm" onClick={() => setShowFull((value) => !value)} aria-expanded={showFull}>
        {showFull ? "Truncate name" : "Show full name"}
      </Button>
      <Typography.Text as="p" size="xs" color="muted">
        Truncation is visual only. The full text stays available to assistive technology and via the tooltip.
      </Typography.Text>
    </Stack>
  );
};

export default App;
