import type { Lesson } from '../../types'

export const financialSystems: Lesson = {
  slug: 'sdi-financial-systems',
  title: 'Financial Systems',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 9,
  tagline: 'Hotel reservation race conditions, payment processing with double-entry bookkeeping, digital wallet saga patterns, and stock exchange matching engines with the LMAX Disruptor.',
  keyConcepts: [
    {
      label: 'Race Conditions & Optimistic Locking',
      description: 'Concurrent reservations require either pessimistic locking (SELECT FOR UPDATE) or optimistic locking (version column) to prevent double-booking.',
    },
    {
      label: 'Double-Entry Bookkeeping',
      description: 'Every financial transaction debits one account and credits another by the same amount. The total of all balances always sums to zero — a built-in consistency check.',
    },
    {
      label: 'Saga Pattern',
      description: 'A long-running transaction implemented as a sequence of local transactions, each publishing an event that triggers the next. Compensating transactions handle failures.',
    },
    {
      label: 'Order Book & Matching Engine',
      description: 'The order book stores all open buy/sell orders. The matching engine pairs compatible orders in price-time priority. LMAX Disruptor achieves microsecond latency via a lock-free ring buffer.',
    },
  ],
  sections: [
    {
      heading: 'Hotel Reservation',
      body: `**Race conditions, optimistic locking, idempotency.**\n\nThe core problem: two users simultaneously book the last available room. Both check availability (1 room), both see it available, both book — double booking.\n\nSolutions:\n1. **Pessimistic locking**: \`SELECT ... FOR UPDATE\` locks the room row. Second transaction blocks until first commits. Correct but reduces throughput.\n2. **Optimistic locking**: add a \`version\` column. First transaction updates and increments version. Second transaction's update fails if version has changed — it retries with fresh availability data.\n3. **Database constraint**: unique constraint on (room_id, date, status='booked') — let the DB enforce the invariant.\n\n**Idempotency**: a user retrying a booking must not double-charge. Include a client-generated \`idempotency_key\`; the server stores and deduplicates on this key.`,
      visualizer: 'FinancialSystemsVisualizer',
    },
    {
      heading: 'Payment System',
      body: `**Pay-in flow, double-entry bookkeeping, reconciliation.**\n\nPayment flows:\n- **Pay-in**: user's card is charged. Funds move from the user's bank to the platform's wallet.\n- **Pay-out**: platform sends funds to the merchant's bank account.\n\n**Double-entry bookkeeping**: every transaction creates two journal entries — a debit and a credit of equal amount. The sum of all account balances is always zero. This provides a built-in audit trail and consistency check.\n\n**Reconciliation**: periodically compare the platform's internal ledger with statements from payment processors (Stripe, Braintree). Discrepancies trigger investigation. Idempotent retry keys prevent double payments when retrying failed transactions.`,
    },
    {
      heading: 'Digital Wallet',
      body: `**Event sourcing, 2-phase commit, saga pattern.**\n\nA digital wallet transfers money between two accounts atomically. The challenge: the two accounts may be in different databases or microservices.\n\n**2-Phase Commit (2PC)**: coordinator asks all participants to prepare, then commits if all agree. Correct but slow and not partition-tolerant.\n\n**Saga pattern**: model the transfer as a sequence of local transactions. Debit sender → publish event → credit receiver → publish event. If receiver credit fails, a compensating transaction credits the sender back. Each step is idempotent and can be retried.\n\n**Event sourcing**: store every balance change as an event (TransferInitiated, SenderDebited, ReceiverCredited). Current balance is derived by replaying events — full audit trail, temporal queries, easy rollback.`,
    },
    {
      heading: 'Stock Exchange',
      body: `**Order book, matching engine, LMAX Disruptor ring buffer.**\n\n**Order book**: a sorted data structure of all open buy orders (bids, descending by price) and sell orders (asks, ascending by price). New orders are matched against the order book in price-time priority: highest bid matches lowest ask if bid >= ask.\n\n**Matching engine**: processes orders sequentially — no concurrency within the matching engine. This serialization avoids complex locking. Orders arrive via a sequencer that assigns a global sequence number.\n\n**LMAX Disruptor**: a lock-free ring buffer that allows the sequencer to publish orders to the matching engine without locks. Consumers (matching engine, risk checks, market data feed) read from the same ring buffer independently. Achieves sub-microsecond latency by eliminating lock contention and cache misses.`,
    },
  ],
  prevLesson: 'sdi-data-pipelines',
  nextLesson: 'sdi-interview-foundations',
}
