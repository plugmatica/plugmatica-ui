import { ScrollArea } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  return (
    <ScrollArea className="h-48 w-64 rounded-md border border-border">
      <div className="p-4">
        <h4 className="mb-4 text-sm font-medium leading-none">Tags</h4>
        {Array.from({ length: 50 }).map((_, i, a) => (
          <React.Fragment key={i}>
            <div className="text-sm">v1.2.0-beta.{a.length - i}</div>
            {i !== a.length - 1 && <hr className="my-2 border-border" />}
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  );
};

export default App;
