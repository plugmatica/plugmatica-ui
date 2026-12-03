import { Input, Stack, Typography } from "@plugmatica/ui-kit";

const examples = [
  {
    size: "sm",
    label: "Small — compact filters",
    placeholder: "Filter by reference",
  },
  { size: "md", label: "Medium — default forms", placeholder: "Full name" },
  {
    size: "lg",
    label: "Large — prominent entry",
    placeholder: "Workspace name",
  },
] as const;

export default function App() {
  return (
    <Stack width={384} gap="md">
      {examples.map(({ size, label, placeholder }) => (
        <Stack key={size} gap="xs">
          <Typography.Text as="label" size="sm" htmlFor={`input-size-${size}`}>
            {label}
          </Typography.Text>
          <Input
            id={`input-size-${size}`}
            size={size}
            placeholder={placeholder}
          />
        </Stack>
      ))}
    </Stack>
  );
}
