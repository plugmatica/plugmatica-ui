import {
  Upload,
  Button,
  type UploadFile,
  Stack,
  Typography,
  Card,
  Icon,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function CustomUploadTriggerDemo() {
  const [profile, setProfile] = React.useState<UploadFile[]>([]);
  const [documents, setDocuments] = React.useState<UploadFile[]>([]);
  return (
    <Stack width={448} shrink gap="lg">
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Native button trigger
        </Typography.Text>
        <Upload
          value={profile}
          onValueChange={setProfile}
          accept="image/*"
          dragAndDrop={false}
        >
          <Button
            variant="outlined"
            shape="circle"
            aria-label="Choose profile photo"
            leading={<Icon name="User" aria-hidden="true" />}
          />
        </Upload>
        <Typography.Text as="p" size="sm" role="status">
          Profile: {profile[0]?.name ?? "none"}
        </Typography.Text>
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Keyboard-accessible custom card
        </Typography.Text>
        <Upload
          value={documents}
          onValueChange={setDocuments}
          dragAndDrop
          multiple
        >
          <Card
            variant="outline"
            role="button"
            tabIndex={0}
            aria-label="Choose or drop documents"
          >
            <Stack align="center" gap="sm">
              <Icon name="Upload" size={24} />
              <Typography.Text weight="medium" size="sm">
                Choose or drop documents
              </Typography.Text>
              <Typography.Text size="xs" color="muted">
                Use Tab to focus this card and Enter or Space to select files.
              </Typography.Text>
            </Stack>
          </Card>
        </Upload>
        <Typography.Text as="p" size="sm" role="status">
          Documents: {documents.length}
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
