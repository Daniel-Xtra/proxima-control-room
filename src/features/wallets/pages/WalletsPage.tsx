import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { WalletList } from "../components/WalletList";
import { WalletProblems } from "../components/WalletProblems";

const DEFAULTS = { tab: "all", q: "", state: "all", check: "all", page: "1", limit: "10" };

export function WalletsPage() {
  const [filters, setFilter, { setFilters }] = useUrlFilters(DEFAULTS);
  return (
    <>
      <PageHeader
        title={t("customerWallets.title")}
        description={t("customerWallets.description")}
        crumbs={[{ label: t("nav.group.customers") }, { label: t("customerWallets.title") }]}
      />
      <Tabs value={filters.tab} onValueChange={(value) => setFilter("tab", value)}>
        <TabsList>
          <TabsTrigger value="all">{t("customerWallets.tab.all")}</TabsTrigger>
          <TabsTrigger value="checks">{t("customerWallets.tab.checks")}</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="flex flex-col gap-4">
          <WalletList filters={filters} onFilter={setFilters} />
        </TabsContent>
        <TabsContent value="checks">
          <WalletProblems />
        </TabsContent>
      </Tabs>
    </>
  );
}
