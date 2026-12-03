import { Button, Stack, Typography, Icon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonShapesDemo() {
  const [selected, setSelected] = useState("Choose a shape");
  return (
    <Stack gap="lg">
      <Stack direction="row" align="center" wrap gap="md">
        <Button
          shape="default"
          onClick={() => setSelected("Default solid shape")}
        >
          Default
        </Button>
        <Button shape="round" onClick={() => setSelected("Pill solid shape")}>
          Round (Pill)
        </Button>
        <Button
          shape="circle"
          leading={<Icon name="Search" />}
          aria-label="Search with solid circle"
          onClick={() => setSelected("Solid circle selected")}
        />
      </Stack>
      <Stack direction="row" align="center" wrap gap="md">
        <Button
          variant="outlined"
          shape="default"
          onClick={() => setSelected("Default outlined shape")}
        >
          Default
        </Button>
        <Button
          variant="outlined"
          shape="round"
          onClick={() => setSelected("Pill outlined shape")}
        >
          Round (Pill)
        </Button>
        <Button
          variant="outlined"
          shape="circle"
          leading={<Icon name="Search" />}
          aria-label="Search with outlined circle"
          onClick={() => setSelected("Outlined circle selected")}
        />
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {selected} (local demo)
      </Typography.Text>
    </Stack>
  );
}
