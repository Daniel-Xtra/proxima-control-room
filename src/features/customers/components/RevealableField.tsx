import { RevealableValue } from "@/shared/components/RevealableValue";
import { unmaskCustomer, type UnmaskField } from "../api/customersApi";

interface Props {
  customerId: string;
  field: UnmaskField;
  label: string;
  /** What to show until the real value is revealed. */
  masked: string;
  /** Whether the viewer holds customer:view_sensitive. */
  canReveal: boolean;
}

/** One of the customer's masked values, with its reveal button. */
export function RevealableField({ customerId, field, ...props }: Props) {
  return (
    <RevealableValue
      {...props}
      onReveal={async (reason) => (await unmaskCustomer(customerId, [field], reason))[field]}
    />
  );
}
