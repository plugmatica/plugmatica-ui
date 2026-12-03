import { graphOutputActionName } from "./graphNodePresentation";
import { Badge, Button, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import { Handle, Position } from "@xyflow/react";
import * as React from "react";

export type GraphNodePort = {
  id: string;
  label: string;
  ariaLabel?: string;
  tone?: GraphNodeTone;
};

export type GraphNodeTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";
export type GraphNodeDensity = "comfortable" | "compact";

export type GraphNodeShellProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: React.ReactNode;
  tone?: GraphNodeTone;
  density?: GraphNodeDensity;
  selected?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  inputs?: GraphNodePort[];
  outputs?: GraphNodePort[];
  /** Optional contextual action shown beside output ports (for example, add the next graph node). */
  onOutputAction?: (port: GraphNodePort) => void;
  /** Accessible label for an output action. */
  outputActionLabel?: (port: GraphNodePort) => string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
};

/** Shared Plugmatica node chrome. Port meaning remains owned by the consuming plugin. */
export function GraphNodeShell({
  title,
  subtitle,
  badge,
  icon,
  tone = "neutral",
  density = "comfortable",
  selected,
  invalid,
  readOnly,
  inputs = [],
  outputs = [],
  onOutputAction,
  outputActionLabel,
  actions,
  children,
}: GraphNodeShellProps) {
  return (
    <div
      className="pm-graph-node"
      data-selected={selected ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-tone={tone}
      data-density={density}
      data-output-count={outputs.length}
    >
      {inputs.map((port, index) => (
        <React.Fragment key={port.id || `input-${index}`}>
          <Handle
            id={port.id || undefined}
            type="target"
            position={Position.Left}
            isConnectable={!readOnly}
            aria-label={
              port.ariaLabel ||
              port.label ||
              port.id ||
              `Input port ${index + 1}`
            }
            className="pm-graph-node__handle pm-graph-node__handle--input"
            data-tone={port.tone}
            style={{ top: `${((index + 1) * 100) / (inputs.length + 1)}%` }}
          />
          {port.label ? (
            <Typography.Text
              size="xs"
              leading="tight"
              color={port.tone === "danger" ? "danger" : "muted"}
              className="pm-graph-node__port-label pm-graph-node__port-label--input"
              data-tone={port.tone}
              style={{ top: `${((index + 1) * 100) / (inputs.length + 1)}%` }}
            >
              {port.label}
            </Typography.Text>
          ) : null}
        </React.Fragment>
      ))}

      <Stack
        direction="row"
        align="center"
        gap="sm"
        className="pm-graph-node__header"
      >
        {icon ? (
          <span className="pm-graph-node__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <Stack align="stretch" gap="xs" className="pm-graph-node__title-wrap">
          <Typography.Text
            size={density === "compact" ? "xs" : "sm"}
            weight="semibold"
            leading="tight"
            className="pm-graph-node__title"
          >
            {title}
          </Typography.Text>
          {subtitle ? (
            <Typography.Text
              size="xs"
              leading="tight"
              color="muted"
              truncate={density === "compact"}
              className="pm-graph-node__subtitle"
            >
              {subtitle}
            </Typography.Text>
          ) : null}
        </Stack>
        {badge ? (
          <Badge size="sm" variant="outline">
            {badge}
          </Badge>
        ) : null}
        {actions ? (
          <div className="pm-graph-node__actions nodrag nopan">{actions}</div>
        ) : null}
      </Stack>
      {children ? <div className="pm-graph-node__body">{children}</div> : null}

      {outputs.map((port, index) => {
        const actionName =
          !readOnly && onOutputAction
            ? graphOutputActionName(port, outputActionLabel)
            : undefined;
        return (
          <React.Fragment key={port.id || `output-${index}`}>
            <Handle
              id={port.id || undefined}
              type="source"
              position={Position.Right}
              isConnectable={!readOnly}
              aria-label={
                port.ariaLabel ||
                port.label ||
                port.id ||
                `Output port ${index + 1}`
              }
              className="pm-graph-node__handle pm-graph-node__handle--output"
              data-tone={port.tone}
              style={{ top: `${((index + 1) * 100) / (outputs.length + 1)}%` }}
            />
            {!readOnly && onOutputAction ? (
              <Button
                variant="outlined"
                size="sm"
                density="compact"
                leading={<Icon name="Plus" size={12} />}
                className="pm-graph-node__quick-add nodrag nopan"
                style={{
                  top: `${((index + 1) * 100) / (outputs.length + 1)}%`,
                }}
                aria-label={actionName}
                title={actionName}
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onOutputAction(port);
                }}
              />
            ) : null}
            {port.label ? (
              <Typography.Text
                size="xs"
                leading="tight"
                color={port.tone === "danger" ? "danger" : "muted"}
                className="pm-graph-node__port-label pm-graph-node__port-label--output"
                data-tone={port.tone}
                style={{
                  top: `${((index + 1) * 100) / (outputs.length + 1)}%`,
                }}
              >
                {port.label}
              </Typography.Text>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}
