import type { ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import type { ExtensionPlacement } from "../../extensions";

export type FormFieldContribution<
  TFieldValues extends FieldValues = FieldValues,
> = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  render(context: {
    form: UseFormReturn<TFieldValues>;
    formKey: string;
  }): ReactNode;
};

/** Actions and fields have the same ordered contribution envelope. */
export type FormActionContribution<
  TFieldValues extends FieldValues = FieldValues,
> = FormFieldContribution<TFieldValues>;
