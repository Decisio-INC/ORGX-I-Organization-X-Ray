interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function checkRateLimit(params: {
  key: string;
  maxRequests: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(params.key);
  if (!existing || now > existing.resetAt) {
    const next: Bucket = { count: 1, resetAt: now + params.windowMs };
    buckets.set(params.key, next);
    return {
      allowed: true,
      remaining: params.maxRequests - 1,
      resetAt: next.resetAt,
    };
  }

  if (existing.count >= params.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: params.maxRequests - existing.count,
    resetAt: existing.resetAt,
  };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}
