import { Button, Separator } from "@plugmatica/ui-kit";
import * as React from "react";

/** Semantic dividers have a role; decorative dividers are hidden from AT. */
export default function App() {
  const [decorative, setDecorative] = React.useState(false);

  return (
    <div className="max-w-md space-y-4">
      <section aria-label="Account settings">
        <h4 className="font-medium">Account</h4>
        <p className="text-sm text-muted-foreground">Profile and sign-in settings.</p>
      </section>

      <Separator
        decorative={decorative}
        aria-label={decorative ? undefined : "Account and security boundary"}
      />

      <section aria-label="Security settings">
        <h4 className="font-medium">Security</h4>
        <p className="text-sm text-muted-foreground">Sessions and authentication.</p>
      </section>

      <Button variant="outlined" size="sm" onClick={() => setDecorative((value) => !value)}>
        Use {decorative ? "semantic" : "decorative"} separator
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {decorative
          ? "Decorative: aria-hidden=true and no separator role."
          : 'Semantic: role="separator" with a descriptive accessible name.'}
      </p>
    </div>
  );
}
