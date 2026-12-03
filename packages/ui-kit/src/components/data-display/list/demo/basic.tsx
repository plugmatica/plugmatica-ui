import {
  Stack,
  Typography,
  Avatar,
  Badge,
  Icons,
  List,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function ListBasicDemo() {
  const [selected, setSelected] = React.useState("None yet");
  return (
    <Stack gap="sm">
      <List
        aria-label="Applications"
        density="compact"
        items={[
          {
            id: "customers",
            title: "Customer Management",
            description: "Customer master and relationship management",
            leading: (
              <Avatar
                alt=""
                size="sm"
                shape="square"
                fallback={<Icons.Users />}
              />
            ),
            metadata: <Badge variant="secondary">Operations</Badge>,
            trailing: <Icons.ChevronRight aria-hidden="true" />,
            href: "#pm-list-customers",
          },
          {
            id: "documents",
            title: "Documents",
            description: "Document management",
            leading: (
              <Avatar
                alt=""
                size="sm"
                shape="square"
                fallback={<Icons.Files />}
              />
            ),
            metadata: <Badge variant="secondary">Operations</Badge>,
            trailing: <Icons.ChevronRight aria-hidden="true" />,
            href: "#pm-list-documents",
          },
        ]}
        onItemSelect={(item) => setSelected(String(item.title))}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Selected: {selected}
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted" id="pm-list-customers">
        Customer Management destination (local demo anchor)
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted" id="pm-list-documents">
        Documents destination (local demo anchor)
      </Typography.Text>
    </Stack>
  );
}
