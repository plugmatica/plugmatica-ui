import { Stack, Accordion } from "@plugmatica/ui-kit";

const items = [
  {
    value: "long",
    label:
      "How are lengthy translated headings and identifiers displayed without horizontal overflow?",
    content:
      "Long account reference: uninterrupted-account-identifier-ABCDEFGHIJKLMNOPQRSTUVWX-1234567890. The component wraps long words and preserves the heading control.",
  },
  {
    value: "direction",
    label: "اتجاه النص واللوحة",
    content:
      "This sample uses an RTL root. Keyboard handling is provided by Radix, with logical text alignment in CSS.",
  },
];
export default function AccordionLongContentDemo() {
  return (
    <Stack width={384} dir="rtl">
      <Accordion
        chevronPosition="start"
        type="single"
        collapsible
        dir="rtl"
        defaultValue="long"
        items={items}
      />
    </Stack>
  );
}
