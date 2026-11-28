import { Tabs, type TabContribution } from "@plugmatica/ui-kit";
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
              render: () => <p>Contributed audit content</p>,
            }),
          ]
        : [];
    return entries as unknown as DemoContribution<TContribution>[];
  },
};

export default function TabsSemanticContributionDemo() {
  return (
    <div className="space-y-3">
      <p>
        This example uses a local demo extension runtime (no backend). The contributed Audit tab is ordered
        after the owner&apos;s first tab through the standard items collection.
      </p>
      <DemoExtensionHost surface="tabs" runtime={runtime}>
        <Tabs
          extension="preview.tabs"
          defaultValue="one"
          tabListAriaLabel="Owner and extension sections"
          items={[
            { value: "one", label: "One", content: <p>Owner content</p> },
            { value: "two", label: "Two", content: <p>More owner content</p> },
          ]}
        />
      </DemoExtensionHost>
    </div>
  );
}
