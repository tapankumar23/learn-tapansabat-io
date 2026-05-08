import type { Lesson } from '../../types'

export const emailLeaderboard: Lesson = {
  slug: 'sdi-email-leaderboard',
  title: 'Email Service & Leaderboard',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 11,
  tagline: 'Distributed email campaign delivery with retry pipelines, and a real-time gaming leaderboard using Redis sorted sets backed by a durable event log.',
  keyConcepts: [
    {
      label: 'Email Campaign Delivery',
      description: 'Ingestion → worker queue → per-provider delivery → retry with exponential backoff → delivery event log for analytics and suppression list management.',
    },
    {
      label: 'Real-Time Leaderboard',
      description: 'Redis ZADD for O(log N) score updates, ZREVRANK for O(log N) rank queries. Hot path is entirely in-memory; durable event log provides persistence and replay.',
    },
    {
      label: 'Sorted Sets',
      description: 'Redis sorted sets maintain elements ordered by score. ZADD, ZRANK, ZREVRANK, ZRANGE all run in O(log N). Ideal for leaderboards with millions of players.',
    },
    {
      label: 'Durable Event Log',
      description: 'Append every score event to Kafka before updating Redis. On Redis failure, replay the log to reconstruct the leaderboard state — Redis is a derived, rebuildable view.',
    },
  ],
  sections: [
    {
      heading: 'Distributed Email Service',
      body: `**Campaign ingestion, delivery workers, and retry pipelines.**\n\nAn email service must send billions of emails per day for marketing campaigns, transactional notifications, and alerts.\n\n**Architecture**:\n1. **Campaign ingestion**: marketing team uploads recipient list and template. A scheduling service splits the campaign into batches.\n2. **Worker queue** (Kafka or SQS): each batch is a message. Workers consume messages, render the template per recipient, and call the SMTP provider (SendGrid, SES, Mailgun).\n3. **Delivery tracking**: each email gets a unique message ID. Bounce, open, and click events are reported back by the provider via webhook.\n4. **Retry with backoff**: if delivery fails (provider timeout, rate limit), the worker re-enqueues with exponential backoff and a max retry limit.\n5. **Suppression list**: hard bounces, unsubscribes, and spam complaints are added to a suppression list. Future campaigns skip these addresses.\n6. **Compliance**: CAN-SPAM/GDPR require unsubscribe mechanisms and audit logs of all sent emails.`,
      visualizer: 'EmailLeaderboardVisualizer',
    },
    {
      heading: 'Real-time Gaming Leaderboard',
      body: `**Hot-path ranking with sorted sets and durable event logs.**\n\nA gaming leaderboard must update in real-time (player scores change after each match) and serve rank queries with low latency (players check their rank frequently).\n\n**Redis Sorted Set operations**:\n- \`ZADD leaderboard <score> <player_id>\`: O(log N) update\n- \`ZREVRANK leaderboard <player_id>\`: O(log N) global rank (0-indexed)\n- \`ZREVRANGE leaderboard 0 99 WITHSCORES\`: O(log N + k) top-100 list\n- \`ZRANGEBYSCORE leaderboard (player_score-1 +inf LIMIT 0 5\`: find nearby players\n\n**Durability**: Redis is an in-memory store — a restart loses the leaderboard. Solution: append every score update to Kafka before updating Redis. On Redis restart, replay the Kafka log to reconstruct the sorted set. Redis is a derived, rebuildable view of the Kafka log.\n\n**Sharding**: for 100M+ players, shard the sorted set by player ID range across multiple Redis instances. A coordinator service routes score updates and rank queries to the correct shard.`,
    },
  ],
  prevLesson: 'sdi-interview-foundations',
  nextLesson: 'sdi-scaling-fundamentals',
}
