import { Button, Dialog, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const impactAreas = [
  "Active jobs",
  "Scheduled triggers",
  "Pending approvals",
  "Webhooks",
  "Connected accounts",
  "API consumers",
  "Error notifications",
  "Audit retention",
  "Linked workflows",
  "Environment variables",
  "Runtime workers",
  "Access policies",
  "Notification subscriptions",
  "Data exports",
  "Retries",
  "Version history",
];

export default function DialogLongContentDemo() {
  const [open, setOpen] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(false);
  return (
    <Stack gap="sm" align="start">
      <Dialog
        extension="dialog-demo.long-content"
        open={open}
        onOpenChange={setOpen}
        title="Review publish impact"
        description="Scroll this dialog to reach all review items and the footer at narrow sizes or high zoom."
        trigger={<Button variant="outlined">Review impact</Button>}
        actions={[
          { key: "continue", label: "Mark reviewed", color: "primary" },
        ]}
        onAction={({ key }) => {
          if (key === "continue") {
            setReviewed(true);
            setOpen(false);
          }
        }}
      >
        <Stack gap="md" align="stretch">
          {impactAreas.map((area, index) => (
            <Typography.Text key={area} color="muted">
              {index + 1}. {area}: review the local sample before accepting this
              decision.
            </Typography.Text>
          ))}
        </Stack>
      </Dialog>
      <Typography.Text role="status" color="muted">
        {reviewed ? "Impact reviewed locally" : "Impact not reviewed yet"}
      </Typography.Text>
    </Stack>
  );
}
