import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { AlertList } from "../components/AlertList";
import { CaseList } from "../components/CaseList";
import { RuleSummary } from "../components/RuleSummary";

const DEFAULTS = {
  tab: "alerts",
  status: "open",
  rule: "all",
  severity: "all",
  cstatus: "active",
  assignee: "anyone",
  page: "1",
  limit: "10",
};

export function MonitoringPage() {
  const [filters, , { setFilters }] = useUrlFilters(DEFAULTS);
  return (
    <>
      <PageHeader
        title={t("monitoring.title")}
        description={t("monitoring.description")}
        crumbs={[{ label: t("nav.group.risk") }, { label: t("monitoring.title") }]}
      />
      <Tabs value={filters.tab} onValueChange={(tab) => setFilters({ tab, page: "1" })}>
        <TabsList>
          <TabsTrigger value="alerts">{t("monitoring.tab.alerts")}</TabsTrigger>
          <TabsTrigger value="cases">{t("monitoring.tab.cases")}</TabsTrigger>
        </TabsList>
        <TabsContent value="alerts" className="flex flex-col gap-4">
          <RuleSummary />
          <AlertList filters={filters} onFilter={setFilters} />
        </TabsContent>
        <TabsContent value="cases" className="flex flex-col gap-4">
          <CaseList filters={filters} onFilter={setFilters} />
        </TabsContent>
      </Tabs>
    </>
  );
}
