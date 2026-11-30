import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { SectionCard } from "@/shared/components/SectionCard";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Label } from "@/shared/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/Select";
import { ApiError } from "@/shared/api/client";
import { t } from "@/shared/i18n/t";
import { formatKobo, humanize } from "@/shared/lib/format";
import { simulateFee } from "../api/configApi";
import { isMoney, nairaToKobo } from "../model/money";
import type { FeeRule } from "../model/types";

/** Asks the API what a customer would pay today. Nothing is changed. */
export function FeeSimulator({ fees }: { fees: FeeRule[] }) {
  const [feeId, setFeeId] = useState("");
  const [amount, setAmount] = useState("");
  const simulation = useMutation({
    mutationFn: async (input: { id: number; amountKobo: number }) => ({
      ...input,
      feeKobo: await simulateFee(input.id, input.amountKobo),
    }),
  });
  const amountKobo = isMoney(amount) ? nairaToKobo(amount) : 0;
  const ready = feeId !== "" && amountKobo > 0;
  const result = simulation.data;

  return (
    <SectionCard title={t("config.simulate.title")} description={t("config.simulate.description")}>
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) simulation.mutate({ id: Number(feeId), amountKobo });
        }}
      >
        <div className="flex flex-col gap-1.5 sm:w-80">
          <Label htmlFor="simulate-fee">{t("config.simulate.fee")}</Label>
          <Select
            value={feeId}
            onValueChange={(value) => {
              setFeeId(value);
              simulation.reset();
            }}
          >
            <SelectTrigger id="simulate-fee" className="w-full data-[size=default]:h-12">
              <SelectValue placeholder={t("config.simulate.choose")} />
            </SelectTrigger>
            <SelectContent>
              {fees.map((fee) => (
                <SelectItem key={fee.id} value={String(fee.id)}>
                  {fee.name} ({humanize(fee.scope || fee.code)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 sm:w-56">
          <Label htmlFor="simulate-amount">{t("config.simulate.amount")}</Label>
          <Input
            id="simulate-amount"
            inputMode="decimal"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              simulation.reset();
            }}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          className="h-12"
          disabled={!ready || simulation.isPending}
          aria-busy={simulation.isPending}
        >
          {simulation.isPending ? t("common.working") : t("config.simulate.submit")}
        </Button>
      </form>
      <output className="mt-3 block text-sm text-ink" aria-live="polite">
        {result
          ? result.feeKobo === 0
            ? t("config.simulate.none", { amount: formatKobo(result.amountKobo) })
            : t("config.simulate.result", {
                fee: formatKobo(result.feeKobo),
                amount: formatKobo(result.amountKobo),
              })
          : null}
      </output>
      {simulation.isError ? (
        <p role="alert" className="m-0 rounded-md bg-danger-bg p-3 text-sm text-danger-text">
          {simulation.error instanceof ApiError ? simulation.error.message : t("state.error.title")}
        </p>
      ) : null}
    </SectionCard>
  );
}
