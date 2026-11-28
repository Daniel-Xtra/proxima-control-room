import { ArrowClockwise } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { PageHeader } from "@/shared/components/PageHeader";
import { SectionCard } from "@/shared/components/SectionCard";
import { Button } from "@/shared/components/ui/Button";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount, NO_VALUE } from "@/shared/lib/format";
import {
  getAppHealth,
  getQueueConnectionDetail,
  getQueueConnectionHealth,
  providerHealthQuery,
} from "../api/healthApi";
import { HealthBadge, type HealthState } from "../components/HealthBadge";
import { ProviderCheck } from "../components/ProviderCheck";
import { formatUptime, PROVIDERS } from "../utils/health";

const FRESH = { staleTime: 0 };

/** The state a status check is in. A reply is shown only while the latest call succeeded. */
function stateOf(query: { isError: boolean; isFetching: boolean }, status?: string): HealthState {
  if (query.isFetching) return "checking";
  if (query.isError) return "unreachable";
  return status === "healthy" ? "healthy" : "unhealthy";
}

export function ServiceStatusPage() {
  const client = useQueryClient();
  const app = useApiQuery(["system", "health", "app"], getAppHealth, FRESH);
  const queue = useApiQuery(["system", "health", "queue"], getQueueConnectionHealth, FRESH);
  const detail = useApiQuery(["system", "health", "queue-detail"], getQueueConnectionDetail, FRESH);

  const refresh = () => {
    void app.refetch();
    void queue.refetch();
    void detail.refetch();
  };

  const checkAll = () => {
    for (const id of PROVIDERS) {
      // A failed check is shown on the provider's own row, so there is nothing more to do with it here.
      void client.prefetchQuery({ ...providerHealthQuery(id), staleTime: 0 });
    }
  };

  const services = [
    { id: "api", state: stateOf(app, app.data && "healthy") },
    { id: "database", state: stateOf(app, app.data?.checks.database) },
    { id: "queue", state: stateOf(queue, queue.data?.status) },
  ] as const;

  return (
    <>
      <PageHeader
        title={t("health.title")}
        crumbs={[{ label: t("nav.group.system") }, { label: t("health.title") }]}
        description={t("health.description")}
        actions={
          <Button variant="outline" onClick={refresh}>
            <ArrowClockwise aria-hidden="true" />
            {t("health.refresh")}
          </Button>
        }
      />

      <ul className="m-0 mb-4 grid list-none gap-4 p-0 sm:grid-cols-3">
        {services.map((service) => (
          <li key={service.id} className="card flex flex-col items-start gap-2 p-4">
            <p className="m-0 text-sm font-medium text-ink">
              {t(`health.service.${service.id}.name`)}
            </p>
            <output>
              <HealthBadge status={service.state} />
            </output>
            <p className="m-0 text-xs text-muted-text">{t(`health.service.${service.id}.use`)}</p>
          </li>
        ))}
      </ul>

      <SectionCard
        title={t("health.queue.title")}
        description={t("health.queue.description")}
        className="mb-4"
      >
        <AsyncBody query={queue} emptyTitle={t("health.queue.unavailable")} skeletonRows={3}>
          {({ connections, system, timestamp }) => {
            const connection = connections.mainRabbitMQ;
            const pool = detail.data?.mainRabbitMQ.connectionPool;
            return (
              <>
                <KeyValueList
                  columns={3}
                  items={[
                    {
                      label: t("health.queue.connection"),
                      value: connection.isConnected
                        ? t("health.queue.connected")
                        : t("health.queue.disconnected"),
                    },
                    {
                      label: t("health.queue.reconnects"),
                      value: t("health.queue.ofMax", {
                        count: formatCount(connection.reconnectAttempts),
                        max: formatCount(connection.maxReconnectAttempts),
                      }),
                    },
                    {
                      label: t("health.queue.pool"),
                      value: pool
                        ? t("health.queue.poolUse", {
                            count: formatCount(pool.activeConnections),
                            max: formatCount(pool.maxConnections),
                            pct: formatCount(pool.utilizationPercentage),
                          })
                        : NO_VALUE,
                    },
                    { label: t("health.queue.memory"), value: system.memoryUsage },
                    { label: t("health.queue.uptime"), value: formatUptime(system.uptime) },
                    { label: t("health.checkedAt"), value: <DateText iso={timestamp} /> },
                  ]}
                />
                {detail.data?.recommendations.length ? (
                  <div className="mt-4 border-t border-border-soft pt-3">
                    <p className="m-0 text-xs text-muted-text">{t("health.queue.advice")}</p>
                    <ul className="m-0 mt-1 list-none p-0 text-sm text-ink">
                      {detail.data.recommendations.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            );
          }}
        </AsyncBody>
      </SectionCard>

      <SectionCard
        title={t("health.providers.title")}
        description={t("health.providers.description")}
        actions={
          <Button variant="outline" size="sm" onClick={checkAll}>
            {t("health.checkAll")}
          </Button>
        }
        flush
      >
        <ul className="m-0 list-none p-0">
          {PROVIDERS.map((id) => (
            <ProviderCheck key={id} id={id} />
          ))}
        </ul>
      </SectionCard>
    </>
  );
}
