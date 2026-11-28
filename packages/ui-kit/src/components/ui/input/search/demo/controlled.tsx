import { SearchInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [value, setValue] = React.useState("audit");
  const [eventCount, setEventCount] = React.useState(0);
  return (
    <div className="grid w-full max-w-sm gap-3">
      <label htmlFor="controlled-search" className="text-sm font-medium">Controlled audit search</label>
      <SearchInput
        id="controlled-search"
        placeholder="Search audit events…"
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setEventCount((count) => count + 1);
        }}
      />
      <div className="flex flex-wrap gap-3">
        <button type="button" className="text-sm underline" onClick={() => setValue("login")}>Set “login” externally</button>
        <button type="button" className="text-sm underline" onClick={() => setValue("")}>Reset externally</button>
      </div>
      <p role="status" className="text-sm opacity-70">
        Parent value: {value || "(empty)"}; input change events: {eventCount}. The clear icon also notifies onChange.
      </p>
    </div>
  );
};

export default App;
