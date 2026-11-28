import { Avatar, getInitials } from "@plugmatica/ui-kit";

const portrait = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#b9d6df"/><circle cx="40" cy="31" r="15" fill="#365e74"/><path d="M9 80c3-20 15-31 31-31s28 11 31 31" fill="#365e74"/></svg>',
)}`;

type RowProps = {
  name: string;
  email: string;
  src?: string;
};

function Row({ name, email, src }: RowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar size="md" src={src} alt={name} fallback={getInitials(name)} />
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">{name}</div>
          <div className="truncate text-xs text-muted-foreground">{email}</div>
        </div>
      </div>
      <span className="text-xs text-muted-foreground">Member</span>
    </div>
  );
}

export default function AvatarInListDemo() {
  return (
    <div className="grid gap-2">
      <Row name="Alex Morgan" email="alex@example.com" src={portrait} />
      <Row name="Jordan Lee" email="jordan@example.com" />
    </div>
  );
}
