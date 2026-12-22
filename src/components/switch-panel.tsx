import type { ComponentPropsWithoutRef, ReactNode } from "react";

export interface SwitchPanelItem<T extends string = string> {
  /** Stable, unique value shared with the control. */
  value: T;
  /** Optional target for a control's aria-controls. */
  id?: string;
  content: ReactNode;
}

export interface SwitchPanelProps<T extends string = string> extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The selected item's value. */
  value: T;
  /** All choices stay mounted so local state and the tallest item's height survive a switch. */
  items: readonly SwitchPanelItem<T>[];
  /** Fade status changes, lift a whole view subtly (default), or stagger the top-level elements of a group. */
  preset?: "fade" | "subtle" | "stagger";
}

/** Shows one controlled view at a time while keeping the space for the tallest view. */
export function SwitchPanel<T extends string>({ value, items, preset = "subtle", ...props }: SwitchPanelProps<T>) {
  return (
    <div {...props} data-slot="switch-panel" data-preset={preset}>
      {items.map((item) => {
        const hidden = item.value !== value;
        return (
          <div key={item.value} id={item.id} data-slot="switch-panel-item" aria-hidden={hidden} inert={hidden}>
            <div data-stagger={preset === "stagger" ? "" : undefined}>{item.content}</div>
          </div>
        );
      })}
    </div>
  );
}
