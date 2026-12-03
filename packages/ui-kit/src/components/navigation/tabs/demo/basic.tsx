import { Stack, Typography, Tabs } from "@plugmatica/ui-kit";

const items = [
  {
    value: "account",
    label: "Account",
    content: (
      <Typography.Text as="p">
        Review your profile details and billing contact before saving.
      </Typography.Text>
    ),
  },
  {
    value: "password",
    label: "Password",
    content: (
      <Typography.Text as="p">
        Update your password. Existing sessions will need to sign in again.
      </Typography.Text>
    ),
  },
];

export default function TabsBasicDemo() {
  return (
    <Stack width={512}>
      <Tabs
        items={items}
        defaultValue="account"
        tabListAriaLabel="Account preferences"
      />
    </Stack>
  );
}
