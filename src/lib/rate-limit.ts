interface RateBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key) ?? { timestamps: [] };
  const valid = existing.timestamps.filter((ts) => now - ts < windowMs);

  if (valid.length >= limit) {
    const oldest = valid[0] ?? now;
    const resetAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps: valid });
    return { allowed: false, remaining: 0, resetAfterSeconds };
  }

  valid.push(now);
  buckets.set(key, { timestamps: valid });
  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    resetAfterSeconds: Math.ceil(windowMs / 1000),
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "local";
}

export function peekRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key) ?? { timestamps: [] };
  const valid = existing.timestamps.filter((ts) => now - ts < windowMs);
  buckets.set(key, { timestamps: valid });
  if (valid.length >= limit) {
    const oldest = valid[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }
  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    resetAfterSeconds: Math.ceil(windowMs / 1000),
  };
}

export function clearRateLimit(key: string): void {
  buckets.delete(key);
}

export function resetRateLimitsForTests(): void {
  buckets.clear();
}
