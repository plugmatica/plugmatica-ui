import type { LucideIcon, LucideProps } from "lucide-react";
import * as LucideIcons from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../../foundations/lib/cn";

type LucideIconMap = Record<string, LucideIcon>;

const lucideIconMap = LucideIcons as unknown as LucideIconMap;

export type IconName = keyof typeof LucideIcons | string;

/**
 * Props accepted by the Plugmatica icon resolver.
 *
 * `ref` is intentionally excluded. `Icon` resolves the requested Lucide
 * component at runtime and is not itself a ref-forwarding component. Keeping
 * `ref` in this public contract would both be misleading and can mix React
 * ref type identities when Lucide and a consumer resolve React declarations
 * from different workspace roots.
 */
export interface IconProps extends Omit<LucideProps, "name" | "ref"> {
  /**
   * Lucide React export name.
   *
   * Prefer exact Lucide names:
   * - "Home"
   * - "Settings"
   * - "Building2"
   * - "FileSpreadsheet"
   *
   * Basic casing recovery is supported:
   * - "home" -> "Home"
   */
  name?: IconName | null;

  /** Icon rendered when the requested icon name cannot be resolved; set null to suppress it. */
  fallbackIcon?: IconName | null;
  /** Custom fallback renderer used when the requested icon cannot be resolved. */
  renderFallback?: () => ReactNode;
  /** Marks the icon as decorative so assistive technologies ignore it. */
  decorative?: boolean;
  /** Theme-aware stroke colour. By default the glyph inherits currentColor. */
  tone?:
    | "default"
    | "muted"
    | "primary"
    | "success"
    | "warning"
    | "danger"
    | "info";
}

export function Icon({
  name,
  fallbackIcon = "Circle",
  renderFallback,
  decorative = true,
  className,
  size = 16,
  tone,
  ...props
}: IconProps) {
  // A decorative icon stays hidden from assistive technology even when a
  // caller forwards a conflicting aria-hidden override through Lucide props.
  const { "aria-hidden": requestedAriaHidden, ...svgProps } = props;
  const IconComponent = resolveIcon(name);

  if (!IconComponent && renderFallback) {
    return renderFallback();
  }

  // Explicit null opts out of the default glyph entirely. Do not silently
  // render Circle when the caller requested no fallback.
  const FallbackIcon =
    fallbackIcon === null
      ? null
      : (resolveIcon(fallbackIcon) ?? LucideIcons.Circle);
  const ResolvedIcon = IconComponent ?? FallbackIcon;

  if (!ResolvedIcon) {
    return null;
  }

  return (
    <ResolvedIcon
      className={cn("pm-icon", className)}
      data-tone={props.color == null ? tone : undefined}
      size={size}
      {...svgProps}
      aria-hidden={decorative ? "true" : requestedAriaHidden}
    />
  );
}

export function resolveIcon(name?: IconName | null): LucideIcon | null {
  if (!name) {
    return null;
  }

  const rawName = String(name).trim();

  if (!rawName) {
    return null;
  }

  const exact = getNamedLucideIcon(rawName);
  if (exact) {
    return exact;
  }

  return getNamedLucideIcon(toPascalCase(rawName));
}

export function hasIcon(name?: IconName | null): boolean {
  return Boolean(resolveIcon(name));
}

/** Reject module helpers/maps and the generic Icon renderer (requires iconNode). */
function getNamedLucideIcon(name: string): LucideIcon | null {
  if (
    name === "Icon" ||
    !Object.prototype.hasOwnProperty.call(lucideIconMap, name)
  ) {
    return null;
  }

  const candidate: unknown = lucideIconMap[name];
  // Lucide's exported glyphs are React forwardRef components; the namespace
  // also contains non-glyph exports such as `icons` and `createLucideIcon`.
  if (
    candidate !== null &&
    typeof candidate === "object" &&
    "$$typeof" in candidate &&
    candidate.$$typeof === Symbol.for("react.forward_ref")
  ) {
    return candidate as LucideIcon;
  }

  return null;
}

function toPascalCase(value: string) {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}
