import { Avatar, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

// Invalid image bytes always exercise onError, even when documentation is offline.
const brokenImage = "data:image/png;base64,bm90LWFuLWltYWdl";
const workingImage = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#b9d6df"/><circle cx="40" cy="31" r="15" fill="#365e74"/><path d="M9 80c3-20 15-31 31-31s28 11 31 31" fill="#365e74"/></svg>',
)}`;

export default function AvatarBrokenImageDemo() {
  const [retry, setRetry] = React.useState(false);
  const [failureCount, setFailureCount] = React.useState(0);
  const [message, setMessage] = React.useState("Checking image…");

  return (
    <Stack direction="row" wrap align="center" gap="md">
      <Avatar
        src={
          retry
            ? workingImage
            : `${brokenImage}${failureCount.toString(36).padStart(2, "0")}`
        }
        alt="Alex Morgan"
        fallback="AM"
        imgProps={{
          onError: () => setMessage("Image unavailable — showing initials"),
          onLoad: () => setMessage("Image loaded successfully"),
        }}
      />
      <Button
        color="secondary"
        variant="outlined"
        disabled={retry}
        onClick={() => {
          setMessage("Loading replacement image…");
          setRetry(true);
        }}
      >
        Retry with a valid image
      </Button>
      <Button
        size="sm"
        variant="text"
        disabled={!retry}
        onClick={() => {
          setMessage("Checking another invalid image…");
          setFailureCount((count) => count + 1);
          setRetry(false);
        }}
      >
        Demonstrate fallback again
      </Button>
      <Typography.Text role="status" size="sm" color="muted">
        {message}
      </Typography.Text>
    </Stack>
  );
}
