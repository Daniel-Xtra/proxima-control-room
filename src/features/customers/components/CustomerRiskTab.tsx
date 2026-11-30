import { Can } from "@/features/auth";
import { CustomerRiskRecords } from "@/features/risk";
import type { Customer } from "../model/types";
import { RestrictionCard } from "./RestrictionCard";
import { RiskFlagCard } from "./RiskFlagCard";

export function CustomerRiskTab({ customer }: { customer: Customer }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid items-start gap-4 md:grid-cols-2">
        <RestrictionCard customer={customer} />
        <RiskFlagCard customer={customer} />
      </div>
      <Can permission="compliance:view_alerts">
        <CustomerRiskRecords customerId={customer.id} />
      </Can>
    </div>
  );
}
