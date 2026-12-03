import * as React from "react";

/**
 * Visual style of the KBD component.
 * @public
 */
export type KbdVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info";

/**
 * Size of the KBD component.
 * @public
 */
export type KbdSize = "sm" | "md" | "lg";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Visual style of the KBD component.
   *
   * @defaultValue "default"
   */
  variant?: KbdVariant;

  /**
   * Size of the KBD component.
   *
   * @defaultValue "md"
   */
  size?: KbdSize;

  /**
   * Whether to automatically parse combination strings (e.g., "Cmd+K").
   * If true, it will split the string by `separator` and render each part.
   *
   * @defaultValue true
   */
  autoParse?: boolean;

  /**
   * The separator used when auto-parsing combination strings.
   *
   * @defaultValue "+"
   */
  separator?: string;

  /** Explicit shortcut keys, for keys containing the separator or constructed combinations. Takes precedence over children. */
  keys?: readonly string[];

  /** Permit unusually long key labels to wrap within available inline space. */
  wrap?: boolean;
}
