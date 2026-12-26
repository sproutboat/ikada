"use client";

import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import type { ComponentProps } from "react";
import { cn, coarseTarget, fieldSurface, focusRing } from "../lib/cn";

export interface OTPFieldProps extends Omit<
  ComponentProps<typeof BaseOTPField.Root>,
  "className" | "children" | "length" | "onValueChange" | "onValueComplete"
> {
  className?: string;
  /** How many characters, one box each. Default 6. */
  length?: number;
  /** Leaves a wider gap after every this many boxes, so a 6-digit code reads as 3 and 3. 0 keeps them even. */
  groupSize?: number;
  /** Focuses the first box when it mounts. */
  autoFocus?: boolean;
  /** Called with the whole value on every change, typed, pasted, autofilled or cleared. */
  onValueChange?: (value: string) => void;
  /**
   * Called when the last box gets filled, and again when a full value is pasted over a full one.
   * Guard a request with a ref if repeats matter. `readOnly` while it runs keeps focus where it is.
   */
  onValueComplete?: (value: string) => void;
}

/**
 * A one-time code: one box per character, typed one at a time, pasted whole, or autofilled by the
 * browser or a password manager (the first box carries `autocomplete="one-time-code"`). Backspace
 * steps back, the arrow keys move, and a pasted "123 456" keeps its digits. Digits only by default;
 * set `validationType` for letters. Put it in a Field so the label and the error reach every box.
 * `onValueComplete` is the moment to verify the code.
 */
export function OTPField({
  length = 6,
  groupSize = 3,
  autoFocus,
  onValueChange,
  onValueComplete,
  className,
  ref,
  ...props
}: OTPFieldProps) {
  return (
    <BaseOTPField.Root
      data-slot="otp-field"
      ref={ref}
      length={length}
      onValueChange={onValueChange ? (value) => onValueChange(value) : undefined}
      onValueComplete={onValueComplete ? (value) => onValueComplete(value) : undefined}
      className={cn("flex w-full gap-2", className)}
      {...props}
    >
      {Array.from({ length }, (_, index) => (
        <BaseOTPField.Input
          key={index}
          data-slot="otp-field-input"
          autoFocus={autoFocus && index === 0}
          // The label points at the first box only until the client takes over, so the rest need a name of their own.
          aria-label={index > 0 ? `Character ${index + 1} of ${length}` : undefined}
          className={cn(
            "h-12 w-full min-w-0 max-w-10.5 flex-1 px-0 text-center font-mono text-sb-lg",
            fieldSurface,
            focusRing,
            coarseTarget,
            groupSize > 0 && (index + 1) % groupSize === 0 && index + 1 < length && "me-2.5",
          )}
        />
      ))}
    </BaseOTPField.Root>
  );
}
