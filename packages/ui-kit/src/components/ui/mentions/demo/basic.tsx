import { Mentions } from "@plugmatica/ui-kit";

const people = [
  { label: "Alex Taylor", value: "alex" },
  { label: "Jane Doe", value: "jane" },
  { label: "John Smith", value: "john" },
  { label: "Alice Carter", value: "alice" },
];

export default function MentionsBasicDemo() {
  return (
    <div className="grid max-w-md gap-2">
      <label htmlFor="mentions-basic" className="text-sm font-medium">Comment</label>
      <Mentions id="mentions-basic" options={people} rows={4}
        placeholder="Try mentioning someone with @…" />
      <p className="text-xs text-muted-foreground">
        Type @ and a name, then use the arrow keys and Enter. Suggestions sit below
        the field and the chosen mention is inserted at the editing caret.
      </p>
    </div>
  );
}
