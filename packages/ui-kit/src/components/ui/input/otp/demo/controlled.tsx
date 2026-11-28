import { OtpInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [code, setCode] = React.useState("");

  return (
    <div className="grid w-full max-w-sm gap-3">
      <span className="text-sm font-medium">Parent-controlled confirmation code</span>
      <OtpInput length={6} value={code} onValueChange={setCode} aria-label="Confirmation code" />
      <div className="flex flex-wrap gap-3">
        <button type="button" className="underline text-sm" onClick={() => setCode("123456")}>Fill sample</button>
        <button type="button" className="underline text-sm" onClick={() => setCode("")}>Clear externally</button>
      </div>
      <p role="status" className="text-sm opacity-70">Controlled value contains {code.length} of 6 digits.</p>
    </div>
  );
};

export default App;
