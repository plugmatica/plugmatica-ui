import {
  Button,
  Checkbox,
  Icon,
  Input,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  const [query, setQuery] = React.useState("plugins");
  const [subdomain, setSubdomain] = React.useState("workspace");
  const [rtl, setRtl] = React.useState(false);
  return (
    <Stack width={384} gap="md" dir={rtl ? "rtl" : "ltr"}>
      <Checkbox
        label="Preview right-to-left placement"
        checked={rtl}
        onCheckedChange={(checked) => setRtl(checked === true)}
      />
      <Stack gap="xs">
        <Typography.Text as="label" htmlFor="input-search-adorned" size="sm">
          Search phrase
        </Typography.Text>
        <Input
          id="input-search-adorned"
          prefix={<Icon name="Search" />}
          endAction={
            <Button
              type="button"
              variant="text"
              color="default"
              size="sm"
              leading={<Icon name="X" />}
              aria-label="Clear search phrase"
              disabled={!query}
              onClick={() => setQuery("")}
            />
          }
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search plugins"
        />
      </Stack>
      <Typography.Text as="p" role="status" size="xs" color="muted">
        {query ? `Query: ${query}` : "Search phrase cleared."}
      </Typography.Text>
      <Stack gap="xs">
        <Typography.Text as="label" htmlFor="input-workspace-adorned" size="sm">
          Workspace subdomain
        </Typography.Text>
        <Input
          id="input-workspace-adorned"
          startAction={
            <Button
              type="button"
              variant="text"
              color="default"
              size="sm"
              leading={<Icon name="RotateCcw" />}
              aria-label="Use example subdomain"
              onClick={() => setSubdomain("demo")}
            />
          }
          suffix=".app"
          value={subdomain}
          onChange={(event) => setSubdomain(event.target.value)}
          maxLength={18}
          autoComplete="off"
          aria-describedby="input-workspace-preview"
        />
      </Stack>
      <Typography.Text
        as="p"
        id="input-workspace-preview"
        size="xs"
        color="muted"
        role="status"
      >
        Preview (local only): {subdomain || "[subdomain]"}.app
      </Typography.Text>
    </Stack>
  );
}
