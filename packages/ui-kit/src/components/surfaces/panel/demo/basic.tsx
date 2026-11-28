import { Panel } from "@plugmatica/ui-kit";

export default function PanelBasicDemo() {
  return (
    <Panel extension="customer.detail.summary" title="Customer summary">
      <p>
        Contextual information can live beside the primary page content, including
        long customer identifiers: customer-ABCDEFGHIJKLMNOPQRSTUVWXYZ-1234567890.
      </p>
    </Panel>
  );
}
