"use client";

import { useId } from "react";
import { contentColors } from "@/lib/design/tokens";

const PRESETS = contentColors.map((color) => color.hex);

type Props = { name: string; label: string; value: string; onChange: (value: string) => void; error?: string };

export function ColorField({ name, label, value, onChange, error }: Props) {
  const id = useId();
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);

  return (
    <div className="cms-field">
      <label htmlFor={id}>{label}</label>
      <div className="cms-color-row">
        <input type="color" aria-label={`${label}: pemilih warna`} value={valid ? value : "#8A8A85"} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input id={id} name={name} type="text" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error || !valid} spellCheck={false} />
      </div>
      <div className="cms-swatches" role="group" aria-label={`${label}: warna siap pakai`}>
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="cms-swatch"
            style={{ backgroundColor: preset }}
            aria-label={preset}
            aria-pressed={value.toUpperCase() === preset}
            onClick={() => onChange(preset)}
          />
        ))}
      </div>
      {error && <p className="cms-error">{error}</p>}
    </div>
  );
}
