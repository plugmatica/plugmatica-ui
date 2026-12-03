import { useUiI18n } from "../../i18n";
import * as React from "react";
import {
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
  type SemanticExtensionProps,
} from "../../extensions";
import { type CompiledExtensionCarrier } from "../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../extensions/semanticComponent";
import { cn } from "../../foundations/lib/cn";
import { ExtensionErrorState, ExtensionLoadingState } from "../extension-host";
import { Stepper } from "../navigation/stepper";
import { ButtonPrimitive } from "../ui/button/Button";
import { FormSubmissionContext } from "./FormSubmissionContext";

export interface WizardStepProps {
  /** Stable public identity for this step. */
  stepKey: string;
  /** Primary title content displayed by the wizard step. */
  title: string;
  /** Content rendered inside the wizard step. */
  children: React.ReactNode;
  /** Fields validated before advancing. Omit to validate registered fields; [] is an explicit review-only step. */
  validationFields?: readonly string[];
  /** Explicit ordering value used when wizard steps are arranged. */
  order?: number;
}

/** @internal Use Form.Step from the public package API. */
export const WizardStep = ({ children }: WizardStepProps) => {
  return <div className="pm-wizard-step">{children}</div>;
};

export type WizardStepContribution = {
  key: string;
  title: string;
  order?: number;
  placement?: ExtensionPlacement;
  validationFields?: readonly string[];
  render(): React.ReactNode;
};

export interface WizardProps<TFieldValues extends FieldValues = FieldValues>
  extends SemanticExtensionProps {
  /** Content rendered inside the wizard. */
  children: React.ReactNode;
  /** Called with the final wizard values after the last step completes. */
  onFinish?: (data: TFieldValues) => void | Promise<void>;
  /** Called when the user cancels or exits the current workflow. */
  onCancel?: () => void | Promise<void>;
  /** Called when an asynchronous component action fails. */
  onError?: (error: Error) => void;
  /** Controlled active step identity. */
  currentStep?: string;
  /** Initial active step identity for uncontrolled usage. */
  defaultCurrentStep?: string;
  /** Called after an extension hook allows a step transition. */
  onCurrentStepChange?: (stepKey: string) => void | Promise<void>;
  /** Additional CSS class names applied to the wizard root. */
  className?: string;
}

