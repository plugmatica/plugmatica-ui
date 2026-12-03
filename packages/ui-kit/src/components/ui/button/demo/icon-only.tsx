import { Button, Stack, Typography, Icon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonIconOnlyDemo() {
  const [action, setAction] = useState(
    "Use Tab to focus each named icon button",
  );
  return (
    <Stack align="start" gap="sm">
      <Stack direction="row" align="center" wrap gap="md">
        <Button
          size="md"
          shape="circle"
          variant="text"
          leading={<Icon name="Settings" />}
          aria-label="Open settings"
          onClick={() => setAction("Settings requested (local demo)")}
        />
        <Button
          size="md"
          variant="outlined"
          leading={<Icon name="Pencil" />}
          aria-label="Edit item"
          onClick={() => setAction("Edit requested (local demo)")}
        />
        <Button
          size="md"
          shape="circle"
          variant="solid"
          leading={<Icon name="Trash2" />}
          aria-label="Request item deletion"
          color="destructive"
          onClick={() =>
            setAction("Deletion confirmation requested; nothing was deleted")
          }
        />
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {action}
      </Typography.Text>
    </Stack>
  );
}
