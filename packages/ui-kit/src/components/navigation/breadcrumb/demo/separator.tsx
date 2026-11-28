import { Slash } from "lucide-react";
import { Breadcrumb } from "@plugmatica/ui-kit";

export default function BreadcrumbSeparatorDemo() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "/" },
        { label: "Components", href: "/components" },
        { label: "Breadcrumb", isCurrent: true },
      ]}
      separator={<Slash aria-hidden="true" />}
    />
  );
}
