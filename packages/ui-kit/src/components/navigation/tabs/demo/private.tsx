import {
  Stack,
  Typography,
  Tabs,
  type TabContribution,
} from "@plugmatica/ui-kit";
import {
  DemoExtensionHost,
  demoContribution,
  type DemoContribution,
} from "../../../../demo-support/DemoExtensionHost";

const runtime = {
  async resolveUi<TContribution>({ point }: { point: string }) {
    const entries: DemoContribution<TabContribution>[] =
      point === "items"
        ? [
            demoContribution<TabContribution>("audit", {
              key: "audit",
              label: "Audit (extension)",
              placement: { after: "one" },
              render: () => (
                <Typography.Text as="p">
                  Contributed audit content
                </Typography.Text>
              ),
            }),
          ]
        : [];
    return entries as unknown as DemoContribution<TContribution>[];
  },
};

export default function TabsSemanticContributionDemo() {
  return (
    <Stack gap="md">
      <Typography.Text as="p">
        This example uses a local demo extension runtime (no backend). The
        contributed Audit tab is ordered after the owner&apos;s first tab
        through the standard items collection.
      </Typography.Text>
      <DemoExtensionHost surface="tabs" runtime={runtime}>
        <Tabs
          extension="preview.tabs"
          defaultValue="one"
          tabListAriaLabel="Owner and extension sections"
          items={[
            {
              value: "one",
              label: "One",
              content: <Typography.Text as="p">Owner content</Typography.Text>,
            },
            {
              value: "two",
              label: "Two",
              content: (
                <Typography.Text as="p">More owner content</Typography.Text>
              ),
            },
          ]}
        />
      </DemoExtensionHost>
    </Stack>
  );
}
