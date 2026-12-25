import { useState } from "react";
import { Field } from "../../../src/components/field";
import { OTPField } from "../../../src/components/otp-field";
import type { Example, Playground, Preview } from "./types";

function Verifying() {
  const [state, setState] = useState("Type or paste a 6-digit code.");
  return (
    <Field label="Authenticator code" description={state} className="max-w-80">
      <OTPField
        onValueChange={() => setState("Type or paste a 6-digit code.")}
        onValueComplete={(code) => setState(`Checking ${code}…`)}
      />
    </Field>
  );
}

export const examples: Example[] = [
  {
    title: "Verify on the last digit",
    description: "onValueComplete fires when the sixth box fills. Paste a whole code, with or without a space.",
    render: () => <Verifying />,
    code: `<Field label="Authenticator code">
  <OTPField onValueComplete={(code) => verify(code)} />
</Field>`,
  },
  {
    title: "Error",
    description: "The Field's error reaches every box. Clear the value and focus the first box after a wrong code.",
    render: () => (
      <Field label="Authenticator code" error="That code is not right." className="max-w-80">
        <OTPField defaultValue="123456" />
      </Field>
    ),
    code: `<Field label="Authenticator code" error="That code is not right.">
  <OTPField value={code} onValueChange={setCode} />
</Field>`,
  },
  {
    title: "Read-only while checking",
    description: "readOnly keeps focus where it is; disabled would drop it.",
    render: () => (
      <Field label="Authenticator code" className="max-w-80">
        <OTPField defaultValue="482913" readOnly />
      </Field>
    ),
    code: `<Field label="Authenticator code">
  <OTPField value={code} readOnly />
</Field>`,
  },
  {
    title: "Letters and digits",
    render: () => (
      <Field label="Backup code" className="max-w-96">
        <OTPField length={8} groupSize={4} validationType="alphanumeric" />
      </Field>
    ),
    code: `<Field label="Backup code">
  <OTPField length={8} groupSize={4} validationType="alphanumeric" />
</Field>`,
  },
];

export const playground: Playground = {
  component: "OTPField",
  controls: [
    { prop: "length", kind: "number", min: 4, max: 8, default: 6 },
    { prop: "groupSize", kind: "number", min: 0, max: 4, default: 3 },
    { prop: "readOnly", kind: "boolean", default: false },
    { prop: "disabled", kind: "boolean", default: false },
  ],
  fixed: { "aria-label": "Code" },
  render: (v) => (
    <div className="w-full max-w-80">
      <Field label="Code">
        <OTPField
          key={String(v.length)}
          length={Number(v.length)}
          groupSize={Number(v.groupSize)}
          readOnly={Boolean(v.readOnly)}
          disabled={Boolean(v.disabled)}
        />
      </Field>
    </div>
  ),
};

export const preview: Preview = () => (
  <div className="w-60">
    <OTPField aria-label="Code" defaultValue="48" />
  </div>
);
