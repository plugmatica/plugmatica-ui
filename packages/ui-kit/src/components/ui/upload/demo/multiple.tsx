import { Upload, Button, type UploadFile, type UploadRejection } from "@plugmatica/ui-kit";
import * as React from "react";

export default function MultipleUploadDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const [rejections, setRejections] = React.useState<UploadRejection[]>([]);
  return (
    <div className="max-w-sm space-y-3">
      <Upload
        multiple
        value={files}
        onValueChange={setFiles}
        onReject={setRejections}
        maxCount={3}
      />
      <p role="status" className="text-sm">{files.length} of 3 slots used</p>
      {rejections.length > 0 && (
        <p role="alert" className="text-sm">{rejections.map((r) => r.message).join("; ")}</p>
      )}
      <Button size="sm" variant="outlined" disabled={files.length === 0} onClick={() => { setFiles([]); setRejections([]); }}>
        Clear all
      </Button>
    </div>
  );
}
