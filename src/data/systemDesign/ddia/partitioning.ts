import type { Lesson } from '../../types'

export const partitioning: Lesson = {
  slug: 'ddia-partitioning',
  title: 'Partitioning',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 5,
  tagline: 'Key-range and hash partitioning, hot spot mitigation, local vs global secondary indexes, rebalancing strategies, and request routing — spreading data and load across nodes.',
  keyConcepts: [
    {
      label: 'Key-Range Partitioning',
      description: 'Assign continuous key ranges to partitions — like encyclopedia volumes. Enables range queries but risks hot spots on sequential keys.',
    },
    {
      label: 'Hash Partitioning',
      description: 'Hash the key to determine the partition. Distributes load evenly but destroys key ordering — range queries require scanning all partitions.',
    },
    {
      label: 'Secondary Index Partitioning',
      description: 'Local indexes scatter-gather reads across all partitions. Global indexes require distributed writes but concentrate reads to one partition.',
    },
    {
      label: 'Rebalancing & Routing',
      description: 'Moving partitions when nodes are added or removed, without downtime. Routing strategies: client-side, proxy-based, or coordinator node.',
    },
  ],
  sections: [
    {
      heading: 'Key-Range Partitioning',
      body: `**Assign continuous ranges of keys to each partition — like encyclopedia volumes.**\n\nKey-range partitioning keeps keys sorted within each partition, enabling efficient range queries (e.g., "all sensors in the past hour" if keys are \`sensorId:timestamp\`).\n\nThe risk: hot spots on monotonically increasing keys. If the key is a timestamp, all writes go to the "today" partition — one node handles 100% of writes while others sit idle. Fix: prefix the key with a hash of the sensor ID to spread writes across partitions, then reconstruct ranges at query time.`,
      visualizer: 'PartitioningVisualizer',
    },
    {
      heading: 'Hash Partitioning',
      body: `**Apply a hash function to the key; the resulting hash value determines the partition — distributing load evenly.**\n\nConsistent hashing maps keys to a ring. Each node owns a range of the ring. Node additions/removals migrate only the keys in the affected range — O(K/N) keys move, not all K keys.\n\nThe cost: range queries are impossible (hashing destroys key ordering). HBase uses key-range partitioning for range queries. Cassandra lets you declare a compound key: the first part is hashed (to determine partition), the second part is sorted within the partition (enabling range queries within a partition).`,
    },
    {
      heading: 'Hot Spots & Skewed Workloads',
      body: `**Even perfect hashing can't prevent celebrity-post hotspots — a single key that gets millions of reads/writes.**\n\nWhen a celebrity posts a tweet, all writes go to the same key. Hash partitioning puts that key on one partition — one node handles all traffic.\n\nMitigations:\n- **Key salting**: append a random 2-digit suffix to the hot key, distributing writes across 100 sub-keys. Reads must query all 100 sub-keys and merge results.\n- **Caching**: serve reads from an in-memory cache, keeping hot keys off the storage layer entirely.\n- **Application-level sharding**: detect hot keys at the application layer and apply special routing logic.`,
    },
    {
      heading: 'Secondary Indexes: Local vs Global',
      body: `**Partitioning by primary key is straightforward — but secondary indexes complicate the picture significantly.**\n\n**Local (document-partitioned) secondary index**:\n- Each partition maintains its own index covering only its own data.\n- Write: update only the local index on the partition owning the record.\n- Read: scatter-gather across all partitions, then merge results (expensive).\n\n**Global (term-partitioned) secondary index**:\n- The index itself is partitioned separately from the data.\n- Write: update the global index partition(s) for the indexed term (requires distributed write — expensive).\n- Read: go directly to the global index partition for the term — no scatter-gather.\n\nDynamoDB uses global secondary indexes; Cassandra secondary indexes are local.`,
    },
    {
      heading: 'Rebalancing Strategies',
      body: `**When nodes are added or removed, partitions must move to maintain even load — without downtime.**\n\n- **Fixed number of partitions**: create far more partitions than nodes (e.g., 1,000 partitions for 10 nodes). When a node is added, move some partitions to it. Simple but requires knowing the data size in advance to set the right number of partitions.\n- **Dynamic partitioning**: HBase splits partitions when they exceed a size threshold, merges when they shrink below. Partitions adapt to data volume automatically.\n- **Partitioning proportional to nodes**: Cassandra creates a fixed number of partitions per node. Adding nodes splits existing partitions — partition count scales with cluster size.`,
    },
    {
      heading: 'Request Routing',
      body: `**When a client wants to read or write, how does it know which node to contact? Three main approaches.**\n\n1. **Client-side routing**: the client maintains a partition-to-node mapping (e.g., from ZooKeeper or Consul) and routes directly to the correct node. Most efficient but requires each client to track cluster topology.\n2. **Proxy-based routing**: all requests go to a load balancer/proxy that knows the mapping. The proxy routes to the correct node. Simpler for clients; the proxy is a potential bottleneck.\n3. **Coordinator node**: any node can accept any request. If it doesn't own the partition, it forwards internally. Cassandra and Riak use this model — the client can talk to any node.`,
    },
  ],
  prevLesson: 'ddia-replication',
  nextLesson: 'ddia-transactions',
}
