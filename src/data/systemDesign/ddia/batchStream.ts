import type { Lesson } from '../../types'

export const batchStream: Lesson = {
  slug: 'ddia-batch-stream',
  title: 'Batch, Stream & Future',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 8,
  tagline: 'MapReduce, dataflow engines (Spark/Flink), Kafka\'s partitioned log, CDC, event sourcing, Lambda vs Kappa architecture, and exactly-once semantics.',
  keyConcepts: [
    {
      label: 'MapReduce & Dataflow Engines',
      description: 'MapReduce materializes intermediate results to disk between stages. Spark and Flink use in-memory operator DAGs — dramatically faster for iterative workloads.',
    },
    {
      label: 'Partitioned Logs (Kafka)',
      description: 'An append-only, ordered log that consumers read at their own pace. Decouples producers from consumers in time; enables replay for new consumers.',
    },
    {
      label: 'Change Data Capture & Event Sourcing',
      description: 'CDC taps the database WAL to stream changes to derived systems. Event sourcing stores business events as the source of truth; state is derived by replay.',
    },
    {
      label: 'Lambda vs Kappa Architecture',
      description: 'Lambda runs batch and stream layers in parallel. Kappa uses only a stream processing layer with a replayable log — simpler but requires the log to be durable enough.',
    },
  ],
  sections: [
    {
      heading: 'Unix Philosophy → MapReduce',
      body: `**Unix pipes compose simple tools into powerful pipelines. MapReduce extends the same philosophy to datasets that don't fit on one machine.**\n\nUnix tools (\`sort\`, \`grep\`, \`awk\`, \`uniq\`) read from stdin and write to stdout — composable, stateless, and parallelizable. MapReduce applies this to distributed data: map functions transform records, shuffle routes records by key to reducers, reduce functions aggregate.\n\nThe key insight: by formalizing the interface (key-value pairs), MapReduce enables automatic parallelization, fault tolerance (re-run failed tasks from the materialized shuffle), and location-aware scheduling (run map tasks on the node that stores the data).`,
      visualizer: 'BatchStreamVisualizer',
    },
    {
      heading: 'MapReduce Internals',
      body: `**Map phase emits (key, value) pairs. Shuffle routes pairs to the correct reducer by key. Reduce phase aggregates values for each key.**\n\nFault tolerance is achieved by materializing intermediate results: map output is written to disk before the shuffle. If a reducer fails, re-read the map output. If a mapper fails, re-run that mapper from the input split (HDFS blocks are replicated, so re-running is always possible).\n\nThe cost of materialization: latency. A chained set of MapReduce jobs must fully complete each stage before the next begins — all intermediate data is written to and read from HDFS. For iterative algorithms (PageRank, k-means), this is prohibitively slow.`,
    },
    {
      heading: 'MapReduce Join Strategies',
      body: `**Three strategies trade off between shuffle cost, memory usage, and pre-processing.**\n\n1. **Sort-merge join (reduce-side join)**: send both datasets through the shuffle keyed by the join key. Reducers receive all records for a key from both datasets and perform the join. Works for any dataset size but requires a full shuffle of both datasets.\n2. **Broadcast hash join (map-side join)**: if one dataset is small enough to fit in memory, broadcast it to all mappers. Each mapper loads the small dataset into a hash table and joins locally. No shuffle needed.\n3. **Partitioned hash join**: if both datasets are partitioned by the same key, each mapper can join its local partition. Requires pre-partitioned input.`,
    },
    {
      heading: 'Graph & Iterative Processing (Pregel)',
      body: `**Pregel's Bulk Synchronous Parallel model: nodes exchange messages each superstep until convergence.**\n\nIterative graph algorithms (PageRank, shortest paths, connected components) require many passes over the data. MapReduce handles each iteration as a separate job — expensive due to HDFS materialization between jobs.\n\nPreegel (and Apache Giraph) keep the graph in memory across iterations. Each vertex has state and sends messages to neighboring vertices each superstep. Vertices that receive no messages become inactive. The algorithm terminates when all vertices are inactive. Spark GraphX and Flink's Gelly provide similar APIs.`,
    },
    {
      heading: 'Output of Batch Workflows',
      body: `**Batch jobs build the derived datasets that power production systems — not just reports.**\n\nBatch output is not just analytics dashboards. MapReduce and Spark jobs build:\n- **Search indexes**: Lucene index files built in batch and swapped into production.\n- **ML model training**: feature engineering and model fitting over historical data.\n- **Precomputed recommendations**: user-product affinity matrices computed nightly.\n- **Derived database views**: aggregated summaries written to a separate read-optimized store.\n\nThe batch job is the write path; the derived dataset is the read path. Keeping the two separate enables independent scaling.`,
    },
    {
      heading: 'Dataflow Engines (Spark / Flink)',
      body: `**Operator DAGs replace the two-stage map/reduce split. Data flows in-memory between operators — dramatically faster for multi-stage pipelines.**\n\nSpark and Flink express computations as directed acyclic graphs of operators. Data flows between operators in memory — no HDFS materialization between stages unless the user explicitly checkpoints. Iterative algorithms loop over the same DAG without re-reading input.\n\nFault tolerance in Spark: lineage-based recovery. If a partition is lost, recompute it from its ancestors in the DAG (no need for full data replication). Flink uses asynchronous Chandy-Lamport snapshots for fault tolerance in streaming mode.`,
    },
    {
      heading: 'Partitioned Logs (Kafka)',
      body: `**A log is an append-only, ordered sequence of records. Consumers track their own offset — enabling independent replay.**\n\nKafka's key properties:\n- **Partitioned**: a topic is split into partitions for parallelism. Each partition is an ordered log; ordering is guaranteed within a partition, not across partitions.\n- **Consumer groups**: multiple consumers in a group each own a subset of partitions — parallel consumption without double-processing.\n- **Durability**: messages are written to disk and replicated. Consumers can replay from any offset — the log is the source of truth.\n- **Retention**: messages are retained for a configurable period (hours to weeks) regardless of consumer progress.`,
    },
    {
      heading: 'Keeping Systems in Sync',
      body: `**Dual-write: writing to two systems independently creates a race condition. If one write fails, the systems diverge.**\n\nThe problem: you need to update a database and an Elasticsearch index. Writing to both independently fails atomically — if the DB write succeeds and the ES write fails, they're out of sync permanently.\n\nSolutions:\n- **CDC (Change Data Capture)**: write only to the DB; the CDC process reads the WAL and propagates changes to ES. The DB is the source of truth; ES is a derived view.\n- **Two-phase commit**: coordinate both writes atomically. Heavy-weight but correct.\n- **Saga pattern**: model the write as a series of local transactions with compensating transactions for rollback.`,
    },
    {
      heading: 'Change Data Capture (CDC)',
      body: `**CDC taps into the database write-ahead log to stream every INSERT, UPDATE, and DELETE to downstream systems.**\n\nCDC tools (Debezium, Maxwell, Databus) connect to the database replication log and emit a stream of change events. Downstream systems (search indexes, caches, data warehouses, other microservices) consume this stream and maintain their own derived views.\n\nThe database remains the single source of truth. All derived systems are eventually consistent replicas. New downstream systems can bootstrap from a snapshot + the CDC log from the snapshot time — the log enables complete replay.`,
    },
    {
      heading: 'Event Sourcing',
      body: `**Store business events as the source of truth. Current state is derived by replay — enabling full audit history and temporal queries.**\n\nEvent sourcing stores \`OrderPlaced\`, \`PaymentReceived\`, \`OrderShipped\` events — not the current order row. Current state is the fold (reduce) of all events for an aggregate. Projections materialize commonly queried views.\n\nBenefits: full audit log, temporal queries ("what was the state at time T?"), and event-driven integration. Cost: eventual consistency in projections, replay time for large event histories (mitigated by snapshots).`,
    },
    {
      heading: 'Stream Processing Joins',
      body: `**Three join types for streaming data — different latency, state, and ordering requirements.**\n\n1. **Stream-stream join**: join two streams with a time window. State: all events in the window for both streams. Example: join click events with impression events within 1 hour.\n2. **Stream-table join (stream enrichment)**: look up a slow-changing table in a fast stream. State: the full table in memory. Example: enrich user events with user profile data.\n3. **Table-table join (materialized view maintenance)**: both inputs change slowly; maintain the join result as a materialized view. Updates to either table trigger incremental view maintenance.`,
    },
    {
      heading: 'Lambda vs Kappa Architecture',
      body: `**Two approaches to handling both historical and real-time data in the same system.**\n\n**Lambda**: run a batch layer (high latency, high accuracy) and a speed layer (low latency, approximate) in parallel. The serving layer merges results from both. Complexity: maintaining two codebases with the same business logic.\n\n**Kappa**: use only a stream processing layer with a replayable log (Kafka). For reprocessing, spin up a new job from offset 0 of the log, let it catch up, then swap it in. Simpler — one codebase. Requires the log to retain data long enough for reprocessing (potentially terabytes).`,
    },
    {
      heading: 'Exactly-Once Semantics',
      body: `**Delivery guarantees in distributed systems — and how to achieve exactly-once despite failures.**\n\n- **At-most-once**: send and forget. Message may be lost on failure. Acceptable for metrics/logs.\n- **At-least-once**: retry until acknowledged. Message may be delivered multiple times. Consumer must be idempotent.\n- **Exactly-once**: the message is processed exactly once even if delivered multiple times. Achieved via: idempotent consumer + deduplication, transactional producers (Kafka transactions), or two-phase commit between the message broker and the consumer's database.\n\nKafka's exactly-once producer: atomic write across partitions with a producer epoch to prevent zombie producers from writing duplicate messages.`,
    },
    {
      heading: 'The Future: Unbundling Databases',
      body: `**Decompose the monolithic database into specialized components wired together by a durable log.**\n\nKleppmann's thesis: a database is a collection of features — query engine, index, WAL, MVCC, optimizer. Each can be replaced with a specialized system that does one thing better.\n\nThe durable log (Kafka) replaces the WAL as the integration point. Each specialized system subscribes to the log and maintains its own derived view: Elasticsearch for search, Redis for caching, Flink for stream processing. This is the "database inside-out" — the log is the source of truth, everything else is a materialized view.`,
    },
    {
      heading: 'Doing the Right Thing',
      body: `**The systems we build affect real people. Data systems can amplify biases and erode privacy.**\n\nKleppmann closes DDIA with a call for ethical awareness in data system design. Predictive analytics and ML models trained on biased historical data can systematically disadvantage groups. Feedback loops amplify initial biases. Mass surveillance is enabled by the same distributed data collection systems that power legitimate applications.\n\nEngineers who build data systems must consider the social consequences of their designs — not just the technical ones. Privacy by design, data minimization, and transparency are engineering choices, not just policy choices.`,
    },
  ],
  prevLesson: 'ddia-distributed-problems',
  nextLesson: 'ddia-reliability-scalability',
}
