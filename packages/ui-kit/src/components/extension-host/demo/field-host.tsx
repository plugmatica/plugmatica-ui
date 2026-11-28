import * as React from "react";
import { Button, Input } from "@plugmatica/ui-kit";
import {
  ExtensionActionStrip,
  ExtensionFieldHost,
  ExtensionLoadingState,
  ExtensionPanelHost,
  ExtensionSlotContainer,
} from "@plugmatica/ui-kit/host";

/** Host-owned state only; no external plugin or backend request is made. */
export default function ExtensionFieldHostDemo() {
  const [reference, setReference] = React.useState("EXT-102");
  const [loading, setLoading] = React.useState(false);
  const [preview, setPreview] = React.useState("");
  return (
    <ExtensionPanelHost>
      <ExtensionSlotContainer
        title="Contribution settings"
        description="Extension-owned content inherits UI-kit spacing and type tokens."
      >
        <ExtensionFieldHost htmlFor="example-extension-reference" label="Reference" required>
          <Input id="example-extension-reference" value={reference} onChange={(event) => setReference(event.target.value)} />
        </ExtensionFieldHost>
        <ExtensionActionStrip>
          <Button size="sm" disabled={!reference.trim()} onClick={() => setPreview(`Previewed ${reference}`)}>
            Preview locally
          </Button>
          <Button variant="outlined" size="sm" onClick={() => setLoading((current) => !current)}>
            {loading ? "Hide loading" : "Show loading"}
          </Button>
        </ExtensionActionStrip>
        {loading && <ExtensionLoadingState label="Simulated extension loading" />}
        {preview && <p role="status">{preview}</p>}
      </ExtensionSlotContainer>
    </ExtensionPanelHost>
  );
}
