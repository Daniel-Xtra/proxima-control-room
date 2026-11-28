import { useCallback, useEffect, useState } from "react";
import type { ProviderBalance, RevealedBalances } from "../api/providerBalancesApi";

interface Shown {
  balances: ProviderBalance[];
  until: number;
}

/**
 * Keeps unlocked figures in this screen's memory only, and drops them when their time is up. Leaving the page drops
 * them too. The end is a clock time, so a tab left in the background cannot stretch it.
 */
export function useRevealedBalances() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const show = useCallback(({ balances, visibleForSeconds }: RevealedBalances) => {
    const start = Date.now();
    setNow(start);
    setShown({ balances, until: start + visibleForSeconds * 1000 });
  }, []);
  const hide = useCallback(() => setShown(null), []);

  useEffect(() => {
    if (!shown) return;
    const tick = () => {
      const current = Date.now();
      if (current >= shown.until) setShown(null);
      else setNow(current);
    };
    const timer = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [shown]);

  const secondsLeft = shown ? Math.max(0, Math.ceil((shown.until - now) / 1000)) : 0;
  return { balances: shown?.balances ?? null, secondsLeft, show, hide };
}
