export type LLMProviderKind = "openai-compatible" | "gemini" | "anthropic" | "none";

export interface LLMCallRequest {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
}

export interface LLMCallResponse {
  content: string;
  modelName: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
}

export type LLMInvoker = (req: LLMCallRequest) => Promise<LLMCallResponse>;

export interface LLMConfig {
  provider: LLMProviderKind;
  baseUrl?: string;
  apiKey?: string;
  model: string;
}

export function resolveLLMConfigFromEnv(): LLMConfig {
  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || "";
  const baseUrl = process.env.LLM_BASE_URL || "";
  const rawProvider = (process.env.LLM_PROVIDER || "").toLowerCase();

  if (!apiKey && !baseUrl) {
    return { provider: "none", model: "rule-synthesizer-v1" };
  }

  if (rawProvider === "gemini") {
    return {
      provider: "gemini",
      apiKey,
      model: process.env.LLM_MODEL || "gemini-2.5-flash",
    };
  }

  if (rawProvider === "anthropic") {
    return {
      provider: "anthropic",
      apiKey,
      model: process.env.LLM_MODEL || "claude-sonnet-4-20250514",
    };
  }

  return {
    provider: "openai-compatible",
    baseUrl: baseUrl || "https://api.openai.com/v1",
    apiKey: apiKey || "local-proxy",
    model: process.env.LLM_MODEL || "gpt-4o-mini",
  };
}

function estimateCostUsd(inputTokens: number, outputTokens: number): number {
  // Conservative default blended estimate ($0.50 / 1M input, $1.50 / 1M output)
  return (
    Math.round(((inputTokens * 0.5 + outputTokens * 1.5) / 1_000_000) * 1_000_000) /
    1_000_000
  );
}

async function callWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

export function createEnvLLMInvoker(config = resolveLLMConfigFromEnv()): LLMInvoker | null {
  if (config.provider === "none") {
    return null;
  }

  return async (req: LLMCallRequest): Promise<LLMCallResponse> => {
    const timeoutMs = req.timeoutMs ?? 20_000;
    const started = Date.now();

    return callWithRetry(async () => {
      if (config.provider === "openai-compatible") {
        const endpoint = `${(config.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.apiKey || ""}`,
          },
          signal: AbortSignal.timeout(timeoutMs),
          body: JSON.stringify({
            model: config.model,
            temperature: req.temperature ?? 0.2,
            max_tokens: req.maxTokens ?? 1600,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: req.systemPrompt },
              { role: "user", content: req.userPrompt },
            ],
          }),
        });

        if (!res.ok) {
          throw new Error(`LLM HTTP ${res.status}`);
        }

        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
          model?: string;
        };

        const content = json.choices?.[0]?.message?.content ?? "";
        const inputTokens = json.usage?.prompt_tokens ?? 0;
        const outputTokens = json.usage?.completion_tokens ?? 0;

        return {
          content,
          modelName: json.model || config.model,
          inputTokens,
          outputTokens,
          costUsd: estimateCostUsd(inputTokens, outputTokens),
          latencyMs: Date.now() - started,
        };
      }

      if (config.provider === "gemini") {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          config.model
        )}:generateContent?key=${encodeURIComponent(config.apiKey || "")}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(timeoutMs),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: req.systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: req.userPrompt }] }],
            generationConfig: {
              temperature: req.temperature ?? 0.2,
              maxOutputTokens: req.maxTokens ?? 1600,
              responseMimeType: "application/json",
            },
          }),
        });

        if (!res.ok) {
          throw new Error(`Gemini HTTP ${res.status}`);
        }

        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          usageMetadata?: {
            promptTokenCount?: number;
            candidatesTokenCount?: number;
          };
        };

        const content = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const inputTokens = json.usageMetadata?.promptTokenCount ?? 0;
        const outputTokens = json.usageMetadata?.candidatesTokenCount ?? 0;

        return {
          content,
          modelName: config.model,
          inputTokens,
          outputTokens,
          costUsd: estimateCostUsd(inputTokens, outputTokens),
          latencyMs: Date.now() - started,
        };
      }

      // Anthropic
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": config.apiKey || "",
          "anthropic-version": "2023-06-01",
        },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({
          model: config.model,
          max_tokens: req.maxTokens ?? 1600,
          temperature: req.temperature ?? 0.2,
          system: req.systemPrompt,
          messages: [{ role: "user", content: req.userPrompt }],
        }),
      });

      if (!res.ok) {
        throw new Error(`Anthropic HTTP ${res.status}`);
      }

      const json = (await res.json()) as {
        content?: Array<{ text?: string }>;
        usage?: { input_tokens?: number; output_tokens?: number };
        model?: string;
      };
      const content = json.content?.[0]?.text ?? "";
      const inputTokens = json.usage?.input_tokens ?? 0;
      const outputTokens = json.usage?.output_tokens ?? 0;

      return {
        content,
        modelName: json.model || config.model,
        inputTokens,
        outputTokens,
        costUsd: estimateCostUsd(inputTokens, outputTokens),
        latencyMs: Date.now() - started,
      };
    });
  };
}
