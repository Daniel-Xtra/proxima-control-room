import { Copy } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";

/** Groups the secret in fours so it is easy to type into an authenticator app. */
function groupKey(secret: string) {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

/** The key to enter by hand when the QR code cannot be scanned. Shown in groups, copied without the spaces. */
export function SetupKey({ secret }: { secret: string }) {
  const key = secret.replace(/\s+/g, "");

  async function copy() {
    try {
      await navigator.clipboard.writeText(key);
      toast.success(t("auth.enrol.keyCopied"));
    } catch {
      toast.error(t("auth.enrol.keyCopyFailed"));
    }
  }

  return (
    <div className="mt-2 flex flex-col gap-2">
      <p className="tabular m-0 rounded-md bg-surface-muted px-3 py-2 font-medium break-all text-ink select-all">
        {groupKey(key)}
      </p>
      <Button type="button" variant="outline" size="sm" className="self-center" onClick={copy}>
        <Copy aria-hidden="true" />
        {t("auth.enrol.copyKey")}
      </Button>
    </div>
  );
}
