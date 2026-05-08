import type { Lesson } from '../../types'

export const replication: Lesson = {
  slug: 'ddia-replication',
  title: 'Replication',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 4,
  tagline: 'Single-leader, multi-leader, and leaderless replication — replication lag anomalies, conflict resolution, quorums, and anti-entropy mechanisms.',
  keyConcepts: [
    {
      label: 'Single-Leader Replication',
      description: 'One node accepts all writes. Followers replicate via WAL. Simple, consistent, but limits write throughput and creates a single point of failure.',
    },
    {
      label: 'Replication Lag Anomalies',
      description: 'Async replication means followers can lag. Read-your-own-writes, monotonic reads, and consistent prefix reads are the three classic consistency anomalies.',
    },
    {
      label: 'Multi-Leader Replication',
      description: 'Multiple nodes accept writes. Enables multi-datacenter and offline-client use cases — but write conflicts become inevitable and require resolution.',
    },
    {
      label: 'Leaderless Replication (Dynamo)',
      description: 'Any node accepts reads and writes. Consistency guaranteed via quorums: W + R > N ensures at least one overlapping node with the latest write.',
    },
  ],
  sections: [
    {
      heading: 'Single-Leader Replication',
      body: `**One node (the leader) accepts all writes. Followers replicate the leader's write-ahead log. Reads can go to any replica.**\n\nThe leader writes data to its local storage and sends a replication log (WAL or row-based) to all followers. Followers apply changes in the same order. Reads can be served by any replica — followers may return slightly stale data in async mode.\n\n**Replication log formats**:\n- Statement-based: forward the SQL statement (fragile — non-deterministic functions like \`NOW()\` produce different results).\n- WAL shipping: send the physical write-ahead log (storage-engine coupled).\n- Row-based (logical): send the logical changes (before/after values per row). Most flexible and widely used.`,
      visualizer: 'ReplicationVisualizer',
    },
    {
      heading: 'Sync vs Async Replication',
      body: `**The fundamental tension: wait for follower confirmation (durability) vs respond immediately (availability and latency).**\n\n- **Synchronous**: the leader waits for at least one follower to confirm before acknowledging the write. Guarantees durability — no data loss if the leader fails. Cost: write latency includes the network round-trip to the follower.\n- **Asynchronous**: the leader acknowledges immediately without waiting for followers. Low latency, but data can be lost if the leader fails before followers catch up.\n- **Semi-synchronous**: one synchronous follower, rest async. Common in practice — ensures one durable replica without blocking all writes on all followers.`,
    },
    {
      heading: 'Replication Lag Anomalies',
      body: `**Async replication means followers can lag. Three classic consistency anomalies emerge.**\n\n1. **Read-your-own-writes**: a user writes data, then reads from a lagging replica and doesn't see their own write. Fix: route reads of user-modified data to the leader, or track the user's last-write timestamp.\n2. **Monotonic reads**: a user reads from replica A (up to date), then from replica B (lagging), and sees data go backward in time. Fix: route each user to the same replica consistently.\n3. **Consistent prefix reads**: in sharded systems, causally related writes (Q then A) may arrive out of order on different shards. Fix: causally related writes go to the same partition.`,
    },
    {
      heading: 'Multi-Leader Replication',
      body: `**Multiple nodes accept writes. Enables multi-datacenter deployments and offline clients — but write conflicts become inevitable.**\n\nIn a multi-datacenter setup, each datacenter has its own leader. Writes are applied locally (low latency) and replicated asynchronously to other datacenters. If a datacenter fails, the other continues operating independently.\n\n**Conflict resolution** (required when two leaders concurrently update the same record):\n- **Last-write-wins (LWW)**: use timestamps to pick the winner. Risk of data loss when clocks disagree.\n- **Custom resolution**: application-level merge logic (e.g., collaborative document editing using CRDTs or operational transformation).\n- **Conflict avoidance**: route all writes for a given record to the same leader — eliminates conflicts for that record.`,
    },
    {
      heading: 'Multi-Leader Topologies',
      body: `**How leaders relay writes to each other determines fault tolerance and ordering guarantees.**\n\n- **All-to-all**: every leader sends writes directly to every other leader. Most resilient, but ordering can be violated if network paths have different latencies.\n- **Star topology**: one central leader relays writes to all others. Single point of failure for the central node.\n- **Circular topology**: each leader forwards writes to the next. A single node failure breaks the ring — requires detection and reconfiguration.\n\nAll-to-all is most common in practice but requires vector clocks or similar mechanisms to detect causality violations.`,
    },
    {
      heading: 'Leaderless Replication (Dynamo)',
      body: `**Any node accepts reads and writes. Consistency guaranteed via quorums: when W + R > N there is always at least one overlapping node.**\n\nDynamo-style systems (Cassandra, Riak, Voldemort) allow writes to any node. The coordinator sends writes to N replicas; if W confirm, the write succeeds. Reads query R replicas and return the most recent value.\n\nWith N=3, W=2, R=2: W+R=4 > N=3, so at least one replica has the latest write. This guarantees reads see the most recent write — at the cost of requiring 2 of 3 replicas to be available for every operation.`,
    },
    {
      heading: 'Anti-Entropy & Read Repair',
      body: `**Two background mechanisms keep replicas converging: read repair catches stale data during reads; Merkle tree sync finds divergence without full data transfer.**\n\n- **Read repair**: when a read queries multiple replicas and detects stale data on one, it writes the up-to-date value back. Convergence happens lazily, proportional to read traffic.\n- **Anti-entropy process**: background daemon compares replicas using Merkle trees. Each tree node is a hash of its subtree — finding divergence requires O(log N) comparisons, not full data transfer. Once divergence is located, only the differing leaf data is synced.\n\nCassandra uses both: read repair on every read, plus a background anti-entropy process.`,
    },
  ],
  prevLesson: 'ddia-storage-retrieval',
  nextLesson: 'ddia-partitioning',
}
