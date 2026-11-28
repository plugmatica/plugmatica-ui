import { OtpInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [invite, setInvite] = React.useState("");
  return (
    <div className="grid w-full max-w-md gap-3">
      <span className="text-sm font-medium">Eight-character invitation code</span>
      <OtpInput
        length={8}
        alphanumeric
        aria-label="Invitation code"
        value={invite}
        onValueChange={setInvite}
      />
      <p role="status" className="text-sm opacity-70">
        {invite.length}/8 characters entered; letters and digits only.
      </p>
      <p className="text-xs opacity-70">Try pasting “a7- B9 c2!”: punctuation and spaces are removed.</p>
    </div>
  );
};

export default App;
