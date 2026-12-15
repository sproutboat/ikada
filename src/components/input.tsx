import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn, coarseTarget, fieldSurface, focusRing } from "../lib/cn";

export const inputStyles = cn(
  "h-(--sb-control-h) w-full min-w-0 px-3 text-sb-base",
  fieldSurface,
  "placeholder:text-fg-muted pointer-coarse:text-sb-control",
  "read-only:bg-hover [&[type=number]]:tabular-nums",
  focusRing,
  coarseTarget,
);

export interface InputProps extends Omit<ComponentProps<typeof BaseInput>, "className"> {
  className?: string;
  /** Marks the field invalid: danger ring and aria-invalid. Prefer the Field error. */
  invalid?: boolean;
  /** Monospace face for ids, keys and hashes. */
  mono?: boolean;
  /** Reserves start padding for a search icon rendered beside the field. */
  leadingIcon?: boolean;
  /** Room at the end for one or two action buttons rendered beside the field. */
  endPadding?: "default" | "action" | "actions";
}

/** A single-line text field: a well with the control edge as an inset ring, and the focus wake. */
export function Input({ invalid, mono, leadingIcon = false, endPadding, className, ref, ...props }: InputProps) {
  return (
    <BaseInput
      data-slot="input"
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        inputStyles,
        mono && "font-mono text-sb-sm",
        leadingIcon && "ps-9",
        endPadding === "action" && "pe-10 pointer-coarse:pe-14",
        endPadding === "actions" && "pe-18 pointer-coarse:pe-24",
        className,
      )}
      {...props}
    />
  );
}
