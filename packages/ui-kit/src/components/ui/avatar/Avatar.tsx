import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { Icons } from "../icons/index";

export type AvatarSize = "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * URL of the avatar image.
   */
  src?: string;

  /**
   * Accessible name for the avatar (image or fallback).
   *
   * - Provide a meaningful label when the avatar conveys identity (e.g. "Jane Doe").
   * - Use an empty string (`alt=""`) when decorative; the entire avatar is hidden from assistive tech.
   *
   * If the image cannot be shown, the fallback is labeled using this value via `aria-label`.
   */
  alt?: string;

  /**
   * Fallback content when the image is missing or fails to load.
   *
   * Common options:
   * - Initials: "JD"
   * - Icon: `<Icons.User />`
   *
   * @defaultValue `<Icons.User />`
   */
  fallback?: React.ReactNode;

  /**
   * Size preset of the avatar.
   *
   * @defaultValue "md"
   */
  size?: AvatarSize;

  /**
   * Shape of the avatar.
   *
   * @defaultValue "circle"
   */
  shape?: AvatarShape;

  /**
   * Extra props for the underlying <img /> element.
   *
   * Useful for:
   * - `referrerPolicy`, `crossOrigin`
   * - custom `onLoad` / `onError`
   * - `loading`, `decoding` overrides
   */
  imgProps?: Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    "src" | "alt" | "className"
  >;
}

/**
 * Avatar – a simple, semantic avatar component.
 */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt = "",
      fallback,
      size = "md",
      shape = "circle",
      imgProps,
      ...props
    },
    ref,
  ) => {
    // Store which src failed, instead of a generic error flag.
    const [failedSrc, setFailedSrc] = React.useState<string | undefined>(
      undefined,
    );

    // If src changes, failedSrc will no longer match => image will show again.
    const showImage = Boolean(src) && failedSrc !== src;
    const effectiveFallback = fallback ?? <Icons.User />;

    const handleImgError: React.ReactEventHandler<HTMLImageElement> = (e) => {
      // If current src fails, mark it as failed.
      if (src) setFailedSrc(src);
      imgProps?.onError?.(e);
    };

    // Wrapper semantics:
    // - Decorative: hide whole avatar from AT.
    // - Image shown: wrapper is presentational; <img> owns the accessible name via alt.
    // - Fallback shown: wrapper becomes the image and uses aria-label.
    const isDecorative = alt === "";
    const wrapperA11yProps = isDecorative
      ? ({ "aria-hidden": true } as const)
      : showImage
        ? ({} as const)
        : ({ role: "img", "aria-label": alt } as const);

    return (
      <div
        ref={ref}
        data-slot="avatar"
        data-size={size}
        data-shape={shape}
        className={cn("pm-avatar", className)}
        {...props}
        {...wrapperA11yProps}
      >
        {showImage && (
          <img
            src={src}
            alt={alt}
            className="pm-avatar-image"
            loading={imgProps?.loading ?? "lazy"}
            decoding={imgProps?.decoding ?? "async"}
            {...imgProps}
            onError={handleImgError}
          />
        )}

        {!showImage && (
          <div
            data-slot="avatar-fallback"
            className="pm-avatar-fallback"
            aria-hidden="true"
          >
            {effectiveFallback}
          </div>
        )}
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export default Avatar;
