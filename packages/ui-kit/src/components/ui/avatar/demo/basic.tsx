import { Avatar, Stack } from "@plugmatica/ui-kit";

// Embedded sample artwork keeps the docs usable without a network request.
const portrait = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#b9d6df"/><circle cx="40" cy="31" r="15" fill="#365e74"/><path d="M9 80c3-20 15-31 31-31s28 11 31 31" fill="#365e74"/></svg>',
)}`;

export default function AvatarBasicDemo() {
  return (
    <Stack direction="row" wrap align="center" gap="lg">
      <Avatar src={portrait} alt="Alex Morgan" fallback="AM" />
      <Avatar alt="Jordan Lee" fallback="JL" />
      <Avatar alt="" />
    </Stack>
  );
}
