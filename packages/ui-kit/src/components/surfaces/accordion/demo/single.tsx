import { Stack, Accordion } from "@plugmatica/ui-kit";

const questions = [
  {
    value: "access",
    label: "Does it work with a keyboard?",
    content:
      "Yes. Focus a section heading and press Enter or Space to expand it.",
  },
  {
    value: "close",
    label: "Can the current section close?",
    content: "Yes. With collapsible enabled, select the open heading again.",
  },
  {
    value: "animation",
    label: "What happens when motion is reduced?",
    content:
      "The sections still open and close, but their transition animation is suppressed.",
  },
];

export default function AccordionSingleDemo() {
  return (
    <Stack width={576}>
      <Accordion
        type="single"
        collapsible
        defaultValue="access"
        items={questions}
      />
    </Stack>
  );
}
