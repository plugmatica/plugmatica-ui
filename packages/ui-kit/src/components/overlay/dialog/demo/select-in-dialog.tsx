import {
  Button,
  Dialog,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const reasons: Record<string, string> = {
  policy: "Policy mismatch",
  duplicate: "Duplicate request",
  incomplete: "Incomplete information",
};

export default function SelectInDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("policy");
  const [outcome, setOutcome] = React.useState("No decision recorded");
  return (
    <Stack gap="sm" align="start">
      <Dialog
        extension="dialog-demo.reject"
        open={open}
        onOpenChange={setOpen}
        title="Reject sample request?"
        description="Choose the reason to record with this simulated decision."
        trigger={
          <Button variant="outlined" color="destructive">
            Reject request
          </Button>
        }
        actions={[
          { key: "cancel" },
          { key: "reject", label: "Reject", color: "destructive" },
        ]}
        onAction={({ key }) => {
          if (key === "reject") {
            setOutcome(`Request rejected locally: ${reasons[reason]}`);
            setOpen(false);
          }
        }}
      >
        <Stack gap="xs" align="stretch">
          <Typography.Text size="sm" weight="semibold">
            Reason
          </Typography.Text>
          <Select value={reason} onValueChange={setReason}>
            <SelectTrigger aria-label="Reason" placeholder="Select reason" />
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Reason</SelectLabel>
                <SelectItem value="policy">Policy mismatch</SelectItem>
                <SelectItem value="duplicate">Duplicate request</SelectItem>
                <SelectItem value="incomplete">
                  Incomplete information
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Stack>
      </Dialog>
      <Typography.Text role="status" color="muted">
        {outcome}
      </Typography.Text>
    </Stack>
  );
}
