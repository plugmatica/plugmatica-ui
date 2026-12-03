import { Button, Mentions, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const teams = [
  { label: "Platform Team", value: "platform" },
  { label: "UI Kit Team", value: "ui-kit" },
];

export default function MentionsControlledDemo() {
  const [value, setValue] = React.useState("Please review ");
  return (
    <Stack width={448} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="mentions-controlled"
      >
        Message (parent-owned)
      </Typography.Text>
      <Mentions
        id="mentions-controlled"
        options={teams}
        value={value}
        onValueChange={setValue}
        rows={3}
      />
      <Stack direction="row" wrap align="center" gap="sm">
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setValue("Please review @platform ")}
        >
          Insert a team
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setValue("")}
          disabled={!value}
        >
          Clear
        </Button>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted" role="status">
        Parent value: {value || "(empty)"}
      </Typography.Text>
    </Stack>
  );
}
