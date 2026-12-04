import {
  ChartBar,
  ChartLine,
  ClipboardText,
  Gauge,
  Hash,
  Heartbeat,
  Image,
  IdentificationBadge,
  ListChecks,
  Vault,
  Wallet,
  Lock,
  Megaphone,
  Notepad,
  Plugs,
  Bank,
  Fingerprint,
  Queue,
  UsersThree,
  PiggyBank,
  ShieldCheck,
  Siren,
  Storefront,
  Swap,
  SlidersHorizontal,
  UserGear,
  Users,
  WebhooksLogo,
  type Icon,
} from "@phosphor-icons/react";
import type { MessageKey } from "@/shared/i18n/t";

export interface NavLinkItem {
  id: string;
  to: string;
  icon: Icon;
  label: MessageKey;
}

export interface NavGroup {
  id: string;
  label: MessageKey | null;
  items: NavLinkItem[];
}

/** Paths and icons live here; who may see each entry lives in the auth feature (NAV_ACCESS). */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "main",
    label: null,
    items: [
      { id: "overview", to: "/", icon: Gauge, label: "nav.overview" },
      { id: "reports", to: "/reports", icon: ChartLine, label: "nav.reports" },
    ],
  },
  {
    id: "customers",
    label: "nav.group.customers",
    items: [
      { id: "customers", to: "/customers", icon: Users, label: "nav.customers" },
      { id: "transactions", to: "/transactions", icon: Swap, label: "nav.transactions" },
      { id: "requests", to: "/requests", icon: ClipboardText, label: "nav.requests" },
      { id: "merchants", to: "/merchants", icon: Storefront, label: "nav.merchants" },
      { id: "wallets", to: "/wallets", icon: Wallet, label: "nav.wallets" },
      { id: "savings", to: "/savings", icon: PiggyBank, label: "nav.savings" },
    ],
  },
  {
    id: "payments",
    label: "nav.group.payments",
    items: [
      {
        id: "bulk-transfers",
        to: "/bulk-transfers",
        icon: ListChecks,
        label: "nav.bulkTransfers",
      },
      {
        id: "platform-wallets",
        to: "/platform-wallets",
        icon: Vault,
        label: "nav.platformWallets",
      },
      {
        id: "provider-balances",
        to: "/provider-balances",
        icon: Bank,
        label: "nav.providerBalances",
      },
    ],
  },
  {
    id: "content",
    label: "nav.group.content",
    items: [
      { id: "banners", to: "/content/banners", icon: Image, label: "nav.banners" },
      { id: "broadcasts", to: "/content/broadcasts", icon: Megaphone, label: "nav.broadcasts" },
      {
        id: "broadcast-templates",
        to: "/content/broadcast-templates",
        icon: Notepad,
        label: "nav.templates",
      },
      {
        id: "audience-segments",
        to: "/content/audience-segments",
        icon: UsersThree,
        label: "nav.segments",
      },
    ],
  },
  {
    id: "risk",
    label: "nav.group.risk",
    items: [
      { id: "monitoring", to: "/risk/monitoring", icon: Siren, label: "nav.monitoring" },
      { id: "lock-policy", to: "/risk/lock-policy", icon: Lock, label: "nav.lockPolicy" },
      { id: "webhooks", to: "/risk/webhook-whitelist", icon: WebhooksLogo, label: "nav.webhooks" },
      { id: "audit", to: "/risk/audit-log", icon: ShieldCheck, label: "nav.audit" },
    ],
  },
  {
    id: "system",
    label: "nav.group.system",
    items: [
      { id: "service-status", to: "/system/status", icon: Heartbeat, label: "nav.serviceStatus" },
      { id: "jobs", to: "/system/jobs", icon: Queue, label: "nav.jobs" },
      {
        id: "wallet-numbers",
        to: "/system/missing-account-numbers",
        icon: Hash,
        label: "nav.walletNumbers",
      },
    ],
  },
  {
    id: "settings",
    label: "nav.group.settings",
    items: [
      { id: "staff", to: "/settings/staff", icon: IdentificationBadge, label: "nav.staff" },
      { id: "roles", to: "/settings/roles", icon: UserGear, label: "nav.roles" },
      {
        id: "approval-rules",
        to: "/settings/approval-rules",
        icon: ChartBar,
        label: "nav.approvalRules",
      },
      { id: "providers", to: "/settings/providers", icon: Plugs, label: "nav.providers" },
      {
        id: "auth-settings",
        to: "/settings/admin-sign-in",
        icon: Fingerprint,
        label: "nav.authSettings",
      },
      {
        id: "platform-config",
        to: "/settings/platform-config",
        icon: SlidersHorizontal,
        label: "nav.platformConfig",
      },
      {
        id: "savings-settings",
        to: "/settings/savings",
        icon: PiggyBank,
        label: "nav.savingsSettings",
      },
    ],
  },
];
