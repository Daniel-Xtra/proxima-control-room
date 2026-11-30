import { useCan } from "@/features/auth";
import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { lagosDay } from "@/shared/lib/dateRange";
import { ComplianceReport } from "../components/ComplianceReport";
import { FinanceReport } from "../components/FinanceReport";
import { PeriodForm } from "../components/PeriodForm";
import { periodProblem } from "../model/period";

const DEFAULTS = { tab: "", from: "", to: "" };

const TABS = [
  { id: "finance", permission: "report:view_finance", Report: FinanceReport },
  { id: "compliance", permission: "report:view", Report: ComplianceReport },
] as const;

export function ReportsPage() {
  const can = useCan();
  const [filters, setFilter, { setFilters }] = useUrlFilters(DEFAULTS);
  const tabs = TABS.filter((tab) => can(tab.permission));
  const active = tabs.find((tab) => tab.id === filters.tab)?.id ?? tabs[0]?.id ?? "";
  // The last 30 days unless the address names a period a report can be run for.
  const asked = { from: filters.from, to: filters.to };
  const period = periodProblem(asked) ? { from: lagosDay(-29), to: lagosDay() } : asked;

  return (
    <>
      <PageHeader
        title={t("reports.title")}
        crumbs={[{ label: t("reports.title") }]}
        description={t("reports.description")}
      />
      {/* Keyed, so the boxes follow the period when it changes through the address bar. */}
      <PeriodForm key={`${period.from}_${period.to}`} applied={period} onApply={setFilters} />
      <Tabs value={active} onValueChange={(tab) => setFilter("tab", tab)}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {t(`reports.tab.${tab.id}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(({ id, Report }) => (
          <TabsContent key={id} value={id}>
            <Report period={period} />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
