import type { Lesson } from '../../types'

export const reliabilityScalability: Lesson = {
  slug: 'ddia-reliability-scalability',
  title: 'Reliability & Scalability',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 1,
  tagline: 'How data-intensive systems continue working correctly under faults and load — reliability through redundancy, scalability through measured load parameters and performance percentiles.',
  keyConcepts: [
    {
      label: 'Reliability',
      description: 'Continuing to work correctly even when things go wrong. Hardware faults, software errors, and human mistakes all require different mitigation strategies.',
    },
    {
      label: 'Scalability & Load Parameters',
      description: 'Describing load with concrete numbers (RPS, active users, cache hit rate) before choosing an architecture. You cannot reason about scale without measuring it.',
    },
    {
      label: 'Throughput vs Response Time',
      description: 'The knee of the curve and queueing effects. Tail latency (p99, p999) matters more than mean — a slow request at p999 affects 1 in 1,000 users.',
    },
    {
      label: 'Maintainability',
      description: 'Operability (easy for ops to run), Simplicity (easy for engineers to understand), and Evolvability (easy to change). Most of the cost is in the long tail.',
    },
  ],
  sections: [
    {
      heading: 'Reliability',
      body: `**Continuing to work correctly even when things go wrong.**\n\nReliability means a system performs its expected function at the desired level even in the face of adversity. Faults fall into three categories:\n\n- **Hardware faults**: disks fail, RAM flips bits, power cuts out. Mitigated through redundancy — RAID arrays, dual power supplies, hot standby nodes.\n- **Software errors**: systematic bugs that affect all nodes simultaneously (e.g., a daylight savings time bug, a cascading process that consumes shared resources). Harder to mitigate because redundancy doesn't help when all nodes share the bug.\n- **Human errors**: the leading cause of production outages. Mitigated through good abstractions, sandboxed testing environments, gradual rollouts, and fast rollback.`,
      visualizer: 'ReliabilityScalabilityVisualizer',
    },
    {
      heading: 'Scalability: Load & Percentiles',
      body: `**Describing load, measuring performance, and tail latency.**\n\nScalability is the system's ability to cope with increased load. Before designing for scale, define load parameters: requests per second, ratio of reads to writes, number of simultaneously active users, cache hit rate.\n\nTwitter's fan-out problem illustrates the point: posting a tweet (4.6k writes/sec) is easy; delivering it to all followers' home timelines (345k reads/sec) is hard. The design choice — push on write vs pull on read — depends entirely on the distribution of follower counts.\n\n**Percentiles**: mean response time is misleading. A server with p50=200ms and p999=3s has a bad tail. High percentiles (p99, p999) directly affect users with the most data — often the most valuable customers.`,
    },
    {
      heading: 'Throughput vs Response Time',
      body: `**The knee of the curve and queueing effects.**\n\nAs utilization approaches 100%, response time degrades non-linearly. At 80% utilization, a single slow request causes queueing for all subsequent requests (head-of-line blocking). The 95th-percentile response time climbs faster than the mean.\n\nFor batch systems (Hadoop), throughput matters: jobs per hour, rows processed per second. For online systems, response time is the metric. Measuring response time requires percentiles across a rolling time window — a histogram, not just a mean.`,
    },
    {
      heading: 'Maintainability',
      body: `**Operability, Simplicity, and Evolvability.**\n\nThe majority of software cost is in ongoing maintenance, not initial development. Kleppmann identifies three design principles:\n\n- **Operability**: make it easy for operations teams to keep the system running — good monitoring, documentation, avoidance of dependencies on individual machines.\n- **Simplicity**: remove accidental complexity. Good abstractions hide implementation detail and make the system easier to understand and modify.\n- **Evolvability**: design for change. Agile processes, refactoring, and TDD help at the code level; data systems also need schema evolution and rolling upgrades.`,
    },
  ],
  prevLesson: 'ddia-batch-stream',
  nextLesson: 'ddia-data-models',
}
