import { cn } from "@/shared/lib/cn";
import { initials } from "@/shared/lib/format";

/** The merchant's initials, sized and coloured by the caller. */
export function Avatar({ name, className }: { name: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
