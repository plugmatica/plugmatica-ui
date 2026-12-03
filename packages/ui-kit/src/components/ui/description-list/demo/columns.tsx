import {
  Stack,
  Typography,
  Select,
  Badge,
  DescriptionList,
} from "@plugmatica/ui-kit";
import { useId, useState } from "react";

type Columns = 1 | 2 | 3 | 4;

export default function DescriptionListColumnsDemo() {
  const [columns, setColumns] = useState<Columns>(2);
  const fieldId = useId();
  return (
    <Stack gap="md" width={768}>
      <Stack direction="row" align="center" wrap gap="sm">
        <Typography.Text as="label" htmlFor={fieldId} size="sm">
          Columns
        </Typography.Text>
        <Stack width={128}>
          <Select
            triggerProps={{ id: fieldId }}
            aria-label="Number of metadata columns"
            value={String(columns)}
            onValueChange={(value) => setColumns(Number(value) as Columns)}
            options={[1, 2, 3, 4].map((value) => ({
              value: String(value),
              label: String(value),
            }))}
          />
        </Stack>
      </Stack>
      <DescriptionList
        orientation="vertical"
        columns={columns}
        items={[
          {
            label: "Issuer reachable",
            value: <Badge variant="success">Yes</Badge>,
          },
          {
            label: "Admin API usable",
            value: <Badge variant="success">Yes</Badge>,
          },
          {
            label: "Issuer",
            value: "https://identity.example.org/realms/plugmatica",
            span: "full",
          },
          {
            label: "Instance notes",
            value: "Shared across the selected columns",
            span: 2,
          },
        ]}
      />
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        {columns} column(s) requested; narrow containers stack items
        automatically.
      </Typography.Text>
    </Stack>
  );
}
