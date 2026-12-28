"use client";

// Labelled controls shared by the newer public tools. The value comes straight from the tool's state, so a shared
// link and a unit switch always show the number being calculated.
import { BumpField } from "@/components/app/ui";
import type { Unit } from "@/lib/types";

import { Choice } from "./NumBox";

export function ToolField({
  id,
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  start,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: number;
  min?: number;
  max?: number;
  start?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <BumpField
        id={id}
        label={label.toLowerCase()}
        className="mt-2"
        value={value}
        onChange={onChange}
        step={step}
        start={start ?? Math.max(min, 1)}
        min={min}
        max={max}
      />
    </div>
  );
}

export function ToolUnits({ unit, onChange }: { unit: Unit; onChange: (u: Unit) => void }) {
  return (
    <Choice
      label="Units"
      value={unit}
      options={[
        ["kg", "kg"],
        ["lb", "lb"],
      ]}
      onChange={(u) => {
        if (u !== unit) onChange(u);
      }}
    />
  );
}

export function ToolChoice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-2 font-semibold">{label}</p>
      <Choice label={label} value={value} options={options} onChange={onChange} />
    </div>
  );
}

export const TOOL_GRID = "grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0";
