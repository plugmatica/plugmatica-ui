import { Breadcrumb, Icon } from "@plugmatica/ui-kit";

export default function BreadcrumbSeparatorDemo() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "/" },
        { label: "Components", href: "/components" },
        { label: "Breadcrumb", isCurrent: true },
      ]}
      separator={<Icon name="Slash" />}
    />
  );
}
