import { useState } from "react";
import { SegmentedControl } from "../../../src/components/segmented-control";
import { SwitchPanel } from "../../../src/components/switch-panel";
import type { Example, Preview } from "./types";

const views = [
  { value: "build", label: "Build", detail: "Compile the app and check its dependencies." },
  { value: "run", label: "Run", detail: "Start the compiled app." },
];

function Steps({ preset = "stagger" }: { preset?: "fade" | "subtle" | "stagger" }) {
  const [value, setValue] = useState("build");
  return (
    <div className="w-full max-w-72">
      <SegmentedControl aria-label="Step" options={views} value={value} onValueChange={setValue} />
      <SwitchPanel
        className="mt-3 text-sb-base"
        value={value}
        preset={preset}
        items={views.map(({ value, label, detail }) => ({
          value,
          content: (
            <>
              <strong className="block">{label}</strong>
              <p>{detail}</p>
            </>
          ),
        }))}
      />
    </div>
  );
}

const presets = [
  { preset: "stagger", title: "Stagger", description: "Reveal the heading and description in order." },
  { preset: "fade", title: "Fade", description: "Change a status in place using opacity alone." },
  { preset: "subtle", title: "Subtle", description: "Move the entire view up 4px as it appears. This is the default." },
] as const;

export const examples: Example[] = presets.map(({ preset, title, description }) => ({
  title,
  description,
  render: () => <Steps preset={preset} />,
  code: `import { useState } from "react";
import { SegmentedControl } from "@/components/ikada/segmented-control";

const views = [
  { value: "build", label: "Build", detail: "Compile the app and check its dependencies." },
  { value: "run", label: "Run", detail: "Start the compiled app." },
];

function Steps() {
  const [value, setValue] = useState("build");
  return (
    <div className="w-full max-w-72">
      <SegmentedControl aria-label="Step" options={views} value={value} onValueChange={setValue} />
      <SwitchPanel
        className="mt-3 text-sb-base"
        value={value}
        preset="${preset}"
        items={views.map(({ value, label, detail }) => ({
          value,
          content: <><strong className="block">{label}</strong><p>{detail}</p></>,
        }))}
      />
    </div>
  );
}`,
}));

export const preview: Preview = () => <Steps />;
