import { Checkbox } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  // Uncontrolled checkboxes own their checked state. We only observe changes
  // for the local summary; no data is saved or sent to a service.
  const [email, setEmail] = React.useState(true);
  const [product, setProduct] = React.useState(false);

  return (
    <div className="grid gap-3">
      <Checkbox
        defaultChecked
        label="Email notifications"
        description="Receive operational updates about the services you use."
        onCheckedChange={(checked) => setEmail(checked === true)}
      />
      <Checkbox
        label="Product updates"
        description="Be notified when new platform features become available."
        onCheckedChange={(checked) => setProduct(checked === true)}
      />
      <p role="status" aria-live="polite">
        Locally enabled: {[email && "email", product && "product"].filter(Boolean).join(", ") || "none"}.
      </p>
    </div>
  );
};

export default App;
