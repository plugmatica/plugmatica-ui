import {
  Upload,
  Button,
  type UploadFile,
  type UploadRejection,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const initialFiles: UploadFile[] = [
  {
    uid: "report",
    name: "report.pdf",
    status: "uploading",
    progress: 40,
    size: 1_250_000,
    type: "application/pdf",
  },
];

export default function UploadValidationProgressDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>(initialFiles);
  const [rejections, setRejections] = React.useState<UploadRejection[]>([]);
  const advance = () =>
    setFiles((current) =>
      current.map((file) => {
        if (file.status !== "uploading") return file;
        const progress = Math.min(100, (file.progress ?? 0) + 30);
        return {
          ...file,
          progress,
          status: progress === 100 ? "done" : "uploading",
        };
      }),
    );

  return (
    <Stack width={448} shrink gap="md">
      <Upload
        value={files}
        onValueChange={setFiles}
        onReject={setRejections}
        onCancel={(file) =>
          setFiles((current) =>
            current.map((item) =>
              item.uid === file.uid
                ? { ...item, status: "ready", progress: undefined }
                : item,
            ),
          )
        }
        accept="application/pdf"
        maxCount={3}
        maxSize={5 * 1024 * 1024}
        multiple
      />
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          onClick={advance}
          disabled={!files.some((file) => file.status === "uploading")}
        >
          Simulate next progress step
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted">
        This button changes local demo state only. Upload does not send files;
        production transport must report progress and handle cancellation.
      </Typography.Text>
      {rejections.length > 0 && (
        <Typography.Text as="p" size="sm" color="danger" role="alert">
          {rejections.map((r) => r.message).join("; ")}
        </Typography.Text>
      )}
    </Stack>
  );
}
