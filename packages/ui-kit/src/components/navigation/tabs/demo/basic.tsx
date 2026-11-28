import { Tabs } from "@plugmatica/ui-kit";

const items = [
  {
    value: "account",
    label: "Account",
    content: <p>Review your profile details and billing contact before saving.</p>,
  },
  {
    value: "password",
    label: "Password",
    content: <p>Update your password. Existing sessions will need to sign in again.</p>,
  },
];

export default function TabsBasicDemo() {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        items={items}
        defaultValue="account"
        tabListAriaLabel="Account preferences"
      />
    </div>
  );
}
