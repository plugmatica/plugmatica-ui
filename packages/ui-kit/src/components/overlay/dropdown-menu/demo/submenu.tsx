import * as React from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function DropdownMenuSubmenuDemo() {
  const [assignee, setAssignee] = React.useState("Unassigned");
  return (
    <Stack gap="sm" align="start">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outlined">Assign sample customer</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => setAssignee("Me")}>
            Assign to me
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Assign team</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {(["Operations", "Finance", "Support"] as const).map((team) => (
                <DropdownMenuItem key={team} onSelect={() => setAssignee(team)}>
                  {team}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
      <Typography.Text role="status" color="muted">
        Assigned to: {assignee} (local demo)
      </Typography.Text>
    </Stack>
  );
}
