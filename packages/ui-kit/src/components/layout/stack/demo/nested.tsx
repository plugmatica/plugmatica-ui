import * as React from "react";
import {
  Button,
  Card,
  Container,
  Stack,
  Switch,
  Typography,
} from "@plugmatica/ui-kit";

type PrivacySettings = { publicProfile: boolean; searchIndexing: boolean };
const initialSettings: PrivacySettings = {
  publicProfile: true,
  searchIndexing: false,
};

export default function NestedStackDemo() {
  const [saved, setSaved] = React.useState(initialSettings);
  const [draft, setDraft] = React.useState(initialSettings);
  const [message, setMessage] = React.useState(
    "Changes in this demo stay in your browser session.",
  );
  const changed =
    draft.publicProfile !== saved.publicProfile ||
    draft.searchIndexing !== saved.searchIndexing;

  function save() {
    setSaved({ ...draft });
    setMessage("Your local privacy preferences are saved in this preview.");
  }
  function discard() {
    setDraft({ ...saved });
    setMessage("Unsaved changes were discarded.");
  }

  return (
    <Container size="sm" padding="none">
      <Card density="relaxed">
        <Stack align="stretch" gap="lg">
          <Stack align="stretch" gap="xs">
            <Typography.Text as="h3" size="lg" weight="semibold">
              Privacy settings
            </Typography.Text>
            <Typography.Text as="p" size="sm" color="muted">
              Edit two preferences and save or discard your local draft.
            </Typography.Text>
          </Stack>
          <Stack align="stretch" gap="md" paddingBlock="sm">
            <Switch
              label="Public profile"
              description="Let other members view your profile."
              checked={draft.publicProfile}
              onCheckedChange={(checked) =>
                setDraft((old) => ({ ...old, publicProfile: checked }))
              }
            />
            <Switch
              label="Search indexing"
              description="Allow your profile to appear in internal search."
              checked={draft.searchIndexing}
              onCheckedChange={(checked) =>
                setDraft((old) => ({ ...old, searchIndexing: checked }))
              }
            />
          </Stack>
          <Stack direction="row" gap="sm" align="center" justify="end" wrap>
            <Button
              size="sm"
              variant="outlined"
              disabled={!changed}
              onClick={discard}
            >
              Discard
            </Button>
            <Button size="sm" disabled={!changed} onClick={save}>
              Save locally
            </Button>
          </Stack>
          <Typography.Text as="p" role="status" size="sm" color="muted">
            {changed ? "You have unsaved changes." : message}
          </Typography.Text>
        </Stack>
      </Card>
    </Container>
  );
}
