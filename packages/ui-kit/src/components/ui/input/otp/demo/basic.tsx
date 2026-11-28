import { OtpInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [entered, setEntered] = React.useState("");
  const [generation, reset] = React.useState(0);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <span className="text-sm font-medium">Six-digit verification code</span>
      <OtpInput
        key={generation}
        length={6}
        name="verificationCode"
        aria-label="Six-digit verification code"
        onValueChange={setEntered}
      />
      <p role="status" className="text-sm opacity-70">
        {entered.length === 6 ? "Six digits entered — ready for local validation." : `${entered.length} of 6 digits entered.`}
      </p>
      <button type="button" className="underline text-sm justify-self-start" onClick={() => {
        setEntered("");
        reset((previous) => previous + 1);
      }}>Reset code</button>
      <p className="text-xs opacity-70">You can type one digit per box or paste a full code. No code is sent anywhere.</p>
    </div>
  );
};

export default App;
