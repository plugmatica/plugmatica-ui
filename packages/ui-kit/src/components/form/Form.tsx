import * as React from "react";
import {
  FieldValues,
  FormProvider,
  Path,
  UseFormReturn,
  useFormContext,
  useFormState,
  type FieldPath,
} from "react-hook-form";

import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  UiExtensionValidationError,
  useExtensionCollection,
  useSemanticExtension,
  type SemanticExtensionScope,
  type SemanticExtensionProps,
} from "../../extensions";
import {
  readCompiledExtensionMetadata,
  type CompiledExtensionCarrier,
} from "../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../extensions/semanticComponent";
import { cn } from "../../foundations/lib/cn";
import { useUiI18n } from "../../i18n";
import { ExtensionErrorState, ExtensionLoadingState } from "../extension-host";
import type {
  FormActionContribution,
  FormFieldContribution,
} from "./FormExtensions";
import {
  FormCascader,
  FormCheckbox,
  FormColorPicker,
  FormDatePicker,
  FormDateTimePicker,
  FormInput,
  FormInputNumber,
  FormMentions,
  FormNumberRange,
  FormRadio,
  FormRangePicker,
  FormRate,
  FormSelect,
  FormSlider,
  FormSwitch,
  FormTextArea,
  FormTimePicker,
  FormTimeRangePicker,
  FormTransfer,
  FormTreeSelect,
  FormUpload,
} from "./FormWrappers";
import { Wizard, WizardStep } from "./Wizard";
import { FormSubmissionContext } from "./FormSubmissionContext";

export interface FormProps<
  TFieldValues extends FieldValues = FieldValues,
  TResult = void,
> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit">,
    SemanticExtensionProps {
  /** React Hook Form instance that owns the form state and validation lifecycle. */
  form: UseFormReturn<TFieldValues>;
  /** Called with validated form values when the form is submitted successfully. */
  onSubmit: (
    values: TFieldValues,
    event?: React.BaseSyntheticEvent,
  ) => TResult | Promise<TResult>;
  /** Layout direction used to arrange labels, controls, or steps within the component. */
  layout?: "vertical" | "horizontal";
  /** Fill a bounded flex column, for scrollable sheet bodies and persistent actions. */
  fill?: boolean;
  /** Content rendered inside the form. */
  children: React.ReactNode;
  /** Called when an extension contribution fails UI-extension validation. */
  onExtensionValidationError?: (error: UiExtensionValidationError) => void;
  /** Receives owner submission/reset failures, also rendered in the form. */
  onSubmitError?: (error: Error) => void;
  /** Reset to the current default values after a completed submit. */
  resetOnSuccess?: boolean;
  /** Safe user-facing copy for submission errors; defaults to the original message. */
  submitErrorMessage?: React.ReactNode;
}

type FormContextValue = {
  layout: "vertical" | "horizontal";
  extensionKey: string;
  form: UseFormReturn<FieldValues>;
  scope: SemanticExtensionScope;
};

const FormContext = React.createContext<FormContextValue | null>(null);

export const useFormLayoutContext = () => {
  const context = React.useContext(FormContext);
  if (!context) {
    throw new Error("useFormLayoutContext must be used within a Form");
  }
  return context;
};

function applyExtensionValidationErrors<TFieldValues extends FieldValues>(
  form: UseFormReturn<TFieldValues>,
  error: UiExtensionValidationError,
): void {
  for (const issue of error.issues) {
    form.setError(issue.field as Path<TFieldValues>, {
      type: issue.code ?? "extension",
      message: issue.message,
    });
  }
}

const FormRoot = <
  TFieldValues extends FieldValues = FieldValues,
  TResult = void,
