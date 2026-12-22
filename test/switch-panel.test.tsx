import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Input, SwitchPanel } from "../src";

afterEach(cleanup);

const items = [
  { value: "draft", id: "draft-view", content: <Input aria-label="Title" /> },
  { value: "review", id: "review-view", content: <Button>Approve</Button> },
];

test("switches the accessible view immediately and preserves the other view's input", async () => {
  const { rerender } = render(<SwitchPanel items={items} value="draft" />);
  const field = screen.getByRole("textbox");
  await userEvent.type(field, "Field notes");
  expect(screen.queryByRole("button")).toBeNull();
  rerender(<SwitchPanel items={items} value="review" />);
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(field.closest("[inert]")?.id).toBe("draft-view");
  expect(screen.getByRole("button").closest("[inert]")).toBeNull();
  rerender(<SwitchPanel items={items} value="draft" />);
  expect(screen.getByRole("textbox")).toBe(field);
  expect(screen.getByDisplayValue("Field notes")).toBe(field);
});

test("the selector and the panel stay in sync when keyboard users change the selection", async () => {
  const { preview } = await import("../site/src/examples/switch-panel");
  render(<>{preview()}</>);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Build" }));
  await user.keyboard("{ArrowRight}{Enter}");
  expect(screen.getByRole("button", { name: "Run" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Start the compiled app.").closest("[inert]")).toBeNull();
  expect(screen.getByText("Compile the app and check its dependencies.").closest("[inert]")).toBeTruthy();
});
