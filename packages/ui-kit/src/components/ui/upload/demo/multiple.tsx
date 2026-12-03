import {
  Upload,
  Button,
  type UploadFile,
  type UploadRejection,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function MultipleUploadDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const [rejections, setRejections] = React.useState<UploadRejection[]>([]);
  return (
    <Stack width={384} shrink gap="md">
      <Upload
        multiple
        value={files}
        onValueChange={setFiles}
        onReject={setRejections}
        maxCount={3}
      />
      <Typography.Text as="p" size="sm" role="status">
        {files.length} of 3 slots used
      </Typography.Text>
      {rejections.length > 0 && (
        <Typography.Text as="p" size="sm" color="danger" role="alert">
          {rejections.map((r) => r.message).join("; ")}
        </Typography.Text>
      )}
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          disabled={files.length === 0}
          onClick={() => {
            setFiles([]);
            setRejections([]);
          }}
        >
          Clear all
        </Button>
      </Stack>
    </Stack>
  );
}
