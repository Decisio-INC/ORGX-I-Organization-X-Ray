import { randomUUID } from "node:crypto";

export interface TraceSpan {
  traceId: string;
  spanName: string;
  durationMs: number;
  status: "ok" | "error";
  attributes?: Record<string, string | number | boolean>;
}

export function logStructured(
  level: "info" | "warn" | "error",
  message: string,
  meta?: Record<string, unknown>
): void {
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: "orgx-platform",
    message,
    ...(meta ? { meta } : {}),
  };
  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else if (process.env.ORGX_VERBOSE_LOGS === "true") {
    console.log(JSON.stringify(entry));
  }
}

export async function forwardPostHogEvent(params: {
  distinctId: string;
  event: string;
  properties?: Record<string, unknown>;
}): Promise<void> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
  try {
    await fetch(`${host}/capture/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify({
        api_key: key,
        event: params.event,
        distinct_id: params.distinctId,
        properties: params.properties ?? {},
      }),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export async function withSpan<T>(
  spanName: string,
  fn: (traceId: string) => Promise<T>,
  attributes?: Record<string, string | number | boolean>
): Promise<T> {
  const traceId = randomUUID();
  const started = Date.now();
  try {
    const out = await fn(traceId);
    const span: TraceSpan = {
      traceId,
      spanName,
      durationMs: Date.now() - started,
      status: "ok",
      attributes,
    };
    logStructured("info", `span:${spanName}`, { span });
    return out;
  } catch (err) {
    const span: TraceSpan = {
      traceId,
      spanName,
      durationMs: Date.now() - started,
      status: "error",
      attributes: {
        ...attributes,
        error: err instanceof Error ? err.message : "unknown",
      },
    };
    logStructured("error", `span:${spanName}`, { span });
    throw err;
  }
}
