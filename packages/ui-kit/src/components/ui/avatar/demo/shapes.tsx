import { Avatar } from "@plugmatica/ui-kit";

export default function AvatarShapesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Avatar shape="circle" alt="Alex Morgan" fallback="AM" />
        <span className="text-xs text-muted-foreground">Person · circle</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Avatar shape="square" alt="Acme Studio" fallback="AS" />
        <span className="text-xs text-muted-foreground">Team · square</span>
      </div>
    </div>
  );
}
