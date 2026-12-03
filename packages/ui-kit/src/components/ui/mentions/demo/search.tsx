import { Mentions, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const projects = ["Atlas", "Bridge", "Canvas", "Delta"].map((label) => ({
  label,
  value: label.toLowerCase(),
}));

export default function MentionsCustomSearchDemo() {
  const [query, setQuery] = React.useState("");
  const matching = projects.filter((option) =>
    option.label.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Stack width={448} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="mentions-custom-prefix"
      >
        Reference a project
      </Typography.Text>
      <Mentions
        id="mentions-custom-prefix"
        options={matching}
        onSearch={setQuery}
        trigger="#"
        placeholder="Type # followed by a project"
        rows={3}
      />
      <Typography.Text as="p" size="xs" color="muted" role="status">
        Current # query: {query || "(none)"}; matching projects:{" "}
        {matching.length}
      </Typography.Text>
    </Stack>
  );
}
