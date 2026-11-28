import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "@/shared/api/client";
import { TotpInput } from "@/shared/components/TotpInput";
import { Button } from "@/shared/components/ui/Button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/Dialog";
import { t } from "@/shared/i18n/t";
import { revealProviderBalances, type RevealedBalances } from "../api/providerBalancesApi";

interface RevealBalancesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRevealed: (result: RevealedBalances) => void;
}

/** Asks for an authenticator code. Viewing changes nothing, so this is not an ActionDialog. */
export function RevealBalancesDialog({
  open,
  onOpenChange,
  onRevealed,
}: RevealBalancesDialogProps) {
  const [code, setCode] = useState("");
  const reveal = useMutation({
    mutationFn: revealProviderBalances,
    // The figures must not linger in the query client once they have been handed over.
    gcTime: 0,
  });

  const close = () => {
    setCode("");
    reveal.reset();
    onOpenChange(false);
  };

  const submit = () => {
    if (code.length !== 6 || reveal.isPending) return;
    reveal.mutate(code, {
      onSuccess: (result) => {
        onRevealed(result);
        close();
      },
      // A code works once, so a refused one is cleared ready for the next.
      onError: () => setCode(""),
    });
  };

  const error = reveal.isError
    ? reveal.error instanceof ApiError
      ? reveal.error.message
      : t("state.error.title")
    : undefined;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !reveal.isPending && close()}>
      <DialogContent className="sm:max-w-md">
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("providerBalances.unlock.title")}</DialogTitle>
            <DialogDescription>{t("providerBalances.unlock.description")}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <TotpInput value={code} onChange={setCode} error={error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={reveal.isPending} onClick={close}>
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={code.length !== 6 || reveal.isPending}
              aria-busy={reveal.isPending}
            >
              {reveal.isPending ? t("common.working") : t("providerBalances.view")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
