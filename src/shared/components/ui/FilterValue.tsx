import { SelectValue } from "./Select";

/**
 * The text inside a filter dropdown. While the filter is not narrowing anything it shows the
 * filter's name as a muted placeholder; the "all" choice stays in the list.
 */
export function FilterValue({ idle, placeholder }: { idle: boolean; placeholder?: string }) {
  return (
    <SelectValue>
      {idle && placeholder ? (
        <span className="text-muted-foreground">{placeholder}</span>
      ) : undefined}
    </SelectValue>
  );
}
