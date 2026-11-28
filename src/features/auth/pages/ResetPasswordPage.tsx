import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { PasswordInput } from "@/shared/components/ui/PasswordInput";
import { Label } from "@/shared/components/ui/Label";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { errorMessage } from "@/shared/lib/errorMessage";
import { completePasswordReset, previewPasswordReset } from "../api/authApi";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordRules } from "../components/PasswordRules";
import { passwordProblem } from "../model/password";

/** Where the emailed link lands after another admin approved a password reset: the person sets a new password. */
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const invitation = useApiQuery(
    ["auth", "password-reset", token],
    () => previewPasswordReset(token),
    {
      enabled: token !== "",
      retry: false,
      staleTime: Infinity,
    },
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const reset = useMutation({
    mutationFn: () => completePasswordReset(token, password),
    onSuccess: () => setDone(true),
  });
  const pending = reset.isPending;
  const error = reset.isError ? errorMessage(reset.error) : undefined;

  const problem = passwordProblem(password);
  const mismatch = confirm !== "" && confirm !== password;
  const invalid = token === "" || invitation.isError;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    reset.mutate();
  }

  return (
    <AuthLayout>
      <h1 className="mb-1 text-2xl font-semibold text-ink">{t("auth.reset.title")}</h1>

      {done ? (
        <div className="mt-3 flex flex-col gap-4">
          <p className="text-sm text-muted-text">{t("auth.reset.done")}</p>
          <Button asChild size="lg">
            <Link to="/">{t("auth.signIn.submit")}</Link>
          </Button>
        </div>
      ) : invalid ? (
        <div className="mt-3 flex flex-col gap-4">
          <p role="alert" className="rounded-md bg-danger-bg p-3 text-sm text-danger-text">
            {t("auth.reset.invalid")}
          </p>
          <Button asChild variant="outline" size="lg">
            <Link to="/">{t("auth.backToSignIn")}</Link>
          </Button>
        </div>
      ) : invitation.data ? (
        <form className="mt-3 flex flex-col gap-4" onSubmit={onSubmit}>
          <p className="text-sm text-muted-text">
            {t("auth.reset.welcome", { name: invitation.data.firstName })}
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reset-email">{t("auth.email")}</Label>
            <Input id="reset-email" value={invitation.data.email} readOnly disabled />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reset-password">{t("auth.password")}</Label>
            <PasswordInput
              id="reset-password"
              placeholder={t("auth.password.newPlaceholder")}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordRules password={password} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reset-confirm">{t("auth.invite.confirm")}</Label>
            <PasswordInput
              id="reset-confirm"
              placeholder={t("auth.password.confirmPlaceholder")}
              autoComplete="new-password"
              value={confirm}
              aria-invalid={mismatch ? true : undefined}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {mismatch ? (
              <p className="text-sm text-danger-text">{t("auth.invite.mismatch")}</p>
            ) : null}
          </div>
          {error ? (
            <p role="alert" className="text-sm text-danger-text">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            size="lg"
            disabled={pending || problem !== null || password !== confirm}
          >
            {pending ? t("common.working") : t("auth.reset.submit")}
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-sm text-muted-text">{t("common.working")}</p>
      )}
    </AuthLayout>
  );
}
