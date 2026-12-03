import * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import {
  Controller,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  useSemanticExtension,
  type SemanticExtensionProps,
} from "../../extensions";
import { cn } from "../../foundations/lib/cn";
import { useUiI18n } from "../../i18n";

export type FormFieldWrapperExtensionProps = SemanticExtensionProps & {
  /** @internal Compiler-resolved full key forwarded by standard field wrappers. */
  compiledExtensionKey?: string;
  /** Used by Form.Fields when merging owner and contributed fields. */
  extensionOrder?: number;
  onExtensionOperationError?: (
    error: Error,
    operation: "change" | "blur",
  ) => void;
};

type FormItemContextValue = {
  id: string;
  name: string;
  required: boolean;
  hasLabel: boolean;
  hasDescription: boolean;
};

const FormItemContext = React.createContext<FormItemContextValue | null>(null);

export const FormFieldWrapper = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  description,
  required,
  children,
  rules,
  extension: _extension,
  instanceKey,
  extensionContext,
  compiledExtensionKey,
  extensionOrder: _extensionOrder,
  onExtensionOperationError,
  ...props
}: Omit<ControllerProps<TFieldValues, TName>, "render"> &
  FormFieldWrapperExtensionProps & {
    render?: ControllerProps<TFieldValues, TName>["render"];
    label?: string;
    description?: string;
    required?: boolean;
    children?: ControllerProps<TFieldValues, TName>["render"];
  }) => {
  const form = useFormContext<TFieldValues>();
  const { t } = useUiI18n();
  const changeSequenceRef = React.useRef(0);
  const fieldKey = compiledExtensionKey?.trim() || String(props.name);
  const scope = useSemanticExtension({
    surface: "field",
    extensionKey: fieldKey,
    instanceKey,
    extensionContext,
    component: "FormField",
  });
  const configuredRequired = rules?.required;
  const requiredByRule =
    typeof configuredRequired === "object"
      ? Boolean(configuredRequired.value)
      : Boolean(configuredRequired);
  const isRequired = Boolean(required || requiredByRule);
  const mergedRules = {
    ...rules,
    ...(required
      ? {
          required: requiredByRule ? configuredRequired : t("form.required"),
        }
      : {}),
  };
  const payload = {
    field: String(props.name),
    fieldKey: scope.surfaceKey ?? fieldKey,
    label,
    description,
    required: isRequired,
    form,
  };

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <FormItem
        className="pm-form-field-wrapped"
        name={String(props.name)}
        required={isRequired}
        hasLabel={Boolean(label)}
        hasDescription={Boolean(description)}
        {...scope.dataAttributes}
      >
        <div className="pm-form-field-label-group">
          <ExtensionRegion
            scope={scope}
            point="label.before"
            payload={payload}
          />
          {label ? <FormLabel required={isRequired}>{label}</FormLabel> : null}
          <ExtensionRegion
            scope={scope}
            point="label.after"
            payload={payload}
          />
        </div>

        <Controller
          {...props}
          rules={mergedRules}
          render={(renderProps) => {
            const field = {
              ...renderProps.field,
              onChange: (input: unknown) => {
                const value = normalizeInputValue(input);
                const previousValue = form.getValues(props.name);
                const changeSequence = ++changeSequenceRef.current;

                void scope
                  .runOperation(
                    "change",
                    {
                      field: String(props.name),
                      value,
                      previousValue,
                    },
                    async (resolved) => {
                      if (changeSequence === changeSequenceRef.current) {
                        renderProps.field.onChange(resolved.value);
                      }
                    },
                  )
                  .catch((failure: unknown) => {
                    if (changeSequence !== changeSequenceRef.current) {
                      return;
                    }
                    const error = asError(failure);
                    form.setError(props.name, {
                      type: "extension",
                      message: error.message,
                    });
                    onExtensionOperationError?.(error, "change");
                  });
              },
              onBlur: () => {
                void scope
                  .runOperation(
                    "blur",
                    { field: String(props.name) },
                    async () => {
                      renderProps.field.onBlur();
                    },
                  )
                  .catch((failure: unknown) => {
                    const error = asError(failure);
                    form.setError(props.name, {
                      type: "extension",
                      message: error.message,
                    });
                    onExtensionOperationError?.(error, "blur");
                  });
              },
            };
            const resolvedRenderProps = {
              ...renderProps,
              field,
            };

            return (
              <div className="pm-form-field-body">
                <ExtensionRegion
                  scope={scope}
                  point="control.before"
                  payload={{ ...payload, fieldState: renderProps.fieldState }}
                />
                <FormControl>
                  {props.render
                    ? props.render(resolvedRenderProps)
                    : (children?.(resolvedRenderProps) ?? null)}
                </FormControl>
                <ExtensionRegion
                  scope={scope}
                  point="control.after"
                  payload={{ ...payload, fieldState: renderProps.fieldState }}
                />

                <ExtensionRegion
                  scope={scope}
                  point="description.before"
                  payload={payload}
                />
                {description ? (
                  <FormDescription>{description}</FormDescription>
                ) : null}
                <ExtensionRegion
                  scope={scope}
                  point="description.after"
                  payload={payload}
                />

                <ExtensionRegion
                  scope={scope}
                  point="message.before"
                  payload={{ ...payload, fieldState: renderProps.fieldState }}
                />
                <FormMessage />
                <ExtensionRegion
                  scope={scope}
                  point="message.after"
                  payload={{ ...payload, fieldState: renderProps.fieldState }}
                />
              </div>
            );
          }}
        />
      </FormItem>
    </ExtensionOwnerProvider>
  );
};

