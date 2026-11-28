import { Stepper } from "@plugmatica/ui-kit";

const stages = [
  { title: "Configure", description: "Workspace preferences" },
  { title: "Connect", description: "Credentials and integrations" },
  { title: "Ready", description: "Activation complete" },
];

/** Compare orientation and indicator sizes without introducing click handlers. */
export default function StepperOrientationDemo() {
  return (
    <div className="grid w-full gap-8">
      <section>
        <h3 className="mb-4 text-sm font-medium">Horizontal • small indicators</h3>
        <Stepper items={stages} value={1} size="sm" aria-label="Compact horizontal progress" />
      </section>
      <section>
        <h3 className="mb-4 text-sm font-medium">Vertical • large indicators</h3>
        <Stepper items={stages} value={1} size="lg" direction="vertical" aria-label="Large vertical progress" />
      </section>
    </div>
  );
}
