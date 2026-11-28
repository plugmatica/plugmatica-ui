import { Button } from "@plugmatica/ui-kit";
import { Save } from "lucide-react";
import { useState } from "react";

export default function ButtonLoadingDemo() {
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          leading={<Save aria-hidden="true" />}
          loading={saving}
          onClick={() => { setSaving(true); setFinished(false); }}
        >
          {saving ? "Saving sample…" : "Start local save"}
        </Button>
        <Button variant="outlined" disabled={!saving} onClick={() => { setSaving(false); setFinished(true); }}>
          Complete sample save
        </Button>
      </div>
      <p role="status" aria-live="polite">
        {saving ? "Sample save in progress; the first button is disabled and busy." : finished ? "Sample save completed." : "Start the local simulation to see the loading state."}
      </p>
      <p>Loading replaces the leading icon with a spinner and sets <code>aria-busy</code>. No network request is made.</p>
    </div>
  );
}
