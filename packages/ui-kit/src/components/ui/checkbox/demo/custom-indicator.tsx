import { Checkbox } from "@plugmatica/ui-kit";
import * as React from "react";

const Dot: React.FC = () => (
  <span
    aria-hidden="true"
    className="block bg-current"
    style={{
      width: "var(--pm-indicator-2)",
      height: "var(--pm-indicator-2)",
      borderRadius: "var(--pm-radius-pill)",
    }}
  />
);

const App: React.FC = () => {
  const [useDefault, setUseDefault] = React.useState(true);
  const [useDot, setUseDot] = React.useState(true);

  return (
    <div className="grid gap-3">
      <Checkbox
        label="Default check icon"
        checked={useDefault}
        onCheckedChange={(checked) => setUseDefault(checked === true)}
      />
      <Checkbox
        label="Custom dot indicator"
        description="Uses a token-sized circle instead of the default check."
        indicator={<Dot />}
        checked={useDot}
        onCheckedChange={(checked) => setUseDot(checked === true)}
      />
      <p role="status" aria-live="polite">
        Default: {useDefault ? "checked" : "unchecked"}; custom: {useDot ? "checked" : "unchecked"}.
      </p>
    </div>
  );
};

export default App;
