import { Avatar, type AvatarSize } from "@plugmatica/ui-kit";

export default function AvatarSizesDemo() {
  const sizes: AvatarSize[] = ["sm", "md", "lg", "xl"];
  return (
    <div className="flex flex-wrap items-end gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Avatar size={size} alt="Alex Morgan" fallback="AM" />
          <span className="text-xs text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
