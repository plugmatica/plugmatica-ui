import { Mentions, Stack, Typography } from "@plugmatica/ui-kit";

const people = [
  { label: "Alex Taylor", value: "alex" },
  { label: "Jane Doe", value: "jane" },
  { label: "John Smith", value: "john" },
  { label: "Alice Carter", value: "alice" },
];

export default function MentionsBasicDemo() {
  return (
    <Stack width={448} gap="sm">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="mentions-basic"
      >
        Comment
      </Typography.Text>
      <Mentions
        id="mentions-basic"
        options={people}
        rows={4}
        placeholder="Try mentioning someone with @…"
      />
      <Typography.Text as="p" size="xs" color="muted">
        Type @ and a name, then use the arrow keys and Enter. Suggestions sit
        below the field and the chosen mention is inserted at the editing caret.
      </Typography.Text>
    </Stack>
  );
}
