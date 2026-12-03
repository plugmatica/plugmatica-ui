import * as React from "react";
import type {
  ControllerRenderProps,
  FieldPath,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";
import type { SemanticExtensionProps } from "../../extensions";
import { Cascader, type CascaderProps } from "../ui/cascader";
import { Checkbox, type CheckboxProps } from "../ui/checkbox";
import { ColorPicker, type ColorPickerProps } from "../ui/color-picker";
import {
  DatePicker,
  DateTimePicker,
  RangePicker,
  type DatePickerProps,
  type DateTimePickerProps,
  type RangePickerProps,
} from "../ui/date-picker";
import { dateOnlyFromDate, dateOnlyToDate } from "../ui/date-picker/dateOnly";
import { Input, type InputProps } from "../ui/input";
import {
  NumberInput,
  type NumberInputProps,
} from "../ui/input/number/NumberInput";
import { Mentions, type MentionsProps } from "../ui/mentions";
import { NumberRange, type NumberRangeProps } from "../ui/number-range";
import { Radio, RadioGroup } from "../ui/radio";
import { Rate, type RateProps } from "../ui/rate";
import { Select, type SelectOption, type SelectProps } from "../ui/select";
import { Slider, type SliderProps } from "../ui/slider";
import { Switch, type SwitchProps } from "../ui/switch";
import { Textarea, type TextareaProps } from "../ui/textarea";
import {
  TimePicker,
  TimeRangePicker,
  type TimePickerProps,
  type TimeRangePickerProps,
} from "../ui/time-picker";
import { Transfer, type TransferProps } from "../ui/transfer";
import { TreeSelect, type TreeSelectProps } from "../ui/tree-select";
import { Upload, type UploadProps } from "../ui/upload";
import { consumeCompiledExtensionMetadata } from "../../extensions/compiledMetadata";
import { FormFieldWrapper, useFormField } from "./FormField";

type BaseWrapperProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;

  extensionOrder?: number;
  onExtensionOperationError?: (
    error: Error,
    operation: "change" | "blur",
  ) => void;
  label?: string;
  description?: string;
  required?: boolean;
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled"
  >;
} & SemanticExtensionProps;

/**
 * One private lifecycle for all public Form.* fields. Keep the caller's
 * concrete control adapter and public generic props independent: React Hook
 * Form, semantic extension metadata, authorization and field chrome must not
 * diverge as new controls are added.
 *
 * This is a pure render helper, not a React component. It preserves the
 * existing Form.* -> FormFieldWrapper component/owner hierarchy.
 */
function renderFormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TControlProps extends object,
>(
  allProps: BaseWrapperProps<TFieldValues, TName> & TControlProps,
  renderControl: (
    field: ControllerRenderProps<TFieldValues, TName>,
    props: TControlProps,
    required: boolean | undefined,
  ) => React.ReactElement,
) {
  const {
    name,
    extension: _extension,
    instanceKey,
    extensionContext,
    extensionOrder,
    onExtensionOperationError,
    label,
    description,
    required,
    rules,
    ...props
  } = allProps;
  const compiledExtensionKey = consumeCompiledExtensionMetadata(
    props as Record<string, unknown>,
    "field",
  )?.key;
  return (
    <FormFieldWrapper<TFieldValues, TName>
      name={name}
      compiledExtensionKey={compiledExtensionKey}
      instanceKey={instanceKey}
      extensionContext={extensionContext}
      extensionOrder={extensionOrder}
      onExtensionOperationError={onExtensionOperationError}
      label={label}
      description={description}
      required={required}
      rules={rules}
    >
      {({ field }) => renderControl(field, props as TControlProps, required)}
    </FormFieldWrapper>
  );
}

/** Preserve the generic field-path contract of each named public Form control. */
type BoundFormControl<TControlProps extends object> = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  allProps: BaseWrapperProps<TFieldValues, TName> & TControlProps,
) => React.ReactElement;

/**
 * Bind the standard React Hook Form value and interaction contract in one
 * private owner. The three specialized controls (Select, Radio, DatePicker)
 * deliberately keep their distinct field semantics below.
 *
 * The returned signature remains generic in the form's field shape/path, and
 * the existing FormFieldWrapper continues to own extension operations.
 */
