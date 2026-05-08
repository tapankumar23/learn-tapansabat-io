import type { Lesson } from '../../types'

export const storageRetrieval: Lesson = {
  slug: 'ddia-storage-retrieval',
  title: 'Storage, Retrieval & Encoding',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 3,
  tagline: 'How databases store and find data — hash indexes, LSM-trees, B-trees, column stores — and how encoding formats (JSON, Protobuf, Avro) enable schema evolution across service versions.',
  keyConcepts: [
    {
      label: 'Log-Structured Storage (LSM-tree)',
      description: 'Writes go to an in-memory MemTable, flushed to immutable SSTables, compacted in background. Optimized for write throughput.',
    },
    {
      label: 'Update-in-Place Storage (B-tree)',
      description: 'Pages updated in place with Write-Ahead Log for crash recovery. Optimized for read performance and predictable latency.',
    },
    {
      label: 'Column-Oriented Storage',
      description: 'Store columns, not rows. Only the columns needed for a query are read — dramatically better I/O efficiency for analytics workloads.',
    },
    {
      label: 'Encoding & Schema Evolution',
      description: 'Binary formats (Protobuf, Avro, Thrift) shrink payload size and enable forward/backward compatibility between service versions.',
    },
  ],
  sections: [
    {
      heading: 'Append-Only Log + In-Memory Hashmap',
      body: `**Bitcask-style storage: every write appends to a segment file. A hash map in memory maps each key to its latest byte offset.**\n\nThe simplest durable storage engine: writes are sequential appends (fast on spinning disks and SSDs). Compaction periodically merges segments and removes overwritten values. A single hash map in RAM maps each key to its byte offset in the current segment.\n\nStrengths: sequential writes are fast, crash recovery is straightforward (rebuild the hash map from the log). Limitations: all keys must fit in RAM; range queries are impossible (the hash map has no ordering).`,
      visualizer: 'StorageRetrievalVisualizer',
    },
    {
      heading: 'Log-Structured Merge Tree',
      body: `**Writes go to an in-memory MemTable. When it fills, it is flushed to an immutable SSTable on disk. Background compaction merges SSTables level by level.**\n\nLSM-trees (used by LevelDB, RocksDB, Cassandra, HBase) achieve high write throughput by converting random writes into sequential I/O.\n\n- **MemTable**: in-memory sorted tree (often a red-black tree). Absorbs writes.\n- **SSTable**: Sorted String Table. Immutable file on disk with keys in sorted order. Enables binary search and range queries without a full hash map in RAM.\n- **Bloom filter**: probabilistic structure that quickly answers "definitely not present" — avoids unnecessary disk reads for missing keys.\n- **Compaction**: background merge that removes deleted entries and keeps the level structure balanced.`,
    },
    {
      heading: 'Update-in-Place with WAL Safety',
      body: `**B-trees update leaf pages in place. A Write-Ahead Log (WAL) is written first for crash recovery. When a page overflows, it splits.**\n\nB-trees (used by PostgreSQL, MySQL, most relational databases) organize data in a balanced tree of fixed-size pages (typically 4KB or 8KB). Reads require O(log n) page fetches. Writes update the page in place after recording the operation in the WAL for durability.\n\nStrengths: predictable read performance, strong support for range queries, well-understood crash recovery semantics. Weaknesses: random I/O writes are slower than sequential appends, write amplification (each write may update multiple pages and the WAL).`,
    },
    {
      heading: 'Amplification Trade-offs',
      body: `**Neither structure dominates. The best choice depends on your workload: write-heavy favors LSM; read-heavy favors B-trees.**\n\n| | LSM-tree | B-tree |\n|---|---|---|\n| Write throughput | High (sequential) | Lower (random) |\n| Read latency | Higher (multiple SSTables) | Lower (one tree) |\n| Space efficiency | Better (compaction removes tombstones) | Can have fragmentation |\n| Range queries | Good (SSTables sorted) | Good (B-tree ordered) |\n\nWrite amplification is a concern for both: LSM compaction re-writes data repeatedly; B-trees write to WAL and the page. For SSDs, write amplification affects lifespan.`,
    },
    {
      heading: 'Transactional vs Analytical Workloads',
      body: `**OLTP handles many small reads/writes for users. OLAP runs large aggregations over historical data for analysts.**\n\n- **OLTP** (Online Transaction Processing): customer-facing, low latency, high concurrency, random access, mostly indexed lookups. PostgreSQL, MySQL, DynamoDB.\n- **OLAP** (Online Analytical Processing): analytics, high throughput scans, aggregations over billions of rows, few concurrent queries. Redshift, BigQuery, Snowflake.\n\nData Warehouses extract, transform, and load from OLTP systems into a star or snowflake schema optimized for analytical queries. The separation prevents analytical scans from degrading OLTP latency.`,
    },
    {
      heading: 'Store Columns, Not Rows',
      body: `**Column stores read only the columns needed for a query, enabling much better I/O efficiency for analytics. Run-length encoding compresses repeated values dramatically.**\n\nA row store reads an entire row to access one column. A column store stores all values of a column together — a query that touches 3 of 100 columns reads only 3% of the data.\n\nColumn compression is highly effective: a column of \`country_code\` with values like (US, US, US, GB, GB, US) run-length encodes to just a few integers. Bitmap indexes on low-cardinality columns enable fast AND/OR operations without decompression.`,
    },
    {
      heading: 'Pre-Aggregated Analytics',
      body: `**An OLAP cube pre-computes aggregates along multiple dimensions. Materialized views cache query results and must be refreshed when underlying data changes.**\n\nFor fixed analytical queries (e.g., sales by region by month by product), an OLAP cube pre-computes every cell at load time. Query time is microseconds. The cost: cube size grows exponentially with dimensions; the schema must be known at build time.\n\nMaterialized views cache the result of a query as a physical table. They trade storage and refresh cost for query speed. Useful for dashboards with predictable access patterns.`,
    },
    {
      heading: 'Multi-Column, Full-Text, and In-Memory',
      body: `**Compound indexes, Levenshtein automata for fuzzy search, and in-memory databases each optimize for specific access patterns.**\n\n- **Compound indexes**: cover queries on multiple columns together (e.g., latitude + longitude for geospatial queries).\n- **Full-text search**: Lucene uses inverted indexes (term → list of document IDs). Fuzzy matching uses Levenshtein automata to find terms within edit distance k.\n- **In-memory databases**: VoltDB, Redis, Memcached. Not faster because RAM is faster than disk; faster because they avoid the overhead of encoding/decoding data to and from disk-safe formats. Durability via WAL snapshots or replication.`,
    },
    {
      heading: 'JSON, Thrift, Protobuf, Avro',
      body: `**Binary formats shrink payload size and enable schema evolution. The choice affects forward/backward compatibility between service versions.**\n\n- **JSON/XML**: human-readable, no schema enforcement, large payloads, ambiguous types (no distinction between integer and float).\n- **Thrift/Protobuf**: binary, field tags allow forward/backward compatibility (unknown fields are ignored; missing fields use defaults). Schema required by both reader and writer.\n- **Avro**: schema embedded in or alongside data. Writer's schema and reader's schema can differ; Avro resolves differences. No field tags — field order in schema determines encoding. Excellent for Hadoop and Kafka where schema evolution matters.`,
    },
    {
      heading: 'Databases, Services, Message Passing',
      body: `**Encoded data flows between processes in three major modes. Each has different compatibility requirements, failure modes, and deployment patterns.**\n\n- **Databases**: writer and reader can be different versions of the same application. Schema evolution must support both old and new code reading old and new data simultaneously.\n- **REST/RPC services**: client and server are often deployed independently. The server must support multiple client versions; the client must tolerate new fields from a newer server.\n- **Message queues** (Kafka, SQS): publisher and subscriber are fully decoupled in time. Messages may be stored for weeks and consumed by many different subscribers at different versions — schema evolution is critical.`,
    },
  ],
  prevLesson: 'ddia-data-models',
  nextLesson: 'ddia-replication',
}
