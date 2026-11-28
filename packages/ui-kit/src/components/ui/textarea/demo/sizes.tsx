import * as React from "react";
import { Textarea } from "@plugmatica/ui-kit";

const App = () => {
  const id = React.useId();

  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor={`${id}-sm`}>
          Small — short internal note
        </label>
        <Textarea id={`${id}-sm`} size="sm" rows={2} defaultValue="A brief note." />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor={`${id}-md`}>
          Medium — default editing size
        </label>
        <Textarea id={`${id}-md`} size="md" rows={3} defaultValue="Add a few details about the request." />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor={`${id}-lg`}>
          Large — longer description
        </label>
        <Textarea
          id={`${id}-lg`}
          size="lg"
          rows={5}
          defaultValue="This editor has a larger preset and more visible rows. Its content can wrap across multiple lines while keeping the same public Textarea API."
        />
      </div>
    </div>
  );
};

export default App;
