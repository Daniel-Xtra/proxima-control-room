import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { getAuthSettings } from "./authSettingsApi";

export const authSettingsKeys = { current: ["auth-settings"] as const };

export const useAuthSettings = () => useApiQuery(authSettingsKeys.current, getAuthSettings);
