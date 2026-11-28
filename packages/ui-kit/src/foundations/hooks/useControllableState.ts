import * as React from "react";

/**
 * Props for {@link useControllableState}.
 *
 * @template T
 */
export interface UseControllableStateProps<T> {
  /**
   * Controlled value.
   *
   * When provided, the hook operates in **controlled mode** and
   * this value is treated as the single source of truth.
   */
  value?: T;
  /** Explicit mode for controls where undefined is a valid controlled empty value. */
  controlled?: boolean;

  /**
   * Initial value for uncontrolled mode.
   *
   * Used only on the first render when `value` is `undefined`.
   * Subsequent updates to `defaultValue` are ignored, matching
   * native uncontrolled input behavior.
   */
  defaultValue?: T;

  /**
   * Callback fired whenever the value changes.
   *
   * This is called in **both controlled and uncontrolled modes**.
   * In controlled mode, it is the caller’s responsibility to update
   * the `value` prop in response.
   */
  onChange?: (value: T) => void;
}

/**
 * A React hook that supports both **controlled** and **uncontrolled** state.
 *
 * This hook is intended for **behavioral UI components** that expose a meaningful
 * value and can reasonably be managed either internally or by a parent component.
 *
 * It mirrors the controlled/uncontrolled pattern used by native inputs and
 * mature component libraries, while avoiding duplicated boilerplate logic.
 *
 * ---
 *
 * ## When to use this hook
 *
 * Use `useControllableState` when:
 * - The component exposes a real value (`value` / `defaultValue`)
 * - The value matters outside the component (forms, filtering, selection, open state)
 * - Consumers may want to control or reset the state explicitly
 *
 * **Examples:**
 * - SearchInput value
 * - OTP / PIN input value
 * - Select / Tabs active value
 * - Dialog / Sheet open state
 *
 * ---
 *
 * ## When NOT to use this hook
 *
 * Do **not** use this hook for:
 * - Purely internal UI affordances (hover, focus, password visibility)
 * - Low-level primitives that should forward native props (e.g. Input, Textarea)
 * - State that has no meaning outside the component itself
 *
 * **Examples:**
 * - Password visibility toggle
 * - Button pressed/hovered state
 * - Input focus management
 *
 * ---
 *
 * ## Behavior
 *
 * - If `value` is provided, the hook is **controlled**
 * - If `value` is undefined, the hook is **uncontrolled** and uses internal state
 * - `onChange` is always called when the value updates
 *
 * The returned setter function is stable and supports functional updates.
 *
 * ---
 *
 * @example
 * ```tsx
 * const [value, setValue] = useControllableState({
 *   value: props.value,
 *   defaultValue: "",
 *   onChange: props.onChange,
 * });
 * ```
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
  controlled,
}: UseControllableStateProps<T>) {
  /**
   * Determines whether the component is controlled.
   *
   * A value of `undefined` explicitly signals uncontrolled mode.
   */
  const isControlled = controlled ?? value !== undefined;

  /**
   * Internal state for uncontrolled mode.
   */
  const [internal, setInternal] = React.useState<T | undefined>(defaultValue);

  /**
   * The resolved current state.
   *
   * - Controlled: `value`
   * - Uncontrolled: internal state
   */
  const state = (isControlled ? value : internal) as T | undefined;

  /**
   * Store the latest `onChange` in a ref to avoid re-subscribing
   * callbacks when the setter is memoized.
   */
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  /**
   * store latest state in a ref to avoid setState dependency on state
   */
  const stateRef = React.useRef(state);
  stateRef.current = state;

  /**
   * Updates the state.
   *
   * - In uncontrolled mode, updates internal state
   * - In controlled mode, only notifies via `onChange`
   *
   * Supports both direct values and functional updates.
   */
  const setState = React.useCallback(
    (next: T | ((prev: T | undefined) => T)) => {
      const nextValue =
        typeof next === "function"
          ? (next as (prev: T | undefined) => T)(stateRef.current)
          : next;

      if (!isControlled) {
        stateRef.current = nextValue;
        setInternal(nextValue);
      }

      onChangeRef.current?.(nextValue);
    },
    [isControlled],
  );

  /**
   * @returns
   * - `state`: the current value
   * - `setState`: function to update the value
   * - `isControlled`: whether the hook is operating in controlled mode
   */
  return [state, setState, isControlled] as const;
}
