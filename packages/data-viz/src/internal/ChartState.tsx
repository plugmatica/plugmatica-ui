import * as React from "react";

export type ChartStateVariant = "loading" | "empty" | "error";

export function ChartState({
  role,
  message,
  variant = role === "alert" ? "error" : "empty",
  height = 300,
}: {
  role: "status" | "alert";
  message: string;
  variant?: ChartStateVariant;
  height?: number;
}) {
  return (
    <div
      role={role}
      data-state={variant}
      className="pm-data-viz-state"
      style={{ minHeight: height, height }}
    >
      <span className="pm-data-viz-state-mark" aria-hidden="true" />
      <span className="pm-data-viz-state-message">{message}</span>
    </div>
  );
}
