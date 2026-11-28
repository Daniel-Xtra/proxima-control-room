import { requestPlain } from "@/shared/api/client";

type Health = "healthy" | "unhealthy" | (string & {});

export interface AppHealth {
  status: Health;
  timestamp: string;
  checks: { database: Health };
}

export interface QueueConnectionHealth {
  status: Health;
  timestamp: string;
  connections: {
    mainRabbitMQ: {
      isConnected: boolean;
      reconnectAttempts: number;
      maxReconnectAttempts: number;
    };
  };
  system: { memoryUsage: string; uptime: string };
}

export interface QueueConnectionDetail {
  mainRabbitMQ: {
    connectionPool?: {
      activeConnections: number;
      maxConnections: number;
      utilizationPercentage: number;
    };
  };
  recommendations: string[];
}

export type ProviderId = "coralpay" | "vfd" | "sterling" | "payrep";

/** What a provider check answers. A provider that fails its check still answers 200, with `unhealthy` here. */
export interface ProviderHealth {
  status: Health;
  timestamp: string;
  latencyMs?: number;
  checks: {
    configuration?: "ok" | "missing";
    connectivity?: string;
    authentication?: string;
    message?: string;
    error?: string;
    api?: { message?: string | null };
  };
}

export const getAppHealth = () => requestPlain<AppHealth>("/health");

export const getQueueConnectionHealth = () =>
  requestPlain<QueueConnectionHealth>("/health/rabbitmq");

export const getQueueConnectionDetail = () =>
  requestPlain<QueueConnectionDetail>("/health/rabbitmq/detailed");

/** Each call makes the server contact the provider, so it is made only when someone asks for it. */
const getProviderHealth = (id: ProviderId) => requestPlain<ProviderHealth>(`/health/${id}`);

/** One query per provider, used by its own row and by "Check all", so both write the same result. */
export const providerHealthQuery = (id: ProviderId) => ({
  queryKey: ["system", "health", "provider", id] as const,
  queryFn: () => getProviderHealth(id),
  retry: false,
});
