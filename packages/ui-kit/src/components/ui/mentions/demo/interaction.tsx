import { Mentions, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

const options = [
  { value: "alex", label: "Alex" },
  { value: "offline", label: "Archived account (unavailable)", disabled: true },
  { value: "sam", label: "Sam" },
];

export default function MentionsInteractionDemo() {
  const [value, setValue] = useState("");
  return (
    <Stack width={448} gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Type @, use the arrow keys to move between enabled names, then press
        Enter. The archived account cannot be selected.
      </Typography.Text>
      <Mentions
        aria-label="Mention someone with keyboard navigation"
        value={value}
        onValueChange={setValue}
        options={options}
        placeholder="Type @ to mention someone"
        rows={3}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Message: {value || "No mentions selected"}
      </Typography.Text>
    </Stack>
  );
}
