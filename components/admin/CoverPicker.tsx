"use client";

import { Cover } from "@/components/covers/Cover";
import { COVERS, type CoverPattern } from "@/lib/journal/types";

type Props = { name: string; color: string; value: CoverPattern; onChange: (value: CoverPattern) => void };

/** Each option is a live cover in the chosen color; hover or focus wakes it, like on the site. */
export function CoverPicker({ name, color, value, onChange }: Props) {
  return (
    <fieldset className="cms-field" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="cms-legend">Pola sampul</legend>
      <div className="cms-covers">
        {COVERS.map((pattern) => (
          <label key={pattern} className="cms-cover-option" data-wake="">
            <input type="radio" name={name} value={pattern} checked={value === pattern} onChange={() => onChange(pattern)} />
            <Cover color={color} pattern={pattern} className="cms-cover-art" />
            <span className="cms-cover-label mono">{pattern}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
