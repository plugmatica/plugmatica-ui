import { Button } from "@plugmatica/ui-kit";
import { ArrowRight, Download, Settings } from "lucide-react";
import { useState } from "react";

export default function ButtonIconsDemo() {
  const [selected, setSelected] = useState("Choose an icon placement");
  const [rtl, setRtl] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="outlined" size="sm" onClick={() => setRtl((value) => !value)}>
        {rtl ? "Use left-to-right layout" : "Preview right-to-left layout"}
      </Button>
      <div dir={rtl ? "rtl" : "ltr"} className="flex flex-wrap items-center gap-3">
        <Button leading={<Download aria-hidden="true" />} onClick={() => setSelected("Leading download icon selected")}>Download</Button>
        <Button trailing={<ArrowRight aria-hidden="true" />} onClick={() => setSelected("Trailing arrow icon selected")}>Continue</Button>
        <Button variant="outlined" leading={<Download aria-hidden="true" />} trailing={<Settings aria-hidden="true" />} onClick={() => setSelected("Both icon slots selected")}>
          Full Options
        </Button>
      </div>
      <p role="status" aria-live="polite">{selected} · {rtl ? "Right-to-left" : "Left-to-right"} preview (no file is downloaded).</p>
    </div>
  );
}
