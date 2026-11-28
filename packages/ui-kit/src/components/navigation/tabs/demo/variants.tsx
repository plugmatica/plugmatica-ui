import { Tabs } from "@plugmatica/ui-kit";

const items = [
  { label: "Summary", value: "summary", content: <p>Summary panel for this presentation style.</p> },
  { label: "Details", value: "details", content: <p>Detailed panel for this presentation style.</p> },
];

export default function TabsVariantsDemo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Solid</h3>
        <Tabs items={items} defaultValue="summary" variant="solid" tabListAriaLabel="Solid example" />
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Underline</h3>
        <Tabs items={items} defaultValue="summary" variant="underline" tabListAriaLabel="Underline example" />
      </section>
    </div>
  );
}
