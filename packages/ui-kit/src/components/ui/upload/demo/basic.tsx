import { Upload, Button, type UploadFile, type UploadRejection } from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicUploadDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const [rejected, setRejected] = React.useState<UploadRejection[]>([]);
  return (
    <div className="max-w-md space-y-3">
      <Upload
        value={files}
        onValueChange={(next) => { setFiles(next); setRejected([]); }}
        onReject={setRejected}
        accept="image/*,.pdf"
        maxSize={10 * 1024 * 1024}
      />
      <p role="status" className="text-sm text-muted-foreground">
        {files[0] ? `Selected ${files[0].name} (${files[0].size ?? 0} bytes)` : "No attachment selected"}.
        File selection is local; no upload starts automatically.
      </p>
      {rejected.length ? <p role="alert" className="text-sm">{rejected[0].message}</p> : null}
      {files.length > 0 && (
        <Button size="sm" variant="outlined" onClick={() => setFiles([])}>Clear attachment</Button>
      )}
    </div>
  );
}
