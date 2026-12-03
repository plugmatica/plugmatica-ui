import { Typography, Panel } from "@plugmatica/ui-kit";

export default function PanelBasicDemo() {
  return (
    <Panel extension="customer.detail.summary" title="Customer summary">
      <Typography.Text as="p">
        Contextual information can live beside the primary page content,
        including long customer identifiers:
        customer-ABCDEFGHIJKLMNOPQRSTUVWXYZ-1234567890.
      </Typography.Text>
    </Panel>
  );
}
