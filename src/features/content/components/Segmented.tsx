import { cn } from "@/shared/lib/cn";

/** A few choices side by side, one pressed at a time. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; text: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="m-0 inline-flex max-w-full gap-1 rounded-lg border-0 bg-surface-muted p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
            option.value === value
              ? "bg-card text-ink shadow-sm"
              : "text-muted-text hover:text-ink",
          )}
        >
          {option.text}
        </button>
      ))}
    </fieldset>
  );
}
