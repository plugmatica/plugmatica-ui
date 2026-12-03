"use client";

import type { DialogProps } from "@radix-ui/react-dialog";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Dialog } from "../../overlay/dialog/Dialog";
import type { ButtonColor } from "../button/Button";
import { Input } from "../input/Input";
import { Separator } from "../separator/Separator";
import { Spinner } from "../spinner/Spinner";

/* ============================
   Internal Types & Utils
   ============================ */

export interface CommandItemProp {
  id?: string;
  label: React.ReactNode;
  value?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  onSelect?: (value: string) => void;
  disabled?: boolean;
  variant?: "default" | "danger" | "destructive";
  keywords?: string[];
}

export interface CommandGroupProp {
  heading: string;
  items: CommandItemProp[];
}

export interface CommandProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive> {
  /**
   * Optional items to render. When provided, Command renders a list of items automatically.
   */
  items?: CommandItemProp[];
  /**
   * Optional groups of items to render.
   */
  groups?: CommandGroupProp[];
  /**
   * Optional placeholder for the input.
   */
  placeholder?: string;
  /**
   * Optional loading state.
   */
  loading?: boolean;
  /**
   * Optional empty state content.
   */
  emptyContent?: React.ReactNode;
  /**
   * Optional footer content.
   */
  footer?: React.ReactNode;
  /**
   * Controlled value of the input.
   */
  value?: string;
  /**
   * Callback when the input value changes.
   */
  onValueChange?: (value: string) => void;
}

/* ============================
   Internal Components (NOT Exported)
   ============================ */

export const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> & {
    loading?: boolean;
  }
>(({ className, loading, ...props }, ref) => (
  <div className="pm-command-input-wrapper" cmdk-input-wrapper="">
    <CommandPrimitive.Input ref={ref} asChild {...props}>
      <Input
        prefix={
          loading ? (
            <Spinner size="sm" />
          ) : (
            <Search className="pm-command-input-icon" aria-hidden="true" />
          )
        }
        size="md"
        className={cn("pm-command-input", className)}
        wrapperClassName="pm-command-input-control"
      />
    </CommandPrimitive.Input>
  </div>
));
CommandInput.displayName = CommandPrimitive.Input.displayName;

export interface CommandListProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.List> {
  /** Fill the available height of a persistent command surface instead of using the popover-oriented max height. */
  fill?: boolean;
}

export const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  CommandListProps
>(({ className, fill = false, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    data-fill={fill ? "true" : undefined}
    className={cn("pm-command-list", className)}
    {...props}
  />
));
CommandList.displayName = CommandPrimitive.List.displayName;

export const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => (
  <CommandPrimitive.Empty ref={ref} className="pm-command-empty" {...props} />
));
CommandEmpty.displayName = CommandPrimitive.Empty.displayName;

export const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn("pm-command-group", className)}
    {...props}
  />
));
CommandGroup.displayName = CommandPrimitive.Group.displayName;

export const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator ref={ref} asChild {...props}>
    <Separator className={cn("my-1", className)} />
  </CommandPrimitive.Separator>
));
CommandSeparator.displayName = CommandPrimitive.Separator.displayName;

export const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item> & {
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    color?: ButtonColor;
  }
>(
  (
    {
      className,
      leading,
      trailing,
      color = "secondary",
      children,
      asChild = false,
      ...props
    },
    ref,
  ) => {
    const content = (
      <>
        {leading != null && (
          <span className="pm-command-item-leading">{leading}</span>
        )}
        <span className="pm-command-item-label">{children}</span>
        {trailing != null && (
          <span className="pm-command-item-trailing">{trailing}</span>
        )}
      </>
    );
    return (
      <CommandPrimitive.Item
        ref={ref}
        asChild={asChild}
        className={cn("pm-command-item", className)}
        data-color={color}
        {...props}
      >
        {asChild ? <div>{content}</div> : content}
      </CommandPrimitive.Item>
    );
  },
);
CommandItem.displayName = CommandPrimitive.Item.displayName;

export const CommandShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return <span className={cn("pm-command-shortcut", className)} {...props} />;
};
CommandShortcut.displayName = "CommandShortcut";

