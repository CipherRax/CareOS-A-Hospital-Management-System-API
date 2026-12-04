import Redis from 'ioredis';

/**
 * Clears throttler buckets before each e2e file.
 *
 * All suites share one Redis database and one client IP, so with `--runInBand`
 * the 120/minute default and 30-per-5-seconds short window accumulate across
 * files. By the twentieth suite the run is answering 429 to requests that have
 * nothing to do with the throttle test that owns that behaviour. Resetting the
 * buckets per file keeps each suite's request budget its own; a suite that
 * asserts a 429 still does so against a bucket it filled itself.
 */
beforeAll(async () => {
  const redis = new Redis({
    host: process.env.REDIS_HOST ?? 'localhost',
    port: Number(process.env.REDIS_PORT ?? 6379),
    db: Number(process.env.REDIS_DB ?? 0),
    lazyConnect: false,
    maxRetriesPerRequest: 2,
  });

  try {
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'throttle:*', 'COUNT', 500);
      cursor = next;
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
  } finally {
    await redis.quit();
  }
});
