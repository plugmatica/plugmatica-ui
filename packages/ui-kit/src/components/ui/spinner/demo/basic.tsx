import { Spinner } from "@plugmatica/ui-kit";

// Minimal decorative loading indicator with a single visible status message.
export default function App() {
  return (
    <div className="flex items-center gap-2" aria-busy="true">
      <Spinner />
      <span role="status">Loading example content…</span>
    </div>
  );
}
