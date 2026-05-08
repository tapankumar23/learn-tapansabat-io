import type { Lesson } from '../../types'

export const coreDistributedSystems: Lesson = {
  slug: 'sdi-core-distributed',
  title: 'Core Distributed Systems',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 2,
  tagline: 'Consistent hashing, key-value store internals (WAL, MemTable, Bloom filter), CAP theorem, gossip protocol, quorum replication, and Merkle trees for replica sync.',
  keyConcepts: [
    {
      label: 'Consistent Hashing',
      description: 'Maps keys and nodes to a ring. Only K/N keys migrate when a node joins or leaves. Virtual nodes smooth load distribution.',
    },
    {
      label: 'Key-Value Store Internals',
      description: 'Write-Ahead Log for durability, MemTable for in-memory writes, Bloom filter to avoid unnecessary disk reads, SSTable compaction to reclaim space.',
    },
    {
      label: 'CAP Theorem',
      description: 'Consistency, Availability, Partition Tolerance — you can only guarantee two. In the presence of a partition, choose CP (refuse requests) or AP (serve stale data).',
    },
    {
      label: 'Quorum & Merkle Trees',
      description: 'W + R > N guarantees at least one overlapping node with the latest write. Merkle trees detect replica divergence in O(log N) comparisons.',
    },
  ],
  sections: [
    {
      heading: 'Consistent Hashing',
      body: `**Minimal key migration on node join/leave.**\n\nNaive hash partitioning (\`key % N\`) requires remapping all keys when N changes. Consistent hashing maps both keys and nodes to a ring [0, 2^32). Each key is owned by the first node clockwise from its hash position.\n\nWhen a node joins: it takes responsibility for keys between itself and its predecessor — only those keys migrate. When a node leaves: its keys move to its successor. Migration cost: O(K/N) keys instead of O(K).\n\n**Virtual nodes (vnodes)**: each physical node is assigned multiple positions on the ring. Distributes load more evenly and simplifies adding heterogeneous nodes. Cassandra uses 256 vnodes per node by default.`,
      visualizer: 'CoreDistributedSystemsVisualizer',
    },
    {
      heading: 'Key-Value Store Internals',
      body: `**WAL, MemTable, Bloom Filter, SSTable compaction.**\n\nWrite path:\n1. **WAL** (Write-Ahead Log): write to disk first for durability. If the node crashes, replay the WAL on restart.\n2. **MemTable**: write to the in-memory sorted structure (typically a red-black tree). Fast O(log n) writes.\n3. When the MemTable fills, flush to an immutable **SSTable** on disk. Keys are sorted — enables binary search and range queries.\n\nRead path:\n1. Check MemTable (newest data).\n2. Check each SSTable from newest to oldest, using a **Bloom filter** (probabilistic — if the filter says "definitely not present", skip the SSTable).\n3. **Compaction**: background process merges SSTables, removes tombstones, keeps the level structure balanced.`,
    },
    {
      heading: 'CAP Theorem',
      body: `**Consistency, Availability, Partition Tolerance — pick two.**\n\nIn a distributed system, network partitions will happen. The CAP theorem says you must choose:\n\n- **CP (Consistency + Partition Tolerance)**: during a partition, refuse requests rather than serve stale data. Example: HBase, ZooKeeper. Right for financial transactions.\n- **AP (Availability + Partition Tolerance)**: during a partition, continue serving requests even if data may be stale. Example: Cassandra, DynamoDB. Right for user feeds, shopping carts.\n\nCA systems (no partition tolerance) exist only in theory — real networks always experience partitions eventually. In practice, most systems offer tunable consistency: choose CP or AP per operation.`,
    },
    {
      heading: 'Gossip Protocol',
      body: `**O(log N) rounds to convergence — no central coordinator.**\n\nGossip (epidemic) protocols spread information across a cluster without a central coordinator. Each node periodically selects a random neighbor and exchanges state. Information spreads exponentially — after O(log N) rounds, every node has the information.\n\nUsed for: cluster membership (which nodes are alive), failure detection, distributing configuration. Cassandra uses gossip for member state; each node gossips with up to 3 other nodes every second. A node is marked as down if other nodes stop hearing its gossip heartbeat for a configurable duration.`,
    },
    {
      heading: 'Quorum & Replication',
      body: `**W + R > N guarantees strong consistency.**\n\nIn a leaderless replication system with N replicas, a write is sent to all N; W confirms are required for success. A read is sent to R replicas; the client uses the value with the highest version number.\n\nIf W + R > N, at least one node in the read set must have participated in the most recent write — guaranteeing the latest value is returned.\n\nCommon configurations:\n- **N=3, W=2, R=2**: strong consistency, tolerates 1 node failure for both reads and writes.\n- **N=3, W=1, R=3**: fast writes, strong reads, tolerates 2 node failures for writes.\n- **N=3, W=3, R=1**: durable writes, fast reads, no write tolerance for node failures.`,
    },
    {
      heading: 'Merkle Trees',
      body: `**O(log N) diff detection between replicas.**\n\nA Merkle tree is a hash tree where each leaf node is a hash of a data block, and each internal node is a hash of its children. The root hash represents the entire dataset.\n\nTo detect divergence between two replicas: exchange root hashes. If equal, the replicas are identical. If different, compare child hashes to find the diverging subtree. Recurse until the differing leaf nodes are found. Only the differing data needs to be transferred — O(log N) network round trips to locate divergence in a dataset with N leaf blocks.\n\nDynamoDB and Cassandra use Merkle trees for anti-entropy repair between replicas.`,
    },
  ],
  prevLesson: 'sdi-scaling-fundamentals',
  nextLesson: 'sdi-rate-limiter',
}
