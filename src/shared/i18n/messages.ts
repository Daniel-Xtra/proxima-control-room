import { access } from "./messages/access";
import { auth } from "./messages/auth";
import { authSettings } from "./messages/authSettings";
import { broadcasts } from "./messages/broadcasts";
import { bulk } from "./messages/bulk";
import { common } from "./messages/common";
import { config } from "./messages/config";
import { customers } from "./messages/customers";
import { health } from "./messages/health";
import { operations } from "./messages/operations";
import { providerBalances } from "./messages/providerBalances";
import { segments } from "./messages/segments";
import { requests } from "./messages/requests";
import { savings } from "./messages/savings";
import { templates } from "./messages/templates";
import { transactions } from "./messages/transactions";

/** Every user-facing string. Sections live in ./messages/ and are merged here. */
export const messages = {
  ...common,
  ...access,
  ...auth,
  ...authSettings,
  ...customers,
  ...transactions,
  ...requests,
  ...savings,
  ...bulk,
  ...broadcasts,
  ...templates,
  ...segments,
  ...config,
  ...operations,
  ...health,
  ...providerBalances,
} as const;

export type MessageKey = keyof typeof messages;
