import * as React from "react";
import { Textarea } from "@plugmatica/ui-kit";

const App = () => {
  const fieldId = React.useId();
  const [message, setMessage] = React.useState("");
  const [preview, setPreview] = React.useState("");

  return (
    <form
      className="flex max-w-md flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setPreview(message.trim());
      }}
    >
      <label htmlFor={fieldId} className="text-sm font-medium text-foreground">
        Message
      </label>
      <Textarea
        id={fieldId}
        name="message"
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setPreview("");
        }}
        placeholder="Write a message for your team…"
        required
        rows={3}
      />
      <button type="submit" className="self-start rounded-md border px-3 py-2 text-sm">
        Preview message
      </button>
      {preview && (
        <p role="status" className="whitespace-pre-wrap text-sm text-foreground">
          Local preview: {preview}
        </p>
      )}
    </form>
  );
};

export default App;