function createBoundFormControl<TControlProps extends object>(
  Control: React.ElementType,
  binding: "native" | "value" | "checked",
  displayName: string,
  { blur = false, ref = false }: { blur?: boolean; ref?: boolean } = {},
): BoundFormControl<TControlProps> {
  const BoundControl = <
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  >(
    allProps: BaseWrapperProps<TFieldValues, TName> & TControlProps,
  ) =>
    renderFormField<TFieldValues, TName, TControlProps>(
      allProps,
      (field, props) => {
        // Native inputs historically spread the RHF field first, so explicit
        // caller props must retain their previous precedence.
        const forwarded = props as TControlProps & {
          onChange?: (event: unknown) => void;
          onValueChange?: (value: any) => void;
          onCheckedChange?: (checked: any) => void;
          onBlur?: (event: unknown) => void;
          ref?: React.Ref<unknown>;
        };
        // FormFieldWrapper owns the RHF/extension lifecycle. Consumer callbacks
        // observe the same event/value without replacing that lifecycle.
        const handleBlur = (event: unknown) => {
          field.onBlur();
          forwarded.onBlur?.(event);
        };
        const mergeRef = (instance: unknown) => {
          field.ref(instance);
          const consumerRef = forwarded.ref;
          if (typeof consumerRef === "function") consumerRef(instance);
          else if (consumerRef) {
            (consumerRef as React.MutableRefObject<unknown>).current = instance;
          }
        };
        if (binding === "native") {
          return React.createElement(Control, {
            ...field,
            ...props,
            onChange: (event: unknown) => {
              field.onChange(event);
              forwarded.onChange?.(event);
            },
            onBlur: handleBlur,
            ref: mergeRef,
          });
        }

        const valueProps =
          binding === "checked"
            ? {
                checked: field.value,
                onCheckedChange: (checked: unknown) => {
                  field.onChange(checked);
                  forwarded.onCheckedChange?.(checked);
                },
              }
            : {
                value: field.value,
                onValueChange: (value: unknown) => {
                  field.onChange(value);
                  forwarded.onValueChange?.(value);
                },
              };
        return React.createElement(Control, {
          ...props,
          ...valueProps,
          ...(blur ? { onBlur: handleBlur } : {}),
          ...(ref ? { ref: mergeRef } : {}),
        });
      },
    );
  BoundControl.displayName = displayName;
  return BoundControl;
}

export const FormInput = createBoundFormControl<InputProps>(
  Input,
  "native",
  "FormInput",
);
export const FormTextArea = createBoundFormControl<TextareaProps>(
  Textarea,
  "native",
  "FormTextArea",
);
export const FormInputNumber = createBoundFormControl<NumberInputProps>(
  NumberInput,
  "value",
  "FormInputNumber",
  { blur: true, ref: true },
);

export interface FormSelectProps
  extends Omit<
    SelectProps,
    "children" | "defaultValue" | "name" | "onValueChange" | "value"
  > {
  options: readonly SelectOption[];
  onValueChange?: (value: string) => void;
}

export const FormSelect = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  allProps: BaseWrapperProps<TFieldValues, TName> & FormSelectProps,
) =>
  renderFormField<TFieldValues, TName, FormSelectProps>(
    allProps,
    (field, props, required) => (
      <FormSelectControl field={field} required={required} {...props} />
    ),
  );

function FormSelectControl({
  field,
  required,
  options,
  onValueChange,
  triggerProps,
  triggerRef,
  ...props
}: FormSelectProps & {
  field: {
    value: unknown;
    onChange(value: string): void;
    onBlur(): void;
    ref(instance: unknown): void;
  };
  required?: boolean;
}) {
  const {
    formItemId,
    formDescriptionId,
    formMessageId,
    hasDescription,
    error,
  } = useFormField();

  let emptyValue = "__pm_empty_option__";
  while (options.some((option) => option.value === emptyValue)) {
    emptyValue += "_";
  }

  const hasEmpty = options.some((option) => option.value === "");
  const normalizedOptions = options.map((option) =>
    option.value === "" ? { ...option, value: emptyValue } : option,
  );
  const value = typeof field.value === "string" ? field.value : "";
  const resolvedValue = value === "" && hasEmpty ? emptyValue : value;

  const mergedTriggerRef = (instance: HTMLButtonElement | null) => {
    field.ref(instance);
    if (typeof triggerRef === "function") {
      triggerRef(instance);
    } else if (triggerRef && "current" in triggerRef) {
      (triggerRef as React.MutableRefObject<HTMLButtonElement | null>).current =
        instance;
    }
  };

  return (
    <Select
      {...props}
      options={normalizedOptions}
      value={resolvedValue}
      required={required}
      triggerRef={mergedTriggerRef}
      triggerProps={{
        ...triggerProps,
        id: formItemId,
        onBlur: (event) => {
          field.onBlur();
          triggerProps?.onBlur?.(event);
        },
        "aria-required": required || undefined,
        "aria-invalid": Boolean(error) || undefined,
        "aria-describedby":
          [
            ...new Set(
              [
                hasDescription ? formDescriptionId : undefined,
                error ? formMessageId : undefined,
                ...(triggerProps?.["aria-describedby"] ?? "").split(/\s+/),
              ].filter(Boolean),
            ),
          ].join(" ") || undefined,
      }}
      onValueChange={(next) => {
        const resolved = next === emptyValue ? "" : next;
        field.onChange(resolved);
        onValueChange?.(resolved);
      }}
    />
  );
}