>(
  forwardedProps: FormProps<TFieldValues, TResult>,
) => {
  const {
    __pmExtension: _compiledExtension,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    form,
    onSubmit,
    onExtensionValidationError,
    onSubmitError,
    resetOnSuccess = false,
    submitErrorMessage,
    layout = "vertical",
    fill = false,
    className,
    children,
    onReset,
    ...props
  } = forwardedProps as FormProps<TFieldValues, TResult> &
    CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    forwardedProps as FormProps<TFieldValues, TResult> &
      CompiledExtensionCarrier,
    "form",
  );
  const scope = useSemanticExtension({
    surface: "form",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "Form",
  });

  const contextValue = React.useMemo<FormContextValue>(
    () => ({
      layout,
      extensionKey: scope.surfaceKey ?? "private-form",
      form: form as unknown as UseFormReturn<FieldValues>,
      scope,
    }),
    [form, layout, scope],
  );

  const extensionPayload = React.useMemo(
    () => ({
      form,
      formKey: contextValue.extensionKey,
    }),
    [contextValue.extensionKey, form],
  );

  const submittingRef = React.useRef(false);
  const submitHandler = React.useRef<(() => Promise<void>) | null>(null);
  const [submitError, setSubmitError] = React.useState<Error | null>(null);
  const reportError = (value: unknown) => {
    const error = value instanceof Error ? value : new Error(String(value));
    setSubmitError(error);
    onSubmitError?.(error);
  };
  const submit = form.handleSubmit(async (values, event) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitError(null);
    form.clearErrors();

    try {
      const result = await scope.runOperation(
        "submit",
        values,
        async (resolvedValues) =>
          onSubmit(resolvedValues as TFieldValues, event),
      );
      if (result.status === "completed" && resetOnSuccess) {
        form.reset();
      }
    } catch (value) {
      if (value instanceof UiExtensionValidationError) {
        applyExtensionValidationErrors(form, value);
        onExtensionValidationError?.(value);
        return;
      }

      reportError(value);
    } finally {
      submittingRef.current = false;
    }
  });

  const reset: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    void scope
      .runOperation("reset", { values: form.getValues() }, async () => {
        form.reset();
        setSubmitError(null);
        onReset?.(event);
      })
      .catch(reportError);
  };

  return (
    <FormContext.Provider value={contextValue}>
      <FormSubmissionContext.Provider value={{ submit, submitHandler }}>
        <FormProvider {...form}>
          <ExtensionOwnerProvider owner={scope.owner}>
            <form
              className={cn("pm-form", `pm-form-${layout}`, className)}
              data-fill={fill || undefined}
              onSubmit={(event) => {
                if (submitHandler.current) {
                  event.preventDefault();
                  void submitHandler.current();
                } else {
                  void submit(event);
                }
              }}
              onReset={reset}
              {...scope.dataAttributes}
              {...props}
            >
              <ExtensionRegion
                scope={scope}
                point="header.before"
                payload={extensionPayload}
              />
              <ExtensionRegion
                scope={scope}
                point="header.after"
                payload={extensionPayload}
              />

              {submitError ? (
                <div role="alert" className="pm-form-error-summary">
                  {submitErrorMessage ?? submitError.message}
                </div>
              ) : null}
              {children}

              <ExtensionRegion
                scope={scope}
                point="footer.before"
                payload={extensionPayload}
              />
              <ExtensionRegion
                scope={scope}
                point="footer.after"
                payload={extensionPayload}
              />
            </form>
          </ExtensionOwnerProvider>
        </FormProvider>
      </FormSubmissionContext.Provider>
    </FormContext.Provider>
  );
};

FormRoot.displayName = "Form";

type FormCollectionProps = {
  children: React.ReactNode;
  className?: string;
};

type FormCollectionPoint = "fields" | "actions";

/** Share the ordered contribution lifecycle, not the two owner-key contracts. */
function FormCollection({
  children,
  className,
  point,
}: FormCollectionProps & { point: FormCollectionPoint }) {
  const context = useFormLayoutContext();
  const payload = React.useMemo(
    () => ({ form: context.form, formKey: context.extensionKey }),
    [context.extensionKey, context.form],
  );
  const ownerItems = React.useMemo(
    () =>
      React.Children.toArray(children).map((child, index) => {
        const element = React.isValidElement(child) ? child : null;
        const props = element?.props as
          | ({ name?: unknown; extensionOrder?: unknown } & Record<
              string,
              unknown
            >)
          | undefined;
        const compiled =
          point === "actions"
            ? readCompiledExtensionMetadata(props, "action")
            : null;
        const key =
          point === "fields"
            ? typeof props?.name === "string" && props.name.trim()
              ? props.name
              : element?.key != null
                ? String(element.key)
                : `owner-field-${index + 1}`
            : compiled
              ? relativeChildKey(context.extensionKey, compiled.key)
              : element?.key != null
                ? String(element.key)
                : `owner-action-${index + 1}`;
        const order =
          typeof props?.extensionOrder === "number"
            ? props.extensionOrder
            : (index + 1) * 1000;
        return { key, order, value: child };
      }),
    [children, context.extensionKey, point],
  );
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../extensions/types").UiResolvedContribution<
        FormFieldContribution | FormActionContribution
      >,
    ) => ({
      key: entry.contribution.key || entry.extensionKey,
      order: entry.contribution.order ?? entry.order,
      placement: entry.contribution.placement,
      value: entry.contribution.render({
        form: context.form,
        formKey: context.extensionKey,
      }),
    }),
    [context.extensionKey, context.form],
  );
  const collection = useExtensionCollection({
    scope: context.scope,
    point,
    payload,
    ownerItems,
    toExtensionItem,
  });

  return (
    <div className={cn(`pm-form-${point}`, className)}>
      {collection.loading ? <ExtensionLoadingState /> : null}
      {collection.error ? (
        <ExtensionErrorState error={collection.error} />
      ) : null}
      <ExtensionRegion
        scope={context.scope}
        point={`${point}.before`}
        payload={payload}
      />
      {collection.items.map((item) => (
        <React.Fragment key={`${item.source}:${item.key}`}>
          {item.value}
        </React.Fragment>
      ))}
      <ExtensionRegion
        scope={context.scope}
        point={`${point}.after`}
        payload={payload}
      />
    </div>
  );
}

