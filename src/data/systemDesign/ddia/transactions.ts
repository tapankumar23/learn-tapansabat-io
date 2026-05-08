import type { Lesson } from '../../types'

export const transactions: Lesson = {
  slug: 'ddia-transactions',
  title: 'Transactions',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 6,
  tagline: 'ACID properties, isolation levels from Read Committed to Serializable, lost updates, write skew, and the three mechanisms for achieving serializability.',
  keyConcepts: [
    {
      label: 'ACID',
      description: 'Atomicity (all-or-nothing), Consistency (invariants preserved), Isolation (concurrent transactions appear sequential), Durability (committed data survives crashes).',
    },
    {
      label: 'Isolation Levels',
      description: 'Read Committed prevents dirty reads. Snapshot Isolation (MVCC) prevents read skew. Serializable prevents all anomalies — at a performance cost.',
    },
    {
      label: 'Lost Updates & Write Skew',
      description: 'Lost update: two transactions read-modify-write the same object concurrently. Write skew: each individual write is valid but together they violate an invariant.',
    },
    {
      label: 'Serializability',
      description: 'Three implementations: actual serial execution, two-phase locking (pessimistic), and Serializable Snapshot Isolation (optimistic, abort on conflict detection).',
    },
  ],
  sections: [
    {
      heading: 'ACID Properties',
      body: `**Transactions promise four guarantees. Together they let you treat a group of reads and writes as one logical unit.**\n\n- **Atomicity**: if any write in the transaction fails, all writes are rolled back. Either the whole transaction commits or none of it does — no partial state is visible.\n- **Consistency**: the database starts in a valid state and ends in a valid state. Invariants (e.g., account balance >= 0, total debits = total credits) are preserved. (This is mostly an application-level concern, not a DB guarantee.)\n- **Isolation**: concurrently executing transactions are isolated from each other — the result is as if they ran serially.\n- **Durability**: once a transaction commits, its data is safe — even if the power fails. Achieved via write-ahead logs and replication.`,
      visualizer: 'TransactionsVisualizer',
    },
    {
      heading: 'Single-Object vs Multi-Object Operations',
      body: `**Some guarantees apply within a single object. Multi-object transactions are needed when multiple records must be updated atomically.**\n\nSingle-object atomicity (e.g., atomic compare-and-set on one row) is available in almost all databases. Multi-object transactions — updating a bank account debit and a beneficiary credit atomically — require a distributed transaction or at least a multi-row transaction.\n\nMany NoSQL databases abandoned multi-object transactions for scalability. The application must handle partial failures explicitly: idempotent retries, sagas, or compensating transactions.`,
    },
    {
      heading: 'Weak Isolation: Read Committed',
      body: `**The most common baseline. Prevents dirty reads and dirty writes, but allows read skew.**\n\n- **No dirty reads**: you only see data that has been committed. You never see an in-progress write from another transaction.\n- **No dirty writes**: if two transactions try to update the same object, the second must wait for the first to commit or abort — it cannot overwrite an in-progress write.\n\nRead Committed does not prevent **read skew** (non-repeatable reads): if you read the same row twice in a transaction and another transaction commits between the reads, you may see two different values. For most use cases, this is acceptable. For backups or long-running analytics, it is not.`,
    },
    {
      heading: 'Snapshot Isolation / MVCC',
      body: `**Multi-Version Concurrency Control: each transaction sees a frozen snapshot from its start time. Readers never block writers; writers never block readers.**\n\nThe database keeps multiple versions of each row. Each transaction is assigned a transaction ID at start time. Reads see the latest committed version with a transaction ID less than their own — the snapshot at their start time.\n\nSnap Isolation is implemented in PostgreSQL, MySQL (InnoDB), Oracle, SQL Server (as "Snapshot Isolation"). It prevents read skew and is much more performant than two-phase locking because readers never block.`,
    },
    {
      heading: 'Isolation Levels Ladder',
      body: `**Each level trades performance for correctness. Higher levels prevent more anomalies but cost more.**\n\n| Level | Dirty Read | Non-Repeatable Read | Phantom Read |\n|---|---|---|---|\n| Read Uncommitted | Possible | Possible | Possible |\n| Read Committed | Prevented | Possible | Possible |\n| Repeatable Read | Prevented | Prevented | Possible |\n| Serializable | Prevented | Prevented | Prevented |\n\nSQL standard defines these levels, but implementations vary. PostgreSQL's "Repeatable Read" actually prevents phantoms too (it's snapshot isolation). Most applications run at Read Committed and handle the remaining anomalies in application logic.`,
    },
    {
      heading: 'Preventing Lost Updates',
      body: `**A lost update happens when two transactions read-modify-write the same object concurrently — the second write overwrites the first without seeing it.**\n\nExample: two users increment a counter simultaneously. Both read 10, both write 11 — the counter ends up at 11 instead of 12.\n\nSolutions:\n- **Atomic operations**: \`UPDATE counter SET value = value + 1\` — the database performs the read-modify-write atomically.\n- **Explicit locking**: \`SELECT ... FOR UPDATE\` — lock the row before reading, preventing concurrent reads.\n- **Compare-and-set**: update only if the current value matches what was read. Retry if it doesn't.\n- **Conflict detection in SSI**: Serializable Snapshot Isolation detects lost updates automatically.`,
    },
    {
      heading: 'Write Skew & Phantoms',
      body: `**Write skew: each transaction's write is individually valid, but together they violate a constraint.**\n\nClassic example: two doctors both check "is anyone else on call?" — both see one doctor on call (the other). Both conclude it's safe to go off call. Both update. Now zero doctors are on call — violating the constraint that at least one must always be on call.\n\nEach individual write was valid. The problem is the read-write cycle: each transaction read a premise that was invalidated by the other's write. Snapshot Isolation does not prevent this. Only Serializable isolation does.\n\n**Phantoms**: a transaction reads rows matching a condition. Another transaction inserts a new row matching that condition. The first transaction's read is now stale. Predicate locks or SSI's anti-dependency detection prevent phantoms.`,
    },
    {
      heading: 'Serializability',
      body: `**The strongest isolation level. The outcome is equivalent to running all transactions one at a time in some serial order.**\n\nThree implementation strategies:\n\n1. **Actual serial execution**: run transactions one at a time on a single thread (Redis, VoltDB, H-Store). Works if transactions are short and data fits in RAM — eliminates all concurrency overhead.\n2. **Two-Phase Locking (2PL)**: pessimistic. Shared locks for reads, exclusive locks for writes. Expanding phase acquires locks; shrinking phase releases them. Prevents all anomalies but causes deadlocks and high contention.\n3. **Serializable Snapshot Isolation (SSI)**: optimistic. Transactions proceed without blocking. On commit, the database detects and aborts transactions that would have created a non-serializable execution. Higher throughput than 2PL when contention is low.`,
    },
  ],
  prevLesson: 'ddia-partitioning',
  nextLesson: 'ddia-distributed-problems',
}
