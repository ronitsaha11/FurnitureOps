import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

// Check if real Redis credentials are configured
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const hasRealRedis = redisUrl && redisToken && !redisUrl.includes('placeholder');

// No-op ratelimiter that always allows requests (used when Redis is not configured)
const noopRatelimit = {
  limit: async (_key: string) => ({
    success: true,
    limit: 20,
    remaining: 20,
    reset: Date.now() + 60000,
  }),
};

// Only initialize real Redis when credentials are configured
const realRatelimit = hasRealRedis
  ? new Ratelimit({
      redis: new Redis({ url: redisUrl!, token: redisToken! }),
      limiter: Ratelimit.slidingWindow(20, '60 s'),
      analytics: true,
      prefix: '@upstash/ratelimit',
    })
  : null;

export const ratelimit = realRatelimit || noopRatelimit;

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
};
