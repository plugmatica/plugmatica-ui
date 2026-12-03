import * as React from "react";
import { Typography, Button, Pagination, Stack } from "@plugmatica/ui-kit";

/** One page can be displayed or hidden; zero items always renders no control. */
export default function PaginationSinglePageDemo() {
  const [hideOnSinglePage, setHideOnSinglePage] = React.useState(false);
  const [empty, setEmpty] = React.useState(false);
  const total = empty ? 0 : 7;

  return (
    <Stack align="stretch" gap="md">
      <Stack direction="row" wrap gap="sm">
        <Button
          size="sm"
          variant="outlined"
          aria-pressed={hideOnSinglePage}
          onClick={() => setHideOnSinglePage((v) => !v)}
        >
          {hideOnSinglePage
            ? "Show single-page controls"
            : "Hide single-page controls"}
        </Button>
        <Button
          size="sm"
          variant="outlined"
          aria-pressed={empty}
          onClick={() => setEmpty((v) => !v)}
        >
          {empty ? "Restore 7 records" : "Show empty results"}
        </Button>
      </Stack>
      <Pagination
        total={total}
        page={1}
        pageSize={10}
        hideOnSinglePage={hideOnSinglePage}
      />
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        {empty
          ? "Zero results: no pagination is rendered."
          : hideOnSinglePage
            ? "One page: the control is hidden by choice."
            : "One page: the current page is shown, both arrows are disabled."}
      </Typography.Text>
    </Stack>
  );
}