export function FormFields(props: FormCollectionProps) {
  return <FormCollection {...props} point="fields" />;
}

export function FormActions(props: FormCollectionProps) {
  return <FormCollection {...props} point="actions" />;
}

export interface FormErrorSummaryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Primary title content displayed by the form error summary. */
  title?: React.ReactNode;
}

export function FormErrorSummary<
  TFieldValues extends FieldValues = FieldValues,
>({ title, className, ...props }: FormErrorSummaryProps) {
  const { t } = useUiI18n();
  const effectiveTitle = title ?? t("form.errorSummary");
  const form = useFormContext<TFieldValues>();
  // Subscribe independently of the owning Form/FormBlock. A field can report
  // an error without triggering a parent re-render.
  const { errors: fieldErrors } = useFormState({ control: form.control });
  const titleId = React.useId();
  const errors = collectFormErrors(fieldErrors);

  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      aria-labelledby={titleId}
      className={cn("pm-form-error-summary", className)}
      {...props}
    >
      <div id={titleId} className="pm-form-error-summary-title">
        {effectiveTitle}
      </div>
      <ul className="pm-form-error-summary-list">
        {errors.map((error) => (
          <li key={error.path}>
            {error.path === "root" || error.path.startsWith("root.") ? (
              <span>{error.message}</span>
            ) : (
              <button
                type="button"
                className="pm-form-error-summary-link"
                onClick={() =>
                  form.setFocus(error.path as FieldPath<TFieldValues>, {
                    shouldSelect: true,
                  })
                }
              >
                {error.message}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function collectFormErrors(
  errors: object,
  prefix = "",
): { path: string; message: string }[] {
  const result: { path: string; message: string }[] = [];

  for (const [key, value] of Object.entries(errors)) {
    if (!value || typeof value !== "object") continue;
    const path = prefix ? `${prefix}.${key}` : key;
    const message = "message" in value ? value.message : undefined;
    if (typeof message === "string" && message.trim()) {
      result.push({ path, message });
    }

    for (const [childKey, childValue] of Object.entries(value)) {
      if (["type", "message", "ref", "types"].includes(childKey)) continue;
      if (!childValue || typeof childValue !== "object") continue;
      result.push(...collectFormErrors({ [childKey]: childValue }, path));
    }
  }

  return result;
}

function relativeChildKey(parentKey: string, childKey: string): string {
  const prefix = `${parentKey}.`;
  return childKey.startsWith(prefix) ? childKey.slice(prefix.length) : childKey;
}

export type FormComponent = typeof FormRoot & {
  Fields: typeof FormFields;
  Actions: typeof FormActions;
  ErrorSummary: typeof FormErrorSummary;
  Input: typeof FormInput;
  TextArea: typeof FormTextArea;
  InputNumber: typeof FormInputNumber;
  Number: typeof FormInputNumber;
  Select: typeof FormSelect;
  Checkbox: typeof FormCheckbox;
  Switch: typeof FormSwitch;
  Radio: typeof FormRadio;
  Slider: typeof FormSlider;
  Rate: typeof FormRate;
  ColorPicker: typeof FormColorPicker;
  Mentions: typeof FormMentions;
  TreeSelect: typeof FormTreeSelect;
  Cascader: typeof FormCascader;
  Transfer: typeof FormTransfer;
  Upload: typeof FormUpload;
  DatePicker: typeof FormDatePicker;
  Date: typeof FormDatePicker;
  RangePicker: typeof FormRangePicker;
  DateTimePicker: typeof FormDateTimePicker;
  TimePicker: typeof FormTimePicker;
  TimeRangePicker: typeof FormTimeRangePicker;
  NumberRange: typeof FormNumberRange;
  Wizard: typeof Wizard;
  Step: typeof WizardStep;
};

export const FormField = {
  Input: FormInput,
  TextArea: FormTextArea,
  InputNumber: FormInputNumber,
  Number: FormInputNumber,
  Select: FormSelect,
  Checkbox: FormCheckbox,
  Switch: FormSwitch,
  Radio: FormRadio,
  Slider: FormSlider,
  Rate: FormRate,
  ColorPicker: FormColorPicker,
  Mentions: FormMentions,
  TreeSelect: FormTreeSelect,
  Cascader: FormCascader,
  Transfer: FormTransfer,
  Upload: FormUpload,
  DatePicker: FormDatePicker,
  Date: FormDatePicker,
  RangePicker: FormRangePicker,
  DateTimePicker: FormDateTimePicker,
  TimePicker: FormTimePicker,
  TimeRangePicker: FormTimeRangePicker,
  NumberRange: FormNumberRange,
};

export const Form = Object.assign(FormRoot, {
  Fields: FormFields,
  Actions: FormActions,
  ErrorSummary: FormErrorSummary,
  ...FormField,
  Wizard,
  Step: WizardStep,
}) as FormComponent;
