import { Avatar, getInitials, List, Typography } from "@plugmatica/ui-kit";

const portrait = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#b9d6df"/><circle cx="40" cy="31" r="15" fill="#365e74"/><path d="M9 80c3-20 15-31 31-31s28 11 31 31" fill="#365e74"/></svg>',
)}`;

export default function AvatarInListDemo() {
  const members = [
    { name: "Alex Morgan", email: "alex@example.com", src: portrait },
    { name: "Jordan Lee", email: "jordan@example.com", src: undefined },
  ];

  return (
    <List
      variant="outline"
      items={members.map(({ name, email, src }) => ({
        id: email,
        title: name,
        description: email,
        leading: (
          <Avatar size="md" src={src} alt="" fallback={getInitials(name)} />
        ),
        trailing: (
          <Typography.Text size="xs" color="muted">
            Member
          </Typography.Text>
        ),
      }))}
    />
  );
}
