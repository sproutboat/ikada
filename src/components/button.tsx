"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { Children, isValidElement } from "react";
import type { ComponentProps, ReactNode } from "react";
import { coarseTarget, focusRing, pressMotion, tv } from "../lib/cn";
import type { VariantProps } from "../lib/cn";
import { Crossfade } from "../lib/crossfade";
import { SpinnerIcon } from "../lib/icons";

export const buttonStyles = tv({
  base: [
    "relative inline-flex min-w-0 max-w-full shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-semibold",
    pressMotion,
    // Optical alignment: the icon side gets 2px less padding than the text side.
    "has-[>svg:first-child:not(:only-child)]:ps-3 has-[>svg:last-child:not(:only-child)]:pe-3",
    "has-[[data-layer=live]>svg:first-child:not(:only-child)]:ps-3 has-[[data-layer=live]>svg:last-child:not(:only-child)]:pe-3",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:active:translate-y-0 data-disabled:active:scale-100",
    "data-loading:cursor-progress",
    focusRing,
    coarseTarget,
  ],
  variants: {
    variant: {
      // Hover is colour plus a lift in the cast shadow; a press presses the shadow in.
      primary:
        "bg-brand text-on-brand shadow-primary hover:bg-brand-hover hover:shadow-primary-hover active:bg-brand-hover active:shadow-primary-pressed data-disabled:shadow-primary",
      secondary:
        "bg-hover text-fg shadow-button hover:bg-[color-mix(in_oklch,var(--sb-hover),var(--sb-fg)_9%)] hover:shadow-button-hover active:shadow-button-pressed data-disabled:shadow-button",
      ghost: "bg-transparent text-fg-muted hover:bg-hover hover:text-fg",
      subtle: "bg-transparent font-normal text-fg-muted hover:bg-hover hover:text-fg",
      row: "justify-start rounded-md bg-transparent font-normal text-fg hover:bg-hover hover:text-fg aria-[current=true]:bg-hover",
      text: "block h-auto min-h-0 max-w-full truncate bg-transparent p-0 font-mono font-normal text-fg shadow-none hover:bg-transparent aria-[current=true]:font-semibold",
      "danger-ghost": "bg-transparent text-danger-fg hover:bg-danger-soft hover:text-danger-fg",
      chip: "rounded-full bg-transparent font-normal text-fg-muted shadow-[inset_0_0_0_1px_var(--sb-hairline-strong)] hover:bg-hover hover:text-fg aria-pressed:bg-neutral-soft aria-pressed:font-semibold aria-pressed:text-fg aria-pressed:shadow-none",
      link: "h-auto min-h-0 bg-transparent p-0 font-semibold text-fg underline underline-offset-2 shadow-none hover:text-brand-fg",
      dashed:
        "flex min-h-24 w-full flex-col items-center justify-center gap-1 border border-dashed border-hairline-strong bg-transparent p-4 text-center text-sb-sm font-normal whitespace-normal text-fg-muted shadow-none hover:bg-hover hover:text-fg",
      danger: [
        "bg-danger text-on-danger hover:bg-danger-hover",
        "shadow-[inset_0_1px_0_oklch(1_0_0/0.2),0_1px_2px_oklch(0.3_0.1_25/0.3),0_6px_14px_-6px_oklch(0.35_0.12_25/0.4)]",
        "hover:shadow-[inset_0_1px_0_oklch(1_0_0/0.24),0_2px_4px_oklch(0.3_0.1_25/0.3),0_10px_20px_-6px_oklch(0.35_0.12_25/0.5)]",
        "active:bg-danger-hover active:shadow-[inset_0_2px_3px_oklch(0.2_0.08_25/0.35)]",
      ],
    },
    size: {
      none: "",
      sm: "h-(--sb-control-h-sm) px-2.5 text-sb-sm",
      md: "h-(--sb-control-h) px-3.5 text-sb-base",
      lg: "h-11 px-4.5 text-sb-base",
      row: "h-8 gap-2 px-2 text-sb-sm",
      chip: "h-8 gap-1.5 px-3 text-sb-sm",
      "chip-sm": "h-7 gap-1 px-2.5 font-mono text-sb-xs",
    },
    radius: {
      md: "rounded-md",
      xs: "rounded-xs",
      sm: "rounded-sm",
      xl: "rounded-xl",
    },
  },
  defaultVariants: { variant: "secondary", size: "md", radius: "md" },
});

/**
 * What the button says, as a string: the same text and the same icons give the same key. A different key is a
 * different label, and the button morphs to it.
 */
const isString = <T,>(value: T): value is Extract<T, string> =>
  Object.prototype.toString.call(value) === "[object String]";

function contentKey(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (!isValidElement<{ children?: ReactNode }>(child)) return String(child);
      // SAFETY: React element types may be components with an optional displayName, which the ElementType type does not expose.
      const type = isString(child.type)
        ? child.type
        : ((child.type as { displayName?: string }).displayName ?? child.type.name);
      return `<${type}>${contentKey(child.props.children)}`;
    })
    .join("");
}

export type ButtonVariants = VariantProps<typeof buttonStyles>;

export interface ButtonProps extends Omit<ComponentProps<typeof BaseButton>, "className">, ButtonVariants {
  className?: string;
  /** Shows a spinner, sets aria-busy, ignores clicks, keeps the width and focus. */
  loading?: boolean;
}

/**
 * The action control: primary (green, one per view), secondary, ghost and danger, in three sizes.
 * A press settles it 1px down and 3% smaller; the release bobs back once. `loading` keeps the width.
 * When the label, the icon or `loading` changes, the old content blurs out as the new sharpens in and the button
 * grows or shrinks to fit (a deploy button going Deploy, spinner, Deployed). A change mid-morph carries on from where it is.
 */
export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  onClick,
  ref,
  ...props
}: ButtonProps) {
  // A plain-text label truncates with an ellipsis instead of breaking the layout.
  const label = isString(children) ? <span className="min-w-0 truncate">{children}</span> : children;
  return (
    <BaseButton
      data-slot="button"
      ref={ref}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      data-loading={loading ? "" : undefined}
      onClick={loading ? undefined : onClick}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      <Crossfade
        kind="inline"
        layerKey={loading ? "\u0001loading" : contentKey(children)}
        value={{ loading, label }}
        settleMs={240}
        render={(v) =>
          v.loading ? (
            // The label stays in the box, unseen, so the width holds and the name is still read.
            <span className="relative inline-flex min-w-0 items-center justify-center gap-2">
              <span className="inline-flex min-w-0 items-center gap-2 opacity-0">{v.label}</span>
              <SpinnerIcon className="absolute" />
            </span>
          ) : (
            v.label
          )
        }
      />
    </BaseButton>
  );
}
