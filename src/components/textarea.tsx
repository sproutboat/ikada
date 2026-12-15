import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn, fieldSurface, focusRing } from "../lib/cn";

export interface TextareaProps extends Omit<ComponentProps<"textarea">, "className"> {
  className?: string;
  /** Marks the field invalid: danger ring and aria-invalid. Prefer the Field error. */
  invalid?: boolean;
  /** Monospace face for code, SQL and JSON. */
  mono?: boolean;
  /** "embedded" drops the field surface for a textarea inside a well, such as a SQL console. */
  appearance?: "default" | "embedded";
}

/**
 * A multi-line text field in the Input's surface, wired into Field like Input is. Grows only
 * when the reader drags it.
 */
export function Textarea({ invalid, mono, appearance = "default", className, ref, ...props }: TextareaProps) {
  // SAFETY: BaseInput renders our `<textarea />` through `render`, so the forwarded ref is a textarea element ref and
  // the remaining textarea-only props spread onto that element (its input-typed props do not declare them).
  return (
    <BaseInput
      data-slot="textarea"
      render={<textarea />}
      ref={ref as never}
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-20 w-full min-w-0 resize-y px-3 py-2 text-sb-base",
        fieldSurface,
        "placeholder:text-fg-muted pointer-coarse:text-sb-control",
        "read-only:bg-hover",
        focusRing,
        mono && "font-mono text-sb-sm leading-relaxed",
        appearance === "embedded" &&
          "rounded-none bg-well shadow-none hover:shadow-none focus-visible:bg-well focus-visible:-outline-offset-2",
        className,
      )}
      {...(props as object)}
    />
  );
}
