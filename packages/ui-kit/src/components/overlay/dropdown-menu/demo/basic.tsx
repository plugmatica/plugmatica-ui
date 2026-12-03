import * as React from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Icon,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = React.useState("No action selected");
  const select = (action: string) =>
    setLastAction(`${action} selected (demo only)`);
  return (
    <Stack align="start" gap="sm">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outlined" trailing={<Icon name="ChevronDown" />}>
            Customer actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Sample customer</DropdownMenuLabel>
          <DropdownMenuItem textValue="View" onSelect={() => select("View")}>
            <Icon name="Eye" />
            View
            <DropdownMenuShortcut aria-hidden="true">V</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => select("Edit")}>
            <Icon name="Pencil" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onSelect={() => select("Delete")}>
            <Icon name="Trash2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Typography.Text role="status" color="muted">
        {lastAction}
      </Typography.Text>
    </Stack>
  );
}
