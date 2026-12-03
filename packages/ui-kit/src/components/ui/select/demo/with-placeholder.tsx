import * as React from "react";
import { Button, Select, Stack, Typography } from "@plugmatica/ui-kit";

const fruitOptions = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "orange", label: "Orange" },
];

export default function App() {
  const [fruit, setFruit] = React.useState("");
  const [validated, setValidated] = React.useState(false);
  const labelId = React.useId();
  const errorId = React.useId();
  const showError = validated && !fruit;

  return (
    <Stack width={384} gap="md">
      <Typography.Text id={labelId} size="sm" weight="medium">
        Preferred fruit (required)
      </Typography.Text>
      <Select
        value={fruit}
        onValueChange={(next) => {
          setFruit(next);
          setValidated(false);
        }}
        placeholder="Choose a fruit"
        options={fruitOptions}
        required
        aria-labelledby={labelId}
        aria-describedby={showError ? errorId : undefined}
        triggerProps={{ "aria-invalid": showError || undefined }}
      />
      {showError ? (
        <Typography.Text
          id={errorId}
          role="alert"
          as="p"
          size="sm"
          color="danger"
        >
          Choose a fruit before continuing.
        </Typography.Text>
      ) : null}
      <Stack direction="row" wrap gap="sm">
        <Button type="button" onClick={() => setValidated(true)}>
          Validate selection
        </Button>
        <Button
          type="button"
          variant="outlined"
          color="default"
          onClick={() => {
            setFruit("");
            setValidated(false);
          }}
        >
          Reset to placeholder
        </Button>
      </Stack>
      <Typography.Text role="status" as="p" size="sm" color="muted">
        {fruit && validated
          ? `Ready: ${fruit}`
          : fruit
            ? `Selected: ${fruit}`
            : "No selection yet"}
      </Typography.Text>
    </Stack>
  );
}
