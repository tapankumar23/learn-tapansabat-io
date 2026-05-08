import type { Lesson } from '../../types'

export const feedsMessaging: Lesson = {
  slug: 'sdi-feeds-messaging',
  title: 'Feeds & Messaging',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 5,
  tagline: 'News feed fan-out (push vs pull vs hybrid), multi-channel notification delivery, and real-time chat via persistent WebSocket connections with message persistence.',
  keyConcepts: [
    {
      label: 'Fan-out on Write (Push)',
      description: 'Pre-compute feeds at write time: when a user posts, write to every follower\'s feed cache. Fast reads but expensive for celebrities with millions of followers.',
    },
    {
      label: 'Fan-out on Read (Pull)',
      description: 'Compute the feed at read time by fetching all followees\' latest posts. Scales writes well but read latency grows with followee count.',
    },
    {
      label: 'Hybrid Fan-out',
      description: 'Push for regular users (< threshold followers), pull for celebrities (> threshold). Combine both at read time. The standard approach at Twitter scale.',
    },
    {
      label: 'Chat via WebSocket',
      description: 'Persistent bidirectional connections eliminate polling latency. Message servers fan-out to WebSocket connections; message history stored in a chat database.',
    },
  ],
  sections: [
    {
      heading: 'News Feed: Fan-out on Write (Push)',
      body: `**Pre-computed feeds written to every follower's cache.**\n\nWhen user A posts, the feed service immediately writes the post to A's followers' feed caches (Redis sorted sets keyed by timestamp).\n\n- **Read**: ultra-fast — just read from the cache. O(1) with pagination.\n- **Write**: expensive for celebrities — Lady Gaga has 30M followers, meaning one post triggers 30M cache writes. The write amplification is enormous.\n- **Best for**: users with a moderate follower count and read-heavy workloads.`,
      visualizer: 'FeedsMessagingVisualizer',
    },
    {
      heading: 'News Feed: Fan-out on Read (Pull)',
      body: `**Feed computed at read time by querying all followees.**\n\nWhen user B opens their feed, the feed service fetches the most recent posts from all of B's followees, merges and sorts them by timestamp.\n\n- **Read**: latency grows with followee count — following 1,000 accounts means 1,000 DB reads or Redis lookups, then an N-way merge.\n- **Write**: O(1) — just write to the poster's post list. No fan-out.\n- **Best for**: users who follow many accounts (celebrities follow few, have many followers — pull is inefficient for high-followee-count users, not for them).`,
    },
    {
      heading: 'Hybrid Fan-out',
      body: `**Push for regular users, pull for celebrities (> 10K followers).**\n\nTwitter's actual approach: push posts from regular users to followers' feed caches immediately. For celebrity accounts (high follower count), skip the fan-out — their posts are fetched at read time and merged with the pre-computed cache.\n\nAt read time, merge:\n- Pre-computed feed (push results from regular followees)\n- On-demand fetch of celebrity posts the user follows\n\nThis limits write amplification for celebrities while keeping read latency low for most users. The threshold (10K, 1M, etc.) is a system-tunable parameter.`,
    },
    {
      heading: 'Notification System',
      body: `**Multi-channel fan-out with retry and exponential backoff.**\n\nNotification types: push (iOS APNs, Android FCM), email (SMTP via SendGrid/SES), SMS (Twilio). Each has different latency, cost, and reliability characteristics.\n\nArchitecture:\n1. Event triggers notification service (comment, like, mention).\n2. Notification service fans out to per-channel worker queues.\n3. Channel workers apply user preferences (DND, channel opt-in/out), call the appropriate third-party API.\n4. Failed deliveries are retried with exponential backoff. After max retries, dead-letter queue for alerting.\n\nUser preferences (notification settings) are cached to avoid a DB hit on every notification.`,
    },
    {
      heading: 'Chat System (WebSocket)',
      body: `**Persistent bidirectional connections via WebSocket.**\n\nHTTP polling is inefficient for real-time chat (new connection per poll, high latency between updates). WebSocket upgrades the HTTP connection to a persistent, bidirectional channel — the server can push messages to the client without polling.\n\nArchitecture:\n- **Chat servers**: maintain WebSocket connections. Fan out messages to all connections in a chat room via Redis pub-sub.\n- **Message storage**: append each message to a chat database (Cassandra — high write throughput, ordered by timestamp). Chat history is served from DB, not memory.\n- **Presence service**: tracks online/offline status per user. Redis with TTL-based heartbeats.\n- **Service discovery**: ZooKeeper or Consul routes clients to the least-loaded chat server.`,
    },
  ],
  prevLesson: 'sdi-storage-search',
  nextLesson: 'sdi-video-object-storage',
}
