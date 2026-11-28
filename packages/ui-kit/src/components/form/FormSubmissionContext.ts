import * as React from "react";

/** Internal bridge: native submission and wizard completion share one owner. */
export const FormSubmissionContext = React.createContext<{
  submit: () => Promise<void>;
  submitHandler: React.MutableRefObject<(() => Promise<void>) | null>;
} | null>(null);
