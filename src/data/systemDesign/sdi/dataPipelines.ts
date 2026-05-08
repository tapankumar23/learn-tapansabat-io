import type { Lesson } from '../../types'

export const dataPipelines: Lesson = {
  slug: 'sdi-data-pipelines',
  title: 'Data Pipelines',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 8,
  tagline: 'Kafka-like distributed message queues, metrics monitoring with time-series databases, and ad click event aggregation using Lambda and Kappa architectures.',
  keyConcepts: [
    {
      label: 'Distributed Message Queue (Kafka)',
      description: 'Topics partitioned across brokers, consumer groups for parallel consumption, leader election per partition, offsets for replay and at-least-once delivery.',
    },
    {
      label: 'Metrics Monitoring',
      description: 'Collection agents push metrics to a time-series database (TSDB). Rollup aggregation reduces storage for old data. Alerting rules trigger on threshold violations.',
    },
    {
      label: 'Ad Click Aggregation',
      description: 'High-volume click events must be aggregated with exactly-once semantics. Lambda architecture: real-time layer for dashboard, batch layer for billing accuracy.',
    },
    {
      label: 'Deduplication',
      description: 'Click events may be duplicated by retries or network issues. Deduplication window using a bloom filter or event ID set prevents double-counting.',
    },
  ],
  sections: [
    {
      heading: 'Distributed Message Queue (Kafka-like)',
      body: `**Partitions, consumer group offsets, leader election.**\n\nA Kafka topic is split into N partitions. Each partition is an ordered, append-only log replicated across M brokers. One broker is the partition leader; others are followers.\n\n**Producers**: write to the partition leader. The leader replicates to followers before acknowledging (configurable: acks=0/1/all).\n\n**Consumer groups**: a group of consumers collectively consume all partitions of a topic. Each partition is assigned to exactly one consumer in the group — parallel, no double-processing. Adding consumers to the group re-balances partition assignment.\n\n**Offsets**: each consumer tracks its position (offset) in each partition. If a consumer fails and restarts, it resumes from its last committed offset — enabling at-least-once delivery.`,
      visualizer: 'DataPipelinesVisualizer',
    },
    {
      heading: 'Metrics Monitoring',
      body: `**Collection agents, TSDB, rollup aggregation, alerting.**\n\nArchitecture:\n1. **Collection agents**: lightweight agents (Prometheus exporters, StatsD, collectd) scrape or receive metrics from application instances and push to a central collector.\n2. **TSDB** (Time-Series Database): InfluxDB, Prometheus, Timescale. Optimized for append-mostly writes with timestamp-based queries. Compress data heavily using delta encoding and run-length encoding.\n3. **Rollup aggregation**: raw 10-second data is aggregated to 1-minute, 1-hour, 1-day summaries as it ages. Reduces storage by orders of magnitude for historical data.\n4. **Alerting**: rule engine evaluates metrics against thresholds. Alerts are routed to on-call engineers via PagerDuty, Slack, or email.`,
    },
    {
      heading: 'Ad Click Event Aggregation',
      body: `**Lambda vs Kappa architecture, deduplication.**\n\nAd click events must be counted accurately for billing — undercounting loses revenue; overcounting overcharges advertisers. The challenge: high volume (billions of clicks/day), deduplication, and latency requirements for near-real-time dashboards.\n\n**Lambda architecture**:\n- **Speed layer** (Flink): aggregate clicks in 1-minute windows for the advertiser dashboard. Low latency, approximate.\n- **Batch layer** (Spark): reprocess all events daily for the billing system. High accuracy, high latency.\n- **Serving layer**: merge speed and batch results for queries.\n\n**Deduplication**: assign each click a unique ID at the frontend. The aggregation layer maintains a set (or Bloom filter) of processed IDs within a deduplication window.`,
    },
  ],
  prevLesson: 'sdi-geo-realtime',
  nextLesson: 'sdi-financial-systems',
}
