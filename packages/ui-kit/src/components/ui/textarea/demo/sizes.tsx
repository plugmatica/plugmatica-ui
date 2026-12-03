import * as React from "react";
import { Textarea, Stack, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const id = React.useId();

  return (
    <Stack width={448} gap="lg">
      <Stack gap="sm">
        <Typography.Text
          as="label"
          size="sm"
          weight="medium"
          htmlFor={`${id}-sm`}
        >
          Small — short internal note
        </Typography.Text>
        <Textarea
          id={`${id}-sm`}
          size="sm"
          rows={2}
          defaultValue="A brief note."
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text
          as="label"
          size="sm"
          weight="medium"
          htmlFor={`${id}-md`}
        >
          Medium — default editing size
        </Typography.Text>
        <Textarea
          id={`${id}-md`}
          size="md"
          rows={3}
          defaultValue="Add a few details about the request."
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text
          as="label"
          size="sm"
          weight="medium"
          htmlFor={`${id}-lg`}
        >
          Large — longer description
        </Typography.Text>
        <Textarea
          id={`${id}-lg`}
          size="lg"
          rows={5}
          defaultValue="This editor has a larger preset and more visible rows. Its content can wrap across multiple lines while keeping the same public Textarea API."
        />
      </Stack>
    </Stack>
  );
};

export default App;
