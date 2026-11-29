import type { KeyboardEvent, MouseEvent } from 'react';
import { useState } from 'react';
import { Stars } from './Stars';

interface StarRatingInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  id?: string;
  'aria-labelledby'?: string;
}

const STEP = 0.5;

function clamp(value: number): number {
  return Math.min(5, Math.max(STEP, value));
}

/**
 * Half-star rating as an ARIA slider: click a star's left or right half, or use the arrow keys.
 * Backspace/Delete clears the rating.
 */
export function StarRatingInput({ value, onChange, id, ...aria }: StarRatingInputProps) {
  const [hover, setHover] = useState<number | null>(null);

  const valueAt = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - rect.left) / rect.width;
    return clamp(Math.ceil(fraction * 10) / 2);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = value ?? 0;
    const keys: Record<string, () => number | null> = {
      ArrowRight: () => clamp(current + STEP),
      ArrowUp: () => clamp(current + STEP),
      ArrowLeft: () => (current <= STEP ? null : clamp(current - STEP)),
      ArrowDown: () => (current <= STEP ? null : clamp(current - STEP)),
      Home: () => STEP,
      End: () => 5,
      Backspace: () => null,
      Delete: () => null,
    };
    const next = keys[event.key];
    if (next) {
      event.preventDefault();
      onChange(next());
    }
  };

  return (
    <div className="d-inline-flex align-items-center gap-3">
      <div
        id={id}
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value ?? 0}
        aria-valuetext={value == null ? 'Inget betyg' : `${value} av 5 stjärnor`}
        aria-labelledby={aria['aria-labelledby']}
        className="star-input px-1"
        onClick={(event) => onChange(valueAt(event))}
        onMouseMove={(event) => setHover(valueAt(event))}
        onMouseLeave={() => setHover(null)}
        onKeyDown={onKeyDown}
      >
        <Stars value={hover ?? value} />
      </div>
      <span className="text-body-secondary">{value == null ? 'Inget betyg' : `${value} av 5`}</span>
      {value != null && (
        <button type="button" className="btn btn-link btn-sm p-0" onClick={() => onChange(null)}>
          Rensa
        </button>
      )}
    </div>
  );
}
