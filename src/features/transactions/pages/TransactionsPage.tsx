import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { TransactionInsights } from "../components/TransactionInsights";
import { TransactionQueuePanel } from "../components/TransactionQueuePanel";
import { TransactionsView } from "../components/TransactionsView";

const DEFAULTS = {
  tab: "all",
  q: "",
  range: "30d",
  status: "all",
  purpose: "all",
  page: "1",
  limit: "10",
  sort: "",
  dir: "asc",
};

export function TransactionsPage() {
  const [filters, setFilter, { setFilters }] = useUrlFilters(DEFAULTS);
  const find = (reference: string) =>
    setFilters({ tab: "all", q: reference, range: "90d", status: "all", purpose: "all" });
  return (
    <>
      <PageHeader
        title={t("transactions.title")}
        description={t("transactions.description")}
        crumbs={[{ label: t("nav.group.customers") }, { label: t("transactions.title") }]}
      />
      <Tabs value={filters.tab} onValueChange={(value) => setFilter("tab", value)}>
        <TabsList>
          <TabsTrigger value="all">{t("transactions.queue.tab.all")}</TabsTrigger>
          <TabsTrigger value="pending">{t("transactions.queue.tab.pending")}</TabsTrigger>
          <TabsTrigger value="unreversed">{t("transactions.queue.tab.unreversed")}</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="flex flex-col gap-4">
          <TransactionInsights />
          <TransactionsView
            filters={filters}
            defaults={DEFAULTS}
            setFilter={setFilter}
            setFilters={setFilters}
          />
        </TabsContent>
        <TabsContent value="pending">
          <TransactionQueuePanel queue="pending" onFind={find} />
        </TabsContent>
        <TabsContent value="unreversed">
          <TransactionQueuePanel queue="failed-unreversed" onFind={find} />
        </TabsContent>
      </Tabs>
    </>
  );
}
