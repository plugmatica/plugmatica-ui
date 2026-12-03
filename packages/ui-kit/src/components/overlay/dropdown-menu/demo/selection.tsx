import * as React from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function DropdownMenuSelectionDemo() {
  const [showArchived, setShowArchived] = React.useState(false);
  const [density, setDensity] = React.useState("comfortable");
  return (
    <Stack gap="sm" align="start">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outlined">View options</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuCheckboxItem
            checked={showArchived}
            onCheckedChange={(checked) => setShowArchived(checked === true)}
          >
            Show archived
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Density</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
            <DropdownMenuRadioItem value="compact">
              Compact
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="comfortable">
              Comfortable
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Typography.Text color="muted" role="status">
        {showArchived ? "Including" : "Excluding"} archived samples · {density}{" "}
        view selected
      </Typography.Text>
    </Stack>
  );
}
