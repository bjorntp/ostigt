interface ChipOption<T> {
  value: T;
  label: string;
  /** Shown as a tooltip, e.g. examples of a cheese type. */
  hint?: string;
}

interface ChipGroupProps<T> {
  label: string;
  options: ChipOption<T>[];
  /** Values that are currently selected. */
  selected: T[];
  onToggle: (value: T) => void;
  className?: string;
}

/** Pill-shaped toggle buttons, used for filters and for picking milk or cheese types in forms. */
export function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
  className = '',
}: ChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className={`d-flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            className={`chip ${active ? 'active' : ''}`}
            aria-pressed={active}
            // The label stays the accessible name; the hint is only a tooltip.
            aria-label={option.hint ? option.label : undefined}
            title={option.hint}
            onClick={() => onToggle(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
