import { Tabs } from "@plugmatica/ui-kit";

const items = [
  { label: "General", value: "general", content: <p>Language and locale preferences.</p> },
  { label: "Security", value: "security", content: <p>Multi-factor authentication and sign-in policies.</p> },
  {
    label: "Notification preferences",
    value: "notifications",
    content: <p>Choose which product events generate notifications.</p>,
  },
];

export default function TabsOrientationDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Tabs
        items={items}
        defaultValue="general"
        orientation="vertical"
        variant="underline"
        tabListAriaLabel="Settings categories"
      />
    </div>
  );
}
