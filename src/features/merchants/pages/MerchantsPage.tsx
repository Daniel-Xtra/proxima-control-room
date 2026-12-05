import { Link, useNavigate } from "react-router-dom";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { FilterBar } from "@/shared/components/FilterBar";
import { PageHeader } from "@/shared/components/PageHeader";
import { SectionCard } from "@/shared/components/SectionCard";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { formatCount } from "@/shared/lib/format";
import { listMerchants } from "../api/merchantsApi";
import { Avatar } from "../components/Avatar";
import { Lines } from "../components/Lines";
import { AccountBadge } from "../model/badges";
import type { Merchant, MerchantFilters } from "../model/types";

const DEFAULTS = { q: "", type: "all", status: "all", page: "1", limit: "10" };

export function MerchantsPage() {
  const navigate = useNavigate();
  const [filters, , { setFilters }] = useUrlFilters(DEFAULTS);
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Number(filters.limit) || 10;
  const search = filters.q.trim();
  const query: MerchantFilters = {
    // The server needs three characters before it will search.
    search: search.length >= 3 ? search : undefined,
    type: filters.type === "all" ? undefined : (filters.type as MerchantFilters["type"]),
    status: filters.status === "all" ? undefined : (filters.status as MerchantFilters["status"]),
    page,
    limit,
  };
  const merchants = useApiQuery(["merchants", "list", query], () => listMerchants(query), {
    keepPreviousPage: true,
  });
  const dirty = filters.q !== "" || filters.type !== "all" || filters.status !== "all";
  const clear = () => setFilters({ q: "", type: "all", status: "all", page: "1" });

  return (
    <>
      <PageHeader
        title={t("merchants.title")}
        description={t("merchants.description")}
        crumbs={[{ label: t("nav.group.customers") }, { label: t("merchants.title") }]}
      />
      <div className="flex flex-col gap-4">
        <FilterBar
          search={{
            value: filters.q,
            onChange: (q) => setFilters({ q, page: "1" }),
            placeholder: t("merchants.search"),
            label: t("merchants.search"),
          }}
          onClear={clear}
          dirty={dirty}
        >
          <NativeSelect
            aria-label={t("merchants.col.type")}
            placeholder={t("merchants.col.type")}
            className="w-44"
            value={filters.type}
            onChange={(event) => setFilters({ type: event.target.value, page: "1" })}
          >
            <option value="all">{t("merchants.filter.all")}</option>
            <option value="merchant">{t("merchants.type.merchant")}</option>
            <option value="agent">{t("merchants.type.agent")}</option>
          </NativeSelect>
          <NativeSelect
            aria-label={t("merchants.col.status")}
            placeholder={t("merchants.col.status")}
            className="w-44"
            value={filters.status}
            onChange={(event) => setFilters({ status: event.target.value, page: "1" })}
          >
            <option value="all">{t("merchants.filter.all")}</option>
            <option value="enabled">{t("merchants.state.enabled")}</option>
            <option value="disabled">{t("merchants.state.disabled")}</option>
          </NativeSelect>
        </FilterBar>

        <SectionCard flush>
          <AsyncBody
            query={merchants}
            isEmpty={(data) => data.total === 0}
            emptyTitle={t("merchants.empty")}
            filtered={dirty}
            onClearFilters={clear}
          >
            {(data) => (
              <DataTable<Merchant>
                storageKey="merchants"
                caption={t("merchants.title")}
                rows={data.items}
                getRowId={(merchant) => merchant.id}
                onRowOpen={(merchant) => navigate(`/merchants/${merchant.id}`)}
                page={page}
                limit={limit}
                total={data.total}
                onPageChange={(next) => setFilters({ page: String(next) })}
                onLimitChange={(next) => setFilters({ limit: String(next), page: "1" })}
                columns={[
                  {
                    key: "merchant",
                    header: t("merchants.col.merchant"),
                    alwaysVisible: true,
                    primary: true,
                    cell: (m) => (
                      <Link
                        to={`/merchants/${m.id}`}
                        className="group flex min-w-0 items-center gap-3"
                      >
                        <Avatar
                          name={m.name}
                          className="size-8 bg-success-bg text-xs text-success-text"
                        />
                        <span className="truncate font-medium text-ink group-hover:underline">
                          {m.name}
                        </span>
                      </Link>
                    ),
                  },
                  {
                    key: "type",
                    header: t("merchants.col.type"),
                    cell: (m) => t(`merchants.type.${m.type}`),
                  },
                  {
                    key: "contact",
                    header: t("merchants.col.contact"),
                    cell: (m) => <Lines main={m.phone} sub={m.email} />,
                  },
                  {
                    key: "businesses",
                    header: t("merchants.col.businesses"),
                    align: "right",
                    cell: (m) => formatCount(m.businessCount),
                  },
                  {
                    key: "terminals",
                    header: t("merchants.col.terminals"),
                    align: "right",
                    cell: (m) => formatCount(m.terminalCount),
                  },
                  {
                    key: "status",
                    header: t("merchants.col.status"),
                    cell: (m) => <AccountBadge status={m.enabled ? "enabled" : "disabled"} />,
                  },
                  {
                    key: "joined",
                    header: t("merchants.col.joined"),
                    cell: (m) => <DateText iso={m.joinedAt} dateOnly />,
                  },
                ]}
              />
            )}
          </AsyncBody>
        </SectionCard>
      </div>
    </>
  );
}
