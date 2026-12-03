import { SearchInput, Stack, Typography, Button } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [value, setValue] = React.useState("audit");
  const [eventCount, setEventCount] = React.useState(0);
  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        htmlFor="controlled-search"
        size="sm"
        weight="medium"
      >
        Controlled audit search
      </Typography.Text>
      <SearchInput
        id="controlled-search"
        placeholder="Search audit events…"
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setEventCount((count) => count + 1);
        }}
      />
      <Stack direction="row" wrap gap="md">
        <Button
          type="button"
          size="sm"
          variant="link"
          onClick={() => setValue("login")}
        >
          Set “login” externally
        </Button>
        <Button
          type="button"
          size="sm"
          variant="link"
          onClick={() => setValue("")}
        >
          Reset externally
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Parent value: {value || "(empty)"}; input change events: {eventCount}.
        The clear icon also notifies onChange.
      </Typography.Text>
    </Stack>
  );
};

export default App;
