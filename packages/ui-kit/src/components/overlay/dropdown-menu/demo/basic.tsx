import * as React from "react";
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut,
  DropdownMenuTrigger, Icons, Stack, Typography,
} from "@plugmatica/ui-kit";

export default function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = React.useState("No action selected");
  const select = (action: string) => setLastAction(`${action} selected (demo only)`);
  return (
    <Stack align="start" gap="sm">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outlined" trailing={<Icons.ChevronDown aria-hidden="true" />}>
            Customer actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Sample customer</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => select("View")}>
            <Icons.Eye aria-hidden="true" />View
            <DropdownMenuShortcut>V</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => select("Edit")}>
            <Icons.Pencil aria-hidden="true" />Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onSelect={() => select("Delete")}>
            <Icons.Trash2 aria-hidden="true" />Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Typography.Text role="status" color="muted">{lastAction}</Typography.Text>
    </Stack>
  );
}
