import * as React from "react";
import { Button, Grid, Input, Typography } from "@plugmatica/ui-kit";

export default function GridTracksDemo() {
  const [value, setValue] = React.useState("18");
  const [applied, setApplied] = React.useState<string | null>(null);
  const fieldId = React.useId();
  const helpId = React.useId();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setApplied(value);
      }}
      aria-label="Structured grid editing example"
      className="grid gap-3"
    >
      <Grid tracks={[0.4, 1, "auto"]} gap="sm" align="center">
        <Typography.Text as="label" htmlFor={fieldId}>Value</Typography.Text>
        <Input
          id={fieldId}
          aria-describedby={helpId}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
        />
        <Button type="submit">Apply</Button>
        <Grid.Item start={2}>
          <Typography.Text as="span" id={helpId} color="muted">
            Help aligns with the input under the second track.
          </Typography.Text>
        </Grid.Item>
        <Grid.Item span="full">
          <Typography.Text as="span" color="muted">
            Full-span message: {applied === null ? "No value applied yet" : `Applied ${applied} to this local example`}.
          </Typography.Text>
        </Grid.Item>
      </Grid>
      <Typography.Text color="muted">Fixed tracks use 0.4fr, 1fr and an auto-sized action column.</Typography.Text>
    </form>
  );
}
