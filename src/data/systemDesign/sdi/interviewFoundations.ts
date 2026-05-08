import type { Lesson } from '../../types'

export const interviewFoundations: Lesson = {
  slug: 'sdi-interview-foundations',
  title: 'Interview Foundations',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 10,
  tagline: 'Back-of-the-envelope estimation with reference numbers, and a structured 4-step framework for driving system design interview conversations.',
  keyConcepts: [
    {
      label: 'Back-of-the-Envelope Estimation',
      description: 'Translate product assumptions into capacity numbers: QPS, storage, bandwidth. Reference numbers: 1M DAU, 10 writes/day = 100 writes/sec; 1TB/day at 100MB/s = 10,000 seconds.',
    },
    {
      label: 'System Design Framework',
      description: 'Step 1: clarify requirements. Step 2: estimate scale. Step 3: design high-level. Step 4: deep dive. Drive the conversation — don\'t wait to be led.',
    },
    {
      label: 'Key Reference Numbers',
      description: 'L1 cache ~0.5ns, RAM ~100ns, SSD ~100µs, network ~150ms. 1 byte = 1 byte; 1KB = 1,000 bytes; 1MB = 1,000KB; 1GB = 1,000MB; 1TB = 1,000GB.',
    },
    {
      label: 'Clarify Before Designing',
      description: 'Ask about scale (users, DAU, RPS), consistency requirements, latency SLAs, and geo-distribution before drawing any boxes. The wrong assumption invalidates the whole design.',
    },
  ],
  sections: [
    {
      heading: 'Back-of-the-Envelope Estimation',
      body: `**Translate product assumptions into capacity numbers fast.**\n\nReference numbers every engineer should know:\n\n**Latency**:\n- L1 cache access: 0.5ns\n- Main memory (RAM): 100ns\n- SSD random read: 100µs\n- Datacenter round trip: 500µs\n- Cross-region (US→EU): 150ms\n\n**Throughput**:\n- Disk sequential: ~200MB/s\n- SSD sequential: ~500MB/s\n- Network (1GbE): ~100MB/s\n\n**Scale example**: 10M DAU, each sends 2 messages/day:\n- Writes: 10M × 2 / 86,400 ≈ 231 writes/sec\n- Storage: if each message is 100 bytes → 2GB/day\n- 5-year storage: 2GB × 365 × 5 = ~3.6TB\n\nEstimation communicates that you can reason about scale before committing to a design.`,
      visualizer: 'InterviewFoundationsVisualizer',
    },
    {
      heading: 'System Design Problem-Solving Framework',
      body: `**Drive the conversation with structure instead of improvisation.**\n\n**Step 1 — Understand the problem (5 minutes)**:\n- What features are in scope? What's explicitly out of scope?\n- How many users? What's the DAU/MAU? What's the peak traffic multiplier?\n- What are the latency SLAs? Read-heavy or write-heavy?\n- What consistency model is needed? Is eventual consistency acceptable?\n\n**Step 2 — Estimate scale (3 minutes)**:\n- QPS, storage per year, bandwidth. Round aggressively. Communicate the order of magnitude.\n\n**Step 3 — High-level design (10-15 minutes)**:\n- Draw the major components: clients, load balancers, API servers, databases, caches, queues. Name the components and describe data flow.\n\n**Step 4 — Deep dive (10-15 minutes)**:\n- Pick 2-3 areas for depth. The interviewer will guide, but you should propose: "I'd like to go deeper on the feed generation — is that where you'd like to focus?"\n\nRedFlags to avoid: jumping into solutions without clarifying requirements, designing in silence, never questioning trade-offs.`,
    },
  ],
  prevLesson: 'sdi-financial-systems',
  nextLesson: 'sdi-email-leaderboard',
}
