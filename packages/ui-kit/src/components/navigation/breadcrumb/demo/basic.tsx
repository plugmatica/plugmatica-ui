import React from "react";
import { Breadcrumb } from "@plugmatica/ui-kit";

export default function BreadcrumbDemo() {
  const items = [
    { label: "Home", href: "/" },
    { label: "Components", href: "/components" },
    { label: "Breadcrumb", isCurrent: true },
  ];

  return <Breadcrumb items={items} />;
}
