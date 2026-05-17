import type { Lesson } from '../../types'

export const architecturalPatterns: Lesson = {
  slug: 'ddd-architectural-patterns',
  title: 'Architectural Patterns',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 4,
  tagline: 'Hexagonal architecture (ports and adapters), CQRS write/read model separation, event sourcing with append-only logs, snapshots for replay performance, and combining all three.',
  keyConcepts: [
    {
      label: 'Hexagonal Architecture',
      description: 'Domain at the center, adapters around it. Ports (interfaces) define what the domain needs; adapters implement the interfaces with real technology. Domain is independent of frameworks.',
    },
    {
      label: 'CQRS',
      description: 'Command Query Responsibility Segregation: writes and reads use separate models. Commands optimize for correctness; queries optimize for latency and projection shape.',
    },
    {
      label: 'Event Sourcing',
      description: 'Store events (facts), not current state (rows). Current state is derived by replaying events. Full audit history, temporal queries, and event-driven integration are natural.',
    },
    {
      label: 'Snapshots',
      description: 'Checkpoints in an event stream that capture state at a point in time. Subsequent replays start from the snapshot, dramatically reducing replay time for long-lived aggregates.',
    },
  ],
  sections: [
    {
      heading: 'Hexagonal Architecture Overview',
      body: `**Domain at center, adapters around it.**\n\nHexagonal architecture (Alistair Cockburn, 2005) — also called "Ports and Adapters" — places the domain model at the center. The domain has no dependencies on infrastructure (databases, HTTP, message queues, UI frameworks).\n\n**Ports**: interfaces defined by the domain that specify what capabilities it needs. \`OrderRepository\` is a port — the domain says "I need to be able to find and save orders".\n\n**Adapters**: implementations of those interfaces using real technology. \`PostgresOrderRepository\` is an adapter — it implements \`OrderRepository\` using PostgreSQL. \`InMemoryOrderRepository\` is another adapter — used in tests.\n\nKeep the domain independent from frameworks and infrastructure details.`,
      visualizer: 'ArchitecturalPatternsVisualizer',
    },
    {
      heading: 'Ports (Interfaces)',
      body: `**Domain contracts.**\n\nPorts are the interfaces through which the domain interacts with the outside world. There are two types:\n\n- **Primary ports (driving ports)**: interfaces through which external actors (HTTP requests, CLI, UI) drive the domain. Example: \`PlaceOrderUseCase\` interface implemented by a use case class.\n- **Secondary ports (driven ports)**: interfaces the domain uses to interact with infrastructure. Example: \`OrderRepository\`, \`PaymentGateway\`, \`EmailSender\`.\n\nPorts define required capabilities while hiding implementation technology. The domain only sees the interfaces — it never imports a database driver, HTTP client, or messaging library.`,
    },
    {
      heading: 'Adapters (Implementations)',
      body: `**Swap DB adapters safely.**\n\nAdapters implement the ports defined by the domain:\n\n- \`RestOrderController\` → implements the primary port (handles HTTP requests, calls the use case)\n- \`PostgresOrderRepository\` → implements the secondary port \`OrderRepository\`\n- \`KafkaOrderEventPublisher\` → implements \`DomainEventPublisher\`\n\nTo swap from PostgreSQL to DynamoDB: write a new \`DynamoDbOrderRepository\` adapter. The domain, use cases, and all tests that use the \`InMemoryOrderRepository\` adapter are untouched.\n\nAdapters are replaceable; domain behavior remains unchanged.`,
    },
    {
      heading: 'CQRS Split',
      body: `**Command side and query side.**\n\nCommand Query Responsibility Segregation (CQRS) separates write operations (commands) from read operations (queries):\n\n- **Command model** (write side): domain model with aggregates, invariant enforcement, and event generation. Optimized for correctness. Accepts commands, validates them, updates state, emits events.\n- **Query model** (read side): denormalized projections optimized for specific query shapes. Accepts queries, returns data. No business logic — just data retrieval.\n\nWrites optimize correctness; reads optimize latency and projection shape. The two models can use different databases — commands write to PostgreSQL; queries read from Elasticsearch or a pre-computed Redis hash.`,
    },
    {
      heading: 'CQRS Event Flow',
      body: `**Projection updates read model.**\n\nThe CQRS event flow:\n\n1. Client sends a command (\`PlaceOrder\`) to the command handler.\n2. Command handler loads the aggregate from the command-side store.\n3. Aggregate validates the command, updates state, and emits \`OrderPlaced\` event.\n4. Event is persisted (in the event store or relational DB).\n5. **Projection handler** subscribes to \`OrderPlaced\` and updates the read-side store (a denormalized \`order_summary\` table or Redis hash).\n6. Client queries the read model for the order list — fast, no joins needed.\n\nRead model follows events and serves low-latency queries. The projection is eventually consistent with the command side — typically by milliseconds.`,
    },
    {
      heading: 'Event Sourcing',
      body: `**Store events, replay state.**\n\nInstead of storing the current state of an aggregate (one row per aggregate), event sourcing stores all events that led to the current state (one row per event).\n\n\`\`\`\nOrderCreated   { orderId: 1, customerId: 42 }\nLineItemAdded  { orderId: 1, productId: 7, qty: 2 }\nOrderPlaced    { orderId: 1, total: 59.99 }\nPaymentReceived { orderId: 1, amount: 59.99 }\n\`\`\`\n\nTo get the current state: replay all events for \`orderId: 1\`. The event store keeps a full history — not only the latest row values. This enables audit logs, temporal queries ("what was the state of this order on Tuesday?"), and event-driven integration without CDC.`,
    },
    {
      heading: 'Event Sourcing vs Traditional',
      body: `**Overwrite row vs append log.**\n\n| | Traditional (Row Store) | Event Sourcing |\n|---|---|---|\n| Storage | One row per aggregate, updated in place | One row per event, append-only |\n| History | Lost on update | Full audit log |\n| Temporal queries | Require audit tables | Native — replay to any point |\n| Debugging | Inspect current state | Replay events to reproduce |\n| Migration | Schema migration required | New projections replay old events |\n| Complexity | Lower | Higher — projection management |\n\nAppend-only logs improve auditability and temporal debugging. The cost: projection management complexity and eventual consistency in the read model.`,
    },
    {
      heading: 'Snapshots',
      body: `**Checkpoint event streams.**\n\nFor long-lived aggregates with thousands of events, replaying the entire event log on every load is expensive. Snapshots solve this: periodically capture the current state of the aggregate and store it as a checkpoint.\n\nLoad process with snapshots:\n1. Load the most recent snapshot for the aggregate.\n2. Load only events *after* the snapshot's sequence number.\n3. Apply those events to the snapshotted state.\n\nSnapshots reduce replay time from O(N events) to O(N events since last snapshot). Snapshots are generated asynchronously and are an optimization — correctness is still guaranteed by the event log alone.\n\nSnapshots reduce replay time in long-running event streams.`,
    },
  ],
  prevLesson: 'ddd-supple-design',
  nextLesson: 'ddd-distillation',
}
