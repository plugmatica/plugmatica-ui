import { Accordion } from "@plugmatica/ui-kit";

const items = [
  {
    value: "long",
    label: "How are lengthy translated headings and identifiers displayed without horizontal overflow?",
    content: <span>Long account reference: uninterrupted-account-identifier-ABCDEFGHIJKLMNOPQRSTUVWX-1234567890. The component wraps long words and preserves the heading control.</span>,
  },
  {
    value: "direction",
    label: "اتجاه النص واللوحة",
    content: "This sample uses an RTL root. Keyboard handling is provided by Radix, with logical text alignment in CSS.",
  },
];
export default function AccordionLongContentDemo() {
  return (
    <div className="w-full max-w-sm" dir="rtl">
      <Accordion type="single" collapsible dir="rtl" defaultValue="long" items={items} />
    </div>
  );
}
