import type { Lesson } from '../../types'

export const rateLimiter: Lesson = {
  slug: 'sdi-rate-limiter',
  title: 'Rate Limiter & ID Generator',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 3,
  tagline: 'Token bucket, leaky bucket, fixed window, sliding window log — rate limiting algorithms and their trade-offs, plus Snowflake ID generation for globally unique monotonic IDs.',
  keyConcepts: [
    {
      label: 'Token Bucket',
      description: 'Burst-friendly rate limiting with steady refill. Tokens accumulate up to a maximum; each request consumes one token. Allows short bursts up to bucket capacity.',
    },
    {
      label: 'Leaky Bucket',
      description: 'Fixed output rate regardless of arrival bursts. Requests queue and leak out at a constant rate — smooths traffic but adds latency during bursts.',
    },
    {
      label: 'Sliding Window Log',
      description: 'Rolling window eliminates the boundary spikes of fixed window counters. Accurate but requires storing a timestamp per request.',
    },
    {
      label: 'Snowflake ID Generator',
      description: '64-bit monotonic IDs: 41-bit timestamp + 10-bit machine ID + 12-bit sequence. Globally unique, time-sortable, no coordination required.',
    },
  ],
  sections: [
    {
      heading: 'Token Bucket Algorithm',
      body: `**Burst-friendly rate limiting with steady refill.**\n\nThe token bucket holds up to \`capacity\` tokens. Tokens are added at a fixed rate (\`refill_rate\` per second). Each incoming request consumes one token. If the bucket is empty, the request is rejected (or queued).\n\nKey property: bursts are allowed up to \`capacity\` — a user can send 100 requests instantly if they have 100 tokens. Then they must wait for tokens to refill. This models real user behavior well — occasional bursts followed by normal rates.\n\nUsed by: AWS API Gateway, Stripe. Parameters: bucket capacity (max burst size) and refill rate (sustained throughput).`,
      visualizer: 'RateLimiterVisualizer',
    },
    {
      heading: 'Leaky Bucket Algorithm',
      body: `**Fixed output rate regardless of arrival bursts.**\n\nRequests enter a queue (the "bucket"). A processor drains the queue at a fixed rate. If the queue is full, new requests are dropped.\n\nThe leaky bucket guarantees a constant output rate — useful for protecting downstream services from traffic spikes. The cost: a burst of requests fills the queue, increasing latency for all queued requests. Requests are not rejected immediately — they are delayed.\n\nContrast with token bucket: token bucket allows bursts through immediately (with no added latency); leaky bucket smooths them out (with added latency).`,
    },
    {
      heading: 'Fixed Window Counter',
      body: `**Simple counters reset per window — boundary exploit.**\n\nDivide time into fixed windows (e.g., each minute). Count requests per window per user. Reject if count exceeds the limit.\n\nThe boundary exploit: a user can send \`limit\` requests at 11:59:59 and another \`limit\` requests at 12:00:01 — effectively \`2 * limit\` requests in 2 seconds. The fixed window doesn't detect this burst.\n\nAdvantage: very simple and memory-efficient (one counter per user per window). Used when approximate rate limiting is acceptable and boundary bursts are tolerable.`,
    },
    {
      heading: 'Sliding Window Log',
      body: `**Rolling window eliminates boundary spikes.**\n\nFor each user, store a sorted log of request timestamps. On each request: remove all timestamps older than \`window_duration\` from the log, then count remaining entries. If count < limit, allow the request and add the current timestamp to the log.\n\nThe sliding window accurately counts requests in the last N seconds regardless of window boundaries. No boundary spike is possible.\n\nCost: memory proportional to the number of requests in the window (one timestamp per request). For a limit of 100 req/min per user, store up to 100 timestamps per user.`,
    },
    {
      heading: 'Distributed Rate Limiter',
      body: `**Multiple gateways synchronized via central Redis.**\n\nIn a distributed system, rate limit state must be shared across all gateway nodes. Options:\n\n1. **Central Redis with Lua scripting**: atomic increment + check in a single Lua script (no race conditions). Low latency (single network hop). Single point of failure — mitigated by Redis Sentinel or Cluster.\n2. **Local + periodic sync**: each gateway tracks local counts. Periodically (e.g., every 100ms) syncs with a central store. Allows brief over-counting but reduces load on Redis.\n3. **Token bucket with Redis**: store \`(token_count, last_refill_time)\` in Redis. Atomic CAS operations maintain consistency.\n\nRule of thumb: if exact rate limiting matters (fraud, billing), use central Redis. If approximate is acceptable, use local counters.`,
    },
    {
      heading: 'Snowflake ID Generator',
      body: `**64-bit monotonic IDs: timestamp + machine + sequence.**\n\nSnowflake (Twitter, 2010) generates globally unique, roughly time-sortable 64-bit integers without a central coordinator:\n\n- **41 bits**: milliseconds since custom epoch (~69 years of IDs)\n- **10 bits**: machine ID (datacenter ID + worker ID)\n- **12 bits**: sequence number (4,096 IDs per millisecond per machine)\n\nProperties: no coordination needed, monotonically increasing within a machine, sortable by time globally (with millisecond granularity). Generation rate: 4,096 × 1,000 = ~4M IDs/second per machine.\n\nUsed by: Twitter, Discord, Instagram, Mastodon.`,
    },
    {
      heading: 'UUID Generation',
      body: `**Decentralized uniqueness without a central coordinator.**\n\nUUID v4: 128 bits of (mostly) random data. Probability of collision: 1 in 2^61 for 1 billion UUIDs generated per second for 100 years — effectively zero in practice.\n\nTrade-offs vs Snowflake:\n- UUIDs are random — not time-sortable. Database indexes degrade (random insertion into B-tree causes page splits and fragmentation).\n- UUIDs are 128 bits (16 bytes) vs Snowflake's 64 bits (8 bytes) — larger indexes, more storage.\n- UUIDs require no configuration — no machine IDs to assign.\n\nUUID v7 (2022 RFC): includes a Unix millisecond timestamp prefix — time-sortable like Snowflake, random suffix like v4.`,
    },
    {
      heading: 'Ticket Server',
      body: `**Monotonic IDs from a centralized sequencer.**\n\nA ticket server maintains a single auto-increment counter. Clients request a batch of IDs (e.g., 1,000 at a time) and use them locally until exhausted, then request another batch.\n\nAdvantages: simple, strictly monotonic IDs, no client-side coordination. Disadvantages: single point of failure (mitigate with primary-replica replication), network hop required (mitigate with batching), maximum throughput limited by single node.\n\nUsed by: Flickr (two ticket servers alternating even/odd for HA), some database ID generators.`,
    },
  ],
  prevLesson: 'sdi-core-distributed',
  nextLesson: 'sdi-storage-search',
}
