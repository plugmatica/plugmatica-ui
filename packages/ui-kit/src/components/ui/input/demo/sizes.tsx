import { Input } from "@plugmatica/ui-kit";

export default function App() {
  return (
    <div className="grid max-w-sm gap-3">
      <label className="grid gap-1 text-sm" htmlFor="input-size-sm">
        Small — compact filters
        <Input id="input-size-sm" size="sm" placeholder="Filter by reference" />
      </label>
      <label className="grid gap-1 text-sm" htmlFor="input-size-md">
        Medium — default forms
        <Input id="input-size-md" size="md" placeholder="Full name" />
      </label>
      <label className="grid gap-1 text-sm" htmlFor="input-size-lg">
        Large — prominent entry
        <Input id="input-size-lg" size="lg" placeholder="Workspace name" />
      </label>
    </div>
  );
}