export const FormCheckbox = createBoundFormControl<CheckboxProps>(
  Checkbox,
  "checked",
  "FormCheckbox",
  { blur: true, ref: true },
);
export const FormSwitch = createBoundFormControl<SwitchProps>(
  Switch,
  "checked",
  "FormSwitch",
  { blur: true, ref: true },
);

export interface FormRadioProps {
  options: { label: string; value: string }[];
}

export const FormRadio = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  allProps: BaseWrapperProps<TFieldValues, TName> &
    FormRadioProps &
    React.ComponentPropsWithoutRef<typeof RadioGroup>,
) =>
  renderFormField<
    TFieldValues,
    TName,
    FormRadioProps & React.ComponentPropsWithoutRef<typeof RadioGroup>
  >(allProps, (field, { options, onValueChange, onBlur, ...props }) => (
    <RadioGroup
      {...props}
      value={field.value}
      onValueChange={(value) => {
        field.onChange(value);
        onValueChange?.(value);
      }}
      onBlur={(event) => {
        field.onBlur();
        onBlur?.(event);
      }}
    >
      {options.map((option) => (
        <Radio key={option.value} value={option.value} label={option.label} />
      ))}
    </RadioGroup>
  ));

export const FormSlider = createBoundFormControl<SliderProps>(
  Slider,
  "value",
  "FormSlider",
  { blur: true },
);
export const FormRate = createBoundFormControl<RateProps>(
  Rate,
  "value",
  "FormRate",
);
export const FormColorPicker = createBoundFormControl<ColorPickerProps>(
  ColorPicker,
  "value",
  "FormColorPicker",
);
export const FormMentions = createBoundFormControl<MentionsProps>(
  Mentions,
  "value",
  "FormMentions",
  { blur: true, ref: true },
);
export const FormTreeSelect = createBoundFormControl<TreeSelectProps>(
  TreeSelect,
  "value",
  "FormTreeSelect",
  { ref: true },
);
export const FormCascader = createBoundFormControl<CascaderProps>(
  Cascader,
  "value",
  "FormCascader",
  { ref: true },
);
export const FormTransfer = createBoundFormControl<TransferProps>(
  Transfer,
  "value",
  "FormTransfer",
  { ref: true },
);
export const FormUpload = createBoundFormControl<UploadProps>(
  Upload,
  "value",
  "FormUpload",
  { ref: true },
);

export const FormDatePicker = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  allProps: BaseWrapperProps<TFieldValues, TName> &
    Omit<DatePickerProps, "onClear"> & {
      /** Date objects by default; opt into YYYY-MM-DD strings for calendar-date DTOs. */
      valueFormat?: "date" | "date-only";
      /** Clear through the same authorized field.change operation as selection. */
      clearable?: boolean;
    },
) =>
  renderFormField<
    TFieldValues,
    TName,
    Omit<DatePickerProps, "onClear"> & {
      /** Date objects by default; opt into YYYY-MM-DD strings for calendar-date DTOs. */
      valueFormat?: "date" | "date-only";
      /** Clear through the same authorized field.change operation as selection. */
      clearable?: boolean;
    }
  >(allProps, (field, controlProps) => {
    const { valueFormat = "date", clearable = false, ...props } = controlProps;
    return (
      <DatePicker
        {...props}
        value={
          valueFormat === "date-only"
            ? dateOnlyToDate(field.value)
            : field.value
        }
        onValueChange={(date) => {
          field.onChange(
            valueFormat === "date-only" ? dateOnlyFromDate(date) : date,
          );
          props.onValueChange?.(date);
        }}
        onClear={
          clearable
            ? () => field.onChange(valueFormat === "date-only" ? "" : undefined)
            : undefined
        }
        onBlur={(event) => {
          field.onBlur();
          props.onBlur?.(event);
        }}
        ref={field.ref}
      />
    );
  });

export const FormRangePicker = createBoundFormControl<RangePickerProps>(
  RangePicker,
  "value",
  "FormRangePicker",
  { ref: true },
);
export const FormDateTimePicker = createBoundFormControl<DateTimePickerProps>(
  DateTimePicker,
  "value",
  "FormDateTimePicker",
  { ref: true },
);
export const FormTimePicker = createBoundFormControl<TimePickerProps>(
  TimePicker,
  "value",
  "FormTimePicker",
  { ref: true },
);
export const FormTimeRangePicker = createBoundFormControl<TimeRangePickerProps>(
  TimeRangePicker,
  "value",
  "FormTimeRangePicker",
  { ref: true },
);
export const FormNumberRange = createBoundFormControl<NumberRangeProps>(
  NumberRange,
  "value",
  "FormNumberRange",
  { ref: true },
);
