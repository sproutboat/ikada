import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { Button, Field, OTPField } from "../src";

afterEach(cleanup);

// SAFETY: every textbox in these tests is one of the OTPField boxes, which are <input> elements.
const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const digits = () =>
  boxes()
    .map((b) => b.value)
    .join("");

describe("OTPField", () => {
  test("renders six boxes and the first one asks for a one-time code", () => {
    render(
      <Field label="Code">
        <OTPField />
      </Field>,
    );
    expect(boxes()).toHaveLength(6);
    expect(boxes()[0]?.getAttribute("autocomplete")).toBe("one-time-code");
    expect(boxes()[1]?.getAttribute("autocomplete")).toBe("off");
  });

  test("typing fills the boxes in order and completes once, after the last digit", async () => {
    const user = userEvent.setup();
    const done: string[] = [];
    render(
      <Field label="Code">
        <OTPField onValueComplete={(v) => done.push(v)} />
      </Field>,
    );
    await user.click(boxes()[0]!);
    await user.keyboard("12345");
    expect(done).toEqual([]);
    await user.keyboard("6");
    expect(digits()).toBe("123456");
    expect(done).toEqual(["123456"]);
  });

  test("a pasted code keeps its digits, even with a space, and completes", async () => {
    const user = userEvent.setup();
    const done: string[] = [];
    render(
      <Field label="Code">
        <OTPField onValueComplete={(v) => done.push(v)} />
      </Field>,
    );
    await user.click(boxes()[0]!);
    await user.paste("123 456");
    expect(digits()).toBe("123456");
    expect(done).toEqual(["123456"]);
  });

  test("letters are refused by default", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Code">
        <OTPField />
      </Field>,
    );
    await user.click(boxes()[0]!);
    await user.keyboard("a1b2");
    expect(digits()).toBe("12");
  });

  test("controlled: clearing the value empties the boxes (a wrong code can be retried)", async () => {
    const user = userEvent.setup();
    function Retry() {
      const [value, setValue] = useState("");
      return (
        <>
          <Field label="Code" error={value.length === 6 ? "Wrong." : undefined}>
            <OTPField value={value} onValueChange={setValue} />
          </Field>
          <Button onClick={() => setValue("")}>clear</Button>
        </>
      );
    }
    render(<Retry />);
    await user.click(boxes()[0]!);
    await user.keyboard("123456");
    expect(digits()).toBe("123456");
    await user.click(screen.getByRole("button", { name: "clear" }));
    expect(digits()).toBe("");
    await user.click(boxes()[0]!);
    await user.keyboard("654321");
    expect(digits()).toBe("654321");
  });

  test("readOnly ignores typing and keeps the value", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Code">
        <OTPField defaultValue="123456" readOnly />
      </Field>,
    );
    await user.click(boxes()[5]!);
    await user.keyboard("{Backspace}9");
    expect(digits()).toBe("123456");
  });

  test("autoFocus focuses the first box", async () => {
    render(
      <Field label="Code">
        <OTPField autoFocus />
      </Field>,
    );
    await waitFor(() => expect(document.activeElement).toBe(boxes()[0]));
  });

  test("groupSize leaves a gap after the third box only", () => {
    render(
      <Field label="Code">
        <OTPField />
      </Field>,
    );
    const gapped = boxes().map((b) => b.className.includes("me-2.5"));
    expect(gapped).toEqual([false, false, true, false, false, false]);
  });

  test("every box after the first has its own name in server-rendered markup", () => {
    const html = renderToString(
      <Field label="Code">
        <OTPField />
      </Field>,
    );
    for (const n of [2, 3, 4, 5, 6]) expect(html).toContain(`aria-label="Character ${n} of 6"`);
  });

  test("has no serious axe violations, empty or with an error", async () => {
    const { container } = render(
      <>
        <Field label="Code">
          <OTPField />
        </Field>
        <Field label="Other code" error="That code is not right.">
          <OTPField defaultValue="123456" />
        </Field>
      </>,
    );
    const results = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    const blocking = results.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 200)).join(", ")}`);
    expect(blocking).toEqual([]);
  });
});
