import { Button } from "@plugmatica/ui-kit";
import { Search } from "lucide-react";
import { useState } from "react";

export default function ButtonShapesDemo() {
  const [selected, setSelected] = useState("Choose a shape");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button shape="default" onClick={() => setSelected("Default solid shape")}>Default</Button>
        <Button shape="round" onClick={() => setSelected("Pill solid shape")}>Round (Pill)</Button>
        <Button shape="circle" leading={<Search aria-hidden="true" />} aria-label="Search with solid circle" onClick={() => setSelected("Solid circle selected")} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" shape="default" onClick={() => setSelected("Default outlined shape")}>Default</Button>
        <Button variant="outlined" shape="round" onClick={() => setSelected("Pill outlined shape")}>Round (Pill)</Button>
        <Button variant="outlined" shape="circle" leading={<Search aria-hidden="true" />} aria-label="Search with outlined circle" onClick={() => setSelected("Outlined circle selected")} />
      </div>
      <p role="status" aria-live="polite">{selected} (local demo)</p>
    </div>
  );
}
