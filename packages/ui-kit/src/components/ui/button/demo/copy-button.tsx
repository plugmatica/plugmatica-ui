import { CopyButton, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function CopyButtonDemo() {
  const [status, setStatus] = useState(
    "Copy a sample value to test clipboard permissions",
  );
  const copied = (value: string) =>
    setStatus(`Copied ${value} to your clipboard`);
  const copyFailed = () =>
    setStatus(
      "Clipboard access failed. Check browser permissions or secure context.",
    );

  return (
    <Stack gap="md">
      <Stack direction="row" align="center" wrap gap="md">
        <CopyButton
          value="demo-key-123"
          variant="outlined"
          onCopied={copied}
          onCopyError={copyFailed}
        />
        <CopyButton
          value="https://plugmatica.com"
          variant="filled"
          color="secondary"
          onCopied={copied}
          onCopyError={copyFailed}
        >
          Copy URL
        </CopyButton>
        <CopyButton
          value="demo-token-abc"
          variant="text"
          size="sm"
          onCopied={copied}
          onCopyError={copyFailed}
        />
      </Stack>
      <Stack direction="row" align="center" wrap gap="md">
        <CopyButton
          value="demo-token-icon-only"
          size="md"
          shape="circle"
          variant="outlined"
          aria-label="Copy sample token"
          onCopied={copied}
          onCopyError={copyFailed}
        />
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {status}
      </Typography.Text>
    </Stack>
  );
}