export function useFormField() {
  const fieldContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  if (!fieldContext) {
    throw new Error("useFormField must be used within <FormItem>.");
  }

  const fieldState = getFieldState(fieldContext.name, formState);
  const { id } = fieldContext;

  return {
    id,
    name: fieldContext.name,
    required: fieldContext.required,
    hasLabel: fieldContext.hasLabel,
    hasDescription: fieldContext.hasDescription,
    formItemId: `${id}-form-item`,
    formLabelId: `${id}-form-item-label`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
}

export const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    name?: string;
    required?: boolean;
    hasLabel?: boolean;
    hasDescription?: boolean;
  }
>(
  (
    {
      className,
      name,
      required = false,
      hasLabel = false,
      hasDescription = false,
      ...props
    },
    ref,
  ) => {
    const id = React.useId();

    return (
      <FormItemContext.Provider
        value={{ id, name: name || "", required, hasLabel, hasDescription }}
      >
        <div ref={ref} className={cn("pm-form-item", className)} {...props} />
      </FormItemContext.Provider>
    );
  },
);
FormItem.displayName = "FormItem";

export const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & {
    required?: boolean;
  }
>(({ className, required, ...props }, ref) => {
  const { error, formItemId, formLabelId } = useFormField();

  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        "pm-form-label",
        error && "pm-form-label-error",
        required && "pm-form-label-required",
        className,
      )}
      id={formLabelId}
      htmlFor={formItemId}
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";

export const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(
  (
    {
      "aria-describedby": extraDescriptions,
      "aria-labelledby": extraLabels,
      children,
      ...props
    },
    ref,
  ) => {
    const {
      error,
      required,
      hasLabel,
      hasDescription,
      formItemId,
      formLabelId,
      formDescriptionId,
      formMessageId,
    } = useFormField();
    const childAria = React.isValidElement(children)
      ? (children.props as React.AriaAttributes)
      : null;
    const mergeIds = (...values: (string | undefined)[]) =>
      Array.from(
        new Set(
          values.flatMap((value) => value?.split(/\s+/) ?? []).filter(Boolean),
        ),
      ).join(" ") || undefined;
    const describedBy = mergeIds(
      hasDescription ? formDescriptionId : undefined,
      error ? formMessageId : undefined,
      extraDescriptions,
      childAria?.["aria-describedby"],
    );
    const labelledBy = mergeIds(
      hasLabel ? formLabelId : undefined,
      extraLabels,
      childAria?.["aria-labelledby"],
    );
    // Radix Slot gives child props precedence. Merge child-owned ARIA IDs first
    // so caller annotations never mask generated validation and help text.
    const resolvedChild =
      React.isValidElement(children) &&
      (childAria?.["aria-describedby"] || childAria?.["aria-labelledby"])
        ? React.cloneElement(
            children as React.ReactElement<React.AriaAttributes>,
            {
              "aria-describedby": describedBy,
              "aria-labelledby": labelledBy,
            },
          )
        : children;

    return (
      <Slot
        ref={ref}
        id={formItemId}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        aria-required={required || undefined}
        {...props}
      >
        {resolvedChild}
      </Slot>
    );
  },
);
FormControl.displayName = "FormControl";

export const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("pm-form-description", className)}
      {...props}
    />
  );
});
FormDescription.displayName = "FormDescription";

export const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error.message ?? "") : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn("pm-form-message", className)}
      role="alert"
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = "FormMessage";

function normalizeInputValue(input: unknown): unknown {
  if (
    input &&
    typeof input === "object" &&
    "target" in input &&
    (input as { target?: unknown }).target &&
    typeof (input as { target: unknown }).target === "object"
  ) {
    const target = (
      input as {
        target: {
          type?: unknown;
          value?: unknown;
          checked?: unknown;
        };
      }
    ).target;

    return target.type === "checkbox" ? target.checked : target.value;
  }

  return input;
}

function asError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value));
}
