import { useCan } from "@/features/auth";
import { RevealableValue } from "@/shared/components/RevealableValue";
import { NO_VALUE } from "@/shared/lib/format";
import { unmask, type RevealTarget, type UnmaskField } from "../api/merchantsApi";

/** A masked merchant, business or terminal value. Staff who may see personal details can reveal it. */
export function MaskedValue({
  target,
  field,
  label,
  masked,
}: {
  target: RevealTarget;
  field: UnmaskField;
  label: string;
  masked: string | null;
}) {
  const can = useCan();
  if (!masked) return <>{NO_VALUE}</>;
  return (
    <RevealableValue
      label={label}
      masked={masked}
      canReveal={can("customer:view_sensitive")}
      onReveal={(reason) => unmask(target, field, reason)}
    />
  );
}