export const CommandFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn("pm-command-footer", className)} {...props} />;
};
CommandFooter.displayName = "CommandFooter";

/* ============================
   Public Components
   ============================ */

/**
 * The root Command component.
 *
 * Strictly prop-driven component that utilizes internal ui-kit components.
 */
export const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  CommandProps
>(
  (
    {
      className,
      items,
      groups,
      placeholder,
      loading,
      emptyContent,
      footer,
      value,
      onValueChange,
      children,
      onKeyDown,
      onPointerMove,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const effectivePlaceholder = placeholder ?? t("command.placeholder");
    const effectiveEmptyContent = emptyContent ?? t("command.empty");
    const [interactionMode, setInteractionMode] = React.useState<
      "mouse" | "keyboard"
    >("mouse");

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      setInteractionMode("keyboard");
      onKeyDown?.(e);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      setInteractionMode("mouse");
      onPointerMove?.(e);
    };

    const isPropDriven = Boolean(
      items || groups || placeholder || loading || emptyContent || footer,
    );

    const content = isPropDriven ? (
      <>
        <CommandInput
          placeholder={effectivePlaceholder}
          loading={loading}
          value={value}
          onValueChange={onValueChange}
        />
        <CommandList>
          <CommandEmpty>{effectiveEmptyContent}</CommandEmpty>
          {items && items.length > 0 && (
            <CommandGroup>
              {items.map((item, i) => (
                <CommandItem
                  key={item.id || i}
                  value={
                    item.value ||
                    (typeof item.label === "string" ? item.label : undefined)
                  }
                  onSelect={item.onSelect}
                  disabled={item.disabled}
                  color={
                    item.variant === "danger" || item.variant === "destructive"
                      ? "destructive"
                      : "default"
                  }
                  leading={item.icon}
                  trailing={
                    item.shortcut ? (
                      <CommandShortcut>{item.shortcut}</CommandShortcut>
                    ) : undefined
                  }
                  keywords={item.keywords}
                >
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {groups &&
            groups.map((group, i) => (
              <React.Fragment key={i}>
                {i > 0 && <CommandSeparator />}
                <CommandGroup heading={group.heading}>
                  {group.items.map((item, j) => (
                    <CommandItem
                      key={item.id || `${i}-${j}`}
                      value={
                        item.value ||
                        (typeof item.label === "string"
                          ? item.label
                          : undefined)
                      }
                      onSelect={item.onSelect}
                      disabled={item.disabled}
                      color={
                        item.variant === "danger" ||
                        item.variant === "destructive"
                          ? "destructive"
                          : "default"
                      }
                      leading={item.icon}
                      trailing={
                        item.shortcut ? (
                          <CommandShortcut>{item.shortcut}</CommandShortcut>
                        ) : undefined
                      }
                      keywords={item.keywords}
                    >
                      {item.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </React.Fragment>
            ))}
          {children}
        </CommandList>
        {footer && <CommandFooter>{footer}</CommandFooter>}
      </>
    ) : (
      children
    );

    return (
      <CommandPrimitive
        ref={ref}
        className={cn("pm-command", className)}
        data-interaction-mode={interactionMode}
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        {...props}
      >
        {content}
      </CommandPrimitive>
    );
  },
);
Command.displayName = CommandPrimitive.displayName;

export interface CommandDialogProps extends DialogProps, CommandProps {
  /** Radix-accessible dialog name without a visible heading. */
  accessibleTitle?: React.ReactNode;
}

export const CommandDialog = ({
  children,
  title,
  accessibleTitle,
  footer,
  ...props
}: CommandDialogProps) => {
  const { t } = useUiI18n();
  // Command palettes are deliberately headerless. Radix still requires a
  // DialogTitle for screen readers, so use the search purpose as its name.
  const screenReaderTitle =
    accessibleTitle ??
    (title ? undefined : (props.placeholder ?? t("command.placeholder")));
  return (
    <Dialog
      {...props}
      title={title}
      accessibleTitle={screenReaderTitle}
      footer={footer}
    >
      <Command className="pm-command-dialog" {...props}>
        {children}
      </Command>
    </Dialog>
  );
};

export default Command;
