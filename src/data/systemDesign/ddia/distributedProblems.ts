import type { Lesson } from '../../types'

export const distributedProblems: Lesson = {
  slug: 'ddia-distributed-problems',
  title: 'Distributed Problems & Consensus',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 7,
  tagline: 'Partial failures, unreliable clocks, process pauses, linearizability, the CAP theorem, and how consensus algorithms (Raft, ZooKeeper) provide reliable coordination.',
  keyConcepts: [
    {
      label: 'Partial Failures',
      description: 'In distributed systems, some nodes may crash or networks may drop packets while others continue — unlike single-machine programs that either work or crash entirely.',
    },
    {
      label: 'Unreliable Clocks',
      description: 'Each machine has its own quartz clock that drifts. NTP can sync them but only approximately. You cannot use timestamps to determine causality in distributed systems.',
    },
    {
      label: 'Linearizability',
      description: 'Makes a distributed system behave as if there is a single up-to-date copy of the data. Once a write completes, all subsequent reads must see the new value.',
    },
    {
      label: 'Consensus',
      description: 'A set of nodes agree on a single value despite node failures. Consensus solves leader election, atomic broadcast, and distributed locks — the foundation of coordination services.',
    },
  ],
  sections: [
    {
      heading: 'Partial Failures',
      body: `**In distributed systems, some nodes may crash or networks may drop packets while others continue working.**\n\nIn a single-machine program, a fault usually crashes the whole process — there's no ambiguity. In a distributed system, you may send a request to another node and not know whether it was received, processed, or lost. The response may be lost. The node may be slow. The network may have a partition.\n\nThis is the fundamental challenge of distributed computing: building reliable systems from unreliable components. The solution is not to eliminate faults but to tolerate them — through timeouts, retries, idempotency, replication, and consensus.`,
      visualizer: 'DistributedProblemsVisualizer',
    },
    {
      heading: 'Byzantine Faults & System Models',
      body: `**Not all faults are simple crashes. Byzantine nodes can send contradictory, malicious, or arbitrary messages.**\n\nSystem models define what faults a distributed algorithm must tolerate:\n- **Crash-stop**: a node either works correctly or crashes and stops permanently.\n- **Crash-recovery**: nodes may crash and restart, recovering their durable state. The most common model.\n- **Byzantine**: nodes may behave arbitrarily — sending incorrect data, lying about their state. Required for public blockchains and safety-critical systems.\n\nMost datacenter systems assume crash-recovery with reliable message delivery (but arbitrary delays). Byzantine fault tolerance adds significant overhead and is rarely needed in trusted environments.`,
    },
    {
      heading: 'Unreliable Clocks',
      body: `**Each machine has its own quartz clock that drifts. NTP can sync them but only approximately.**\n\nClock drift means timestamps cannot be used to determine the order of events across machines. NTP synchronization is accurate to tens of milliseconds in good conditions, hundreds in poor conditions. GPS clocks achieve microsecond accuracy but are expensive.\n\n**Logical clocks** (Lamport timestamps, vector clocks) track causal ordering without physical time. Event A happened before B if A's clock value is less than B's. This is sufficient for ordering events in most distributed algorithms.\n\n**Spanner** achieves external consistency using TrueTime — GPS and atomic clocks with explicit uncertainty bounds. Spanner waits out the uncertainty interval before committing.`,
    },
    {
      heading: 'Logical Clocks',
      body: `**Instead of physical time, logical clocks track causal ordering. Lamport timestamps give a total order; vector clocks capture causality.**\n\n- **Lamport timestamps**: each node increments a counter on every event. When sending a message, include the counter. The receiver takes \`max(local, received) + 1\`. This gives a total order consistent with causality — but cannot detect concurrent events.\n- **Vector clocks**: each node maintains a vector of counters, one per node. On every event, increment your own counter. When sending, include the full vector. The receiver takes the element-wise max. Two events are concurrent if neither vector dominates the other.\n\nVector clocks are used by Dynamo-style databases (Riak, Voldemort) to detect conflicting concurrent writes.`,
    },
    {
      heading: 'Process Pauses',
      body: `**A GC stop-the-world pause can last seconds. During that time, leases expire and the process doesn't know it's "dead."**\n\nA process can be paused by the OS scheduler, a stop-the-world GC (especially in Java), a page fault, or a virtualization hypervisor. During this time, the process doesn't know time is passing. Leases it holds may have expired; other nodes may have elected a new leader.\n\nThis is why distributed systems cannot rely on timeouts alone for correctness. A process that resumes after a long pause must not assume it still holds locks or is still the leader. Safety requires checking with the coordination service after resuming.`,
    },
    {
      heading: 'Ordering & Causality',
      body: `**Causality imposes a partial order on events. Understanding causality lets you choose the right consistency model for your use case.**\n\nCausal consistency is weaker than linearizability but stronger than eventual consistency. It guarantees that causally related events are seen in the same order by all nodes — if you see a reply, you've also seen the question.\n\nCausal consistency can be implemented efficiently (without consensus) and tolerates network partitions — unlike linearizability. For many applications (social feeds, collaborative documents), causal consistency is sufficient.`,
    },
    {
      heading: 'Linearizable Systems',
      body: `**Linearizability makes a distributed system behave as if there is a single up-to-date copy of the data.**\n\nA linearizable system guarantees: once a write completes, all subsequent reads (by any client) must return the written value or a later value. Reads see a consistent snapshot that reflects all completed writes.\n\nLinearizability requires coordination: when a write is in flight, concurrent reads must either wait or be blocked until the write is visible. This is why linearizable systems cannot be partition-tolerant in the CAP sense — during a partition, they must stop accepting writes to maintain the guarantee.`,
    },
    {
      heading: 'Linearizability vs Serializability & CAP',
      body: `**These terms are often confused. Linearizability is about single-object real-time ordering; serializability is about multi-object transaction isolation.**\n\n- **Serializability**: a property of transactions — concurrent transactions produce the same result as some serial execution. Says nothing about real-time ordering.\n- **Linearizability**: a property of individual read/write operations — they appear to execute instantaneously at some point between their invocation and completion. Says nothing about transactions.\n- **Strict serializability**: both. This is what most people intuitively want.\n\n**CAP theorem**: in the presence of a network partition, a system can be either Consistent (linearizable) or Available, not both. In practice, partition tolerance is not optional — choose between CP and AP systems based on your consistency requirements.`,
    },
    {
      heading: 'Consensus',
      body: `**Consensus lets a set of nodes agree on a single value despite node failures. It is the foundation of leader election, atomic broadcast, and distributed locks.**\n\nConsensus must satisfy: **agreement** (all non-faulty nodes decide the same value), **validity** (the decided value was proposed by some node), **termination** (every non-faulty node eventually decides).\n\nFLP impossibility: no deterministic consensus algorithm can guarantee termination in an asynchronous network with even one crash fault. In practice, algorithms like Raft and Paxos use timeouts and randomization to achieve consensus with high probability.\n\n**Raft**: leader election + log replication. The leader receives all writes and replicates to followers. If the leader fails, a new election is triggered. Raft guarantees that the elected leader has the most complete log.`,
    },
    {
      heading: 'Total Order Broadcast & ZooKeeper',
      body: `**Total order broadcast, consensus, and atomic broadcast are equivalent problems. ZooKeeper implements them for distributed coordination.**\n\nTotal order broadcast delivers messages to all nodes in the same order. It is equivalent to consensus: if you can solve TOB, you can solve consensus (propose a value, deliver to all, the first delivery is the decision).\n\nZooKeeper provides: linearizable writes (via Zab, a TOB protocol), ordered reads from the same ZooKeeper node, watch notifications for change events. Applications use ZooKeeper for: leader election (the node that successfully creates an ephemeral znode is the leader), distributed locks, service discovery, and cluster membership management.`,
    },
  ],
  prevLesson: 'ddia-transactions',
  nextLesson: 'ddia-batch-stream',
}
