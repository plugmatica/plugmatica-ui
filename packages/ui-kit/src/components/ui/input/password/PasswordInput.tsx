import { EyeIcon, EyeOffIcon } from "lucide-react";
import * as React from "react";
import { useUiI18n } from "../../../../i18n";
import { ButtonPrimitive } from "../../button/Button";
import { Input, type InputProps } from "../Input";

export interface PasswordInputProps
  extends Omit<InputProps, "type" | "endAction"> {
  /**
   * Optional label for the toggle button.
   */
  toggleLabel?: string;
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ className, toggleLabel, disabled, ...props }, ref) => {
  const { t } = useUiI18n();
  const [visible, setVisible] = React.useState(false);
  const effectiveToggleLabel =
    toggleLabel ?? t(visible ? "input.hidePassword" : "input.showPassword");

  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      disabled={disabled}
      className={className}
      endAction={
        <ButtonPrimitive
          type="button"
          variant="text"
          className="pm-password-input-toggle"
          aria-label={effectiveToggleLabel}
          aria-pressed={visible}
          disabled={disabled}
          leading={
            visible ? (
              <EyeOffIcon aria-hidden="true" />
            ) : (
              <EyeIcon aria-hidden="true" />
            )
          }
          onClick={() => setVisible((v) => !v)}
        />
      }
      {...props}
    />
  );
});

PasswordInput.displayName = "PasswordInput";
