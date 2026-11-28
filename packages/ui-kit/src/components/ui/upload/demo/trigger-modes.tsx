import { Upload } from "@plugmatica/ui-kit";

export default function UploadTriggerModesDemo() {
  return (
    <div className="grid gap-6 max-w-lg">
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Drop zone: choose or drag files</h3>
        <Upload multiple />
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Compact selector: choose files only</h3>
        <Upload dragAndDrop={false} />
      </section>
      <p className="text-sm text-muted-foreground">
        Both modes use a native file input. Dropping is enabled only for the first control;
        selected names appear beneath each trigger. Neither control sends files.
      </p>
    </div>
  );
}
