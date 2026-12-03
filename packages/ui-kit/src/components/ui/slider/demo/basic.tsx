"use client";

import * as React from "react";
import { Slider, Stack, Typography } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [volume, setVolume] = React.useState([50]);
  const [price, setPrice] = React.useState([25, 75]);

  return (
    <Stack width={384} gap="xl">
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Volume
        </Typography.Text>
        <Slider
          aria-label="Volume"
          value={volume}
          onValueChange={setVolume}
          min={0}
          max={100}
          step={1}
        />
        <Typography.Text
          size="sm"
          color="muted"
          aria-live="polite"
          role="status"
        >
          Volume: {volume[0]}%
        </Typography.Text>
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Price filter
        </Typography.Text>
        <Slider
          value={price}
          onValueChange={setPrice}
          min={0}
          max={100}
          step={5}
          minStepsBetweenThumbs={1}
          thumbAriaLabels={["Minimum price", "Maximum price"]}
        />
        <Typography.Text
          size="sm"
          color="muted"
          aria-live="polite"
          role="status"
        >
          Price: ${price[0]} – ${price[1]}
        </Typography.Text>
      </Stack>
    </Stack>
  );
};

export default App;
