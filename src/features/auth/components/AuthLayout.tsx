import type { ReactNode } from "react";
import { BrandWordmark } from "@/shared/components/BrandWordmark";
import { CopyrightFooter } from "@/shared/components/CopyrightFooter";
import { Card } from "@/shared/components/ui/Card";
import { AuthBackdrop } from "./AuthBackdrop";

/**
 * The frame of every signed-out screen: logo, card and copyright over the backdrop. The card is centred in the space
 * above the copyright, which stays in the flow, so a tall card pushes it down instead of running under it. Short windows,
 * such as a phone held sideways, get a smaller logo and tighter spacing.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center gap-4 px-4 py-4 [@media(max-height:760px)]:gap-3 [@media(max-height:760px)]:py-3">
      <AuthBackdrop />
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center gap-5 [@media(max-height:760px)]:gap-3">
        <BrandWordmark className="h-12 [@media(max-height:760px)]:h-9" onDarkBackground />
        <Card className="auth-card w-full max-w-md gap-0 px-5 py-6 sm:px-6 [@media(max-height:760px)]:py-4">
          {children}
        </Card>
      </div>
      <CopyrightFooter className="relative z-10 text-white/70" />
    </main>
  );
}