/** @internal Use Form.Wizard from the public package API. */
export const Wizard = <TFieldValues extends FieldValues = FieldValues>(
  forwardedProps: WizardProps<TFieldValues>,
) => {
  const {
    __pmExtension: _compiledExtension,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    children,
    onFinish,
    onCancel,
    onError,
    currentStep: controlledCurrentStep,
    defaultCurrentStep,
    onCurrentStepChange,
    className,
  } = forwardedProps as WizardProps<TFieldValues> & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    forwardedProps as WizardProps<TFieldValues> & CompiledExtensionCarrier,
    "wizard",
  );
  const [uncontrolledCurrentStep, setUncontrolledCurrentStep] = React.useState<
    string | null
  >(defaultCurrentStep ?? null);
  const [navigationPending, setNavigationPending] = React.useState(false);
  const navigationPendingRef = React.useRef(false);
  const { t } = useUiI18n();
  const methods = useFormContext<TFieldValues>();
  const submission = React.useContext(FormSubmissionContext);
  const [navigationError, setNavigationError] = React.useState<Error | null>(
    null,
  );
  const scope = useSemanticExtension({
    surface: "wizard",
    extensionKey: runtime.extensionKey,
    component: "Wizard",
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
  });

  const ownerSteps = React.useMemo(() => {
    const usedKeys = new Set<string>();
    return React.Children.toArray(children).map((child, index) => {
      if (
        !React.isValidElement<WizardStepProps>(child) ||
        child.type !== WizardStep
      ) {
        throw new Error(
          "Form.Wizard children must be Form.Step elements with a stable stepKey.",
        );
      }

      const key = child.props.stepKey?.trim();
      if (!key) {
        throw new Error(
          "Form.Step requires a non-empty stepKey. Position-based wizard identities are not supported.",
        );
      }
      if (usedKeys.has(key)) {
        throw new Error(
          `Form.Wizard requires unique stepKey values; duplicate: ${key}`,
        );
      }
      usedKeys.add(key);

      return {
        key,
        order: child.props.order ?? (index + 1) * 1000,
        value: {
          title: child.props.title,
          validationFields: child.props.validationFields,
          node: child,
        },
      };
    });
  }, [children]);

  const requestedCurrentStep =
    controlledCurrentStep ??
    uncontrolledCurrentStep ??
    ownerSteps[0]?.key ??
    null;
  const contributionPayload = React.useMemo(
    () => ({ currentStep: requestedCurrentStep, form: methods }),
    [methods, requestedCurrentStep],
  );
  const toExtensionStep = React.useCallback(
    (
      entry: import("../../extensions/types").UiResolvedContribution<WizardStepContribution>,
    ) => ({
      key: entry.contribution.key || entry.extensionKey,
      order: entry.contribution.order ?? entry.order,
      placement: entry.contribution.placement,
      value: {
        title: entry.contribution.title,
        validationFields: entry.contribution.validationFields,
        node: entry.contribution.render(),
      },
    }),
    [],
  );
  const collection = useExtensionCollection({
    scope,
    point: "steps",
    payload: contributionPayload,
    ownerItems: ownerSteps,
    toExtensionItem: toExtensionStep,
  });
  const { loading, error } = collection;
  const steps = collection.items;
  const totalSteps = steps.length;
  const requestedIndex = requestedCurrentStep
    ? steps.findIndex((step) => step.key === requestedCurrentStep)
    : -1;
  const safeCurrentStepIndex = requestedIndex >= 0 ? requestedIndex : 0;
  const activeStep = steps[safeCurrentStepIndex] ?? null;
  const activeStepKey = activeStep?.key ?? null;
  const isLastStep = totalSteps > 0 && safeCurrentStepIndex === totalSteps - 1;
  const pending = navigationPending || methods.formState.isSubmitting;

  const payload = React.useMemo(
    () => ({
      currentStep: activeStepKey,
      currentStepIndex: safeCurrentStepIndex,
      totalSteps,
      form: methods,
    }),
    [activeStepKey, methods, safeCurrentStepIndex, totalSteps],
  );

  const changeStep = React.useCallback(
    async (stepKey: string) => {
      if (controlledCurrentStep === undefined) {
        setUncontrolledCurrentStep(stepKey);
      }
      await onCurrentStepChange?.(stepKey);
    },
    [controlledCurrentStep, onCurrentStepChange],
  );

  const runNavigation = React.useCallback(
    async (action: () => Promise<void>) => {
      if (navigationPendingRef.current) return;
      navigationPendingRef.current = true;
      setNavigationPending(true);
      setNavigationError(null);
      try {
        await action();
      } catch (value) {
        const error = value instanceof Error ? value : new Error(String(value));
        setNavigationError(error);
        onError?.(error);
      } finally {
        navigationPendingRef.current = false;
        setNavigationPending(false);
      }
    },
    [onError],
  );

  const validateCurrentStep = React.useCallback(async () => {
    const fields = activeStep?.value.validationFields;
    if (fields?.length === 0) return true;
    return methods.trigger(fields as FieldPath<TFieldValues>[] | undefined, {
      shouldFocus: true,
    });
  }, [activeStep, methods]);

  const next = async () => {
    if (pending || !activeStep) return;

    await runNavigation(async () => {
      const isValid = await validateCurrentStep();
      if (!isValid) return;

      let finishValues: TFieldValues | undefined;
      if (isLastStep) {
        await methods.handleSubmit(async (data: TFieldValues) => {
          finishValues = data;
        })();
        if (!finishValues) return;
      }
      const validatedValues = finishValues;

      await scope.runOperation(
        isLastStep ? "finish" : "next",
        {
          currentStep: activeStep.key,
          currentStepIndex: safeCurrentStepIndex,
          totalSteps,
        },
        async () => {
          if (isLastStep && validatedValues) {
            if (onFinish) await onFinish(validatedValues);
            else if (submission) await submission.submit();
            else
              throw new Error(
                "Form.Wizard needs a Form submission owner or onFinish.",
              );
            return;
          }

          const nextStep = steps[safeCurrentStepIndex + 1];
          if (nextStep) await changeStep(nextStep.key);
        },
      );
    });
  };

  const previous = async () => {
    if (pending || !activeStep || safeCurrentStepIndex === 0) return;
    await runNavigation(async () => {
      await scope.runOperation(
        "previous",
        {
          currentStep: activeStep.key,
          currentStepIndex: safeCurrentStepIndex,
          totalSteps,
        },
        async () => {
          const previousStep = steps[safeCurrentStepIndex - 1];
          if (previousStep) await changeStep(previousStep.key);
        },
      );
    });
  };

  React.useEffect(() => {
    if (!submission) return;
    const target = submission.submitHandler;
    target.current = next;
    return () => {
      if (target.current === next) target.current = null;
    };
  });

  const cancel = async () => {
    if (pending) return;
    await runNavigation(async () => {
      await scope.runOperation("cancel", {}, async () => onCancel?.());
    });
  };

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <div
        className={cn("pm-wizard", className)}
        aria-busy={pending || loading || undefined}
        {...scope.dataAttributes}
      >
        {loading ? <ExtensionLoadingState /> : null}
        {error ? <ExtensionErrorState error={error} /> : null}
        {navigationError ? (
          <div className="pm-wizard-error" role="alert">
            {navigationError.message}
          </div>
        ) : null}
        <ExtensionRegion
          scope={scope}
          point="header.before"
          payload={payload}
        />
        <Stepper
          className="pm-wizard-progress"
          aria-label={t("wizard.progress")}
          value={safeCurrentStepIndex}
          items={steps.map((step) => ({
            key: step.key,
            title: step.value.title,
          }))}
        />

        <ExtensionRegion
          scope={scope}
          point="content.before"
          payload={payload}
        />
        <div
          className="pm-wizard-content"
          role="group"
          aria-label={activeStep?.value.title}
        >
          {activeStep?.value.node ?? null}
        </div>
        <ExtensionRegion
          scope={scope}
          point="content.after"
          payload={payload}
        />

        <ExtensionRegion
          scope={scope}
          point="footer.before"
          payload={payload}
        />
        <div className="pm-wizard-footer">
          {onCancel ? (
            <ButtonPrimitive
              type="button"
              onClick={() => void cancel()}
              disabled={pending}
            >
              {t("actions.cancel")}
            </ButtonPrimitive>
          ) : null}
          <ButtonPrimitive
            type="button"
            variant="outlined"
            onClick={() => void previous()}
            disabled={pending || safeCurrentStepIndex === 0}
          >
            {t("actions.previous")}
          </ButtonPrimitive>
          {scope.render("footer.actions", payload)}
          <ButtonPrimitive
            type="button"
            onClick={() => void next()}
            disabled={pending || !activeStep}
          >
            {t(isLastStep ? "actions.finish" : "actions.next")}
          </ButtonPrimitive>
        </div>
        <ExtensionRegion scope={scope} point="footer.after" payload={payload} />
      </div>
    </ExtensionOwnerProvider>
  );
};
