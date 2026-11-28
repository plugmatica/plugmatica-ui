import { Upload, Button, type UploadFile } from "@plugmatica/ui-kit";
import { User } from "lucide-react";
import * as React from "react";

export default function CustomUploadTriggerDemo() {
  const [profile, setProfile] = React.useState<UploadFile[]>([]);
  const [documents, setDocuments] = React.useState<UploadFile[]>([]);
  return (
    <div className="flex flex-col gap-6 max-w-md">
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Native button trigger</h3>
        <Upload value={profile} onValueChange={setProfile} accept="image/*" dragAndDrop={false}>
          <Button variant="outlined" shape="circle" aria-label="Choose profile photo">
            <User aria-hidden="true" />
          </Button>
        </Upload>
        <p role="status" className="text-sm">Profile: {profile[0]?.name ?? "none"}</p>
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Keyboard-accessible custom card</h3>
        <Upload value={documents} onValueChange={setDocuments} dragAndDrop multiple>
          <div className="p-6 border-2 border-dashed rounded-xl flex flex-col items-center gap-2 hover:bg-muted/50 cursor-pointer">
            <span className="text-sm font-medium">Choose or drop documents</span>
            <span className="text-xs text-muted-foreground text-center">
              This div receives button semantics, Tab focus, and Enter/Space activation.
            </span>
          </div>
        </Upload>
        <p role="status" className="text-sm">Documents: {documents.length}</p>
      </section>
    </div>
  );
}
