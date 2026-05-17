import type { Lesson } from '../../types'

export const dddInPractice: Lesson = {
  slug: 'ddd-in-practice',
  title: 'DDD in Practice',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 5,
  tagline: 'Strategic vs tactical DDD, core/supporting/generic subdomains, code walkthroughs, repository patterns, common pitfalls (anemic model, god object, boundary leaks), and framework integration.',
  keyConcepts: [
    {
      label: 'Strategic vs Tactical DDD',
      description: 'Strategic DDD designs context boundaries and subdomain priorities. Tactical DDD implements those boundaries using entities, aggregates, domain services, and events.',
    },
    {
      label: 'Core, Supporting, Generic Subdomains',
      description: 'Core domain is your competitive advantage — invest most here. Supporting subdomains enable the core but are not differentiating. Generic subdomains are commodity — buy, don\'t build.',
    },
    {
      label: 'Repository Pattern',
      description: 'A collection-like interface for accessing aggregates. Hides persistence technology from the domain. The domain talks to a Repository port; the adapter implements it with SQL, NoSQL, or an in-memory store.',
    },
    {
      label: 'Common DDD Pitfalls',
      description: 'Anemic domain model (behavior in services, not entities), god objects, boundary leaks (domain importing infrastructure), and over-engineering simple CRUD with unnecessary DDD patterns.',
    },
  ],
  sections: [
    {
      heading: 'Strategic vs Tactical DDD',
      body: `**Boundary design vs code patterns.**\n\n**Strategic DDD** answers: how do we organize the problem space?\n- Which subdomains exist? (Core, Supporting, Generic)\n- Where are the bounded context boundaries?\n- How do contexts relate to each other? (Context map)\n- Which teams own which contexts?\n\n**Tactical DDD** answers: how do we implement a single bounded context?\n- Which objects are entities, value objects, aggregates?\n- Where do domain services belong?\n- How are domain events raised and handled?\n\nStrategic decisions define context boundaries; tactical patterns implement them safely. Start with strategic — wrong context boundaries are expensive to fix.`,
      visualizer: 'DddInPracticeVisualizer',
    },
    {
      heading: 'Subdomains',
      body: `**Core, Supporting, Generic.**\n\n- **Core domain**: the unique business capability that differentiates the company from competitors. Invest the most here — senior engineers, DDD patterns, custom solutions. Example: Amazon's recommendation engine, Uber's routing algorithm.\n- **Supporting subdomains**: necessary for the core domain but not differentiating. Build with care but don't over-engineer. Example: reporting, audit logging, internal tools.\n- **Generic subdomains**: commodity functionality available off-the-shelf. Buy, don't build. Example: authentication (use Auth0), email delivery (use SendGrid), payment processing (use Stripe).\n\nInvest most in core domain; avoid over-modeling commodity features.`,
    },
    {
      heading: 'DDD in Code Walkthrough',
      body: `**Place artifacts in the right folders.**\n\nA well-structured DDD project layout:\n\n\`\`\`\nsrc/\n  domain/\n    order/\n      Order.java            # Aggregate root\n      OrderLine.java        # Entity within aggregate\n      Money.java            # Value object\n      OrderRepository.java  # Port (interface)\n      OrderPlaced.java      # Domain event\n      OrderService.java     # Domain service\n  application/\n    PlaceOrderUseCase.java  # Orchestrates domain\n  infrastructure/\n    PostgresOrderRepository.java  # Adapter\n    KafkaEventPublisher.java      # Adapter\n  api/\n    OrderController.java    # Primary adapter\n\`\`\`\n\nClear folder and naming conventions preserve model clarity over time.`,
    },
    {
      heading: 'Repository Implementation',
      body: `**Domain interface with infra adapter.**\n\nThe Repository pattern provides a collection-like interface for accessing aggregates:\n\n\`\`\`java\n// Domain layer — port (interface)\npublic interface OrderRepository {\n  Order findById(OrderId id);\n  void save(Order order);\n  List<Order> findByCustomer(CustomerId customerId);\n}\n\n// Infrastructure layer — adapter (implementation)\npublic class PostgresOrderRepository implements OrderRepository {\n  private final DataSource dataSource;\n  public Order findById(OrderId id) {\n    // SQL query + mapping to Order aggregate\n  }\n  public void save(Order order) {\n    // SQL insert/update + event publishing\n  }\n}\n\`\`\`\n\nDomain depends on abstraction while infrastructure provides concrete persistence behavior. Tests use \`InMemoryOrderRepository\` — no database needed.`,
    },
    {
      heading: 'Common DDD Pitfalls',
      body: `**Anemic model, god object, leaks.**\n\n1. **Anemic domain model**: entities are data bags (getters/setters only); all business logic is in service classes. This is procedural code in an OO wrapper — loses encapsulation, invariant enforcement, and model expressiveness.\n\n2. **God aggregate**: one aggregate that contains everything. Creates contention (every operation locks the whole thing), bloated state, and unclear invariants. Keep aggregates small.\n\n3. **Boundary leaks**: domain classes import infrastructure libraries (\`@Entity\`, \`@Column\`, Hibernate annotations in the domain layer). This couples the domain to persistence technology — violating hexagonal architecture.\n\n4. **DDD everywhere**: applying DDD patterns to simple CRUD screens adds complexity without benefit. Use DDD where the domain is complex; use simple CRUD patterns where it isn't.\n\nMost failures happen when boundaries erode and behavior leaves the domain layer.`,
    },
    {
      heading: 'Integrating with Modern Frameworks',
      body: `**Keep domain clean in real stacks.**\n\nModern frameworks (Spring, Quarkus, NestJS, Rails) make it tempting to let framework annotations and conventions bleed into the domain.\n\nStrategies to keep the domain clean:\n- **Separate domain entities from ORM entities**: use plain Java/TypeScript objects in the domain; map to JPA/Hibernate entities in the adapter layer.\n- **No framework annotations in domain classes**: \`@Entity\`, \`@JsonProperty\`, \`@Transactional\` belong in the infrastructure or application layer.\n- **Use constructor injection**: frameworks inject dependencies; the domain's constructors take interfaces, not concrete classes.\n- **Anti-corruption layer for external APIs**: wrap third-party SDKs in adapters that translate to domain language.\n\nFramework details should stay in adapters, never in core domain classes.`,
    },
    {
      heading: 'Real-World E-Commerce Example',
      body: `**Cross-context chain on Place Order.**\n\nA customer places an order — the event chain across bounded contexts:\n\n1. **Order Context**: \`PlaceOrder\` command → validates → \`Order\` aggregate created → \`OrderPlaced\` event published.\n2. **Inventory Context**: subscribes to \`OrderPlaced\` → reserves inventory → publishes \`InventoryReserved\` (or \`InventoryInsufficient\`).\n3. **Payment Context**: subscribes to \`InventoryReserved\` → initiates payment → publishes \`PaymentAuthorized\` (or \`PaymentFailed\`).\n4. **Fulfillment Context**: subscribes to \`PaymentAuthorized\` → creates shipment → publishes \`ShipmentCreated\`.\n5. **Notification Context**: subscribes to \`OrderPlaced\` → sends confirmation email.\n\nBusiness flow spans many contexts through event-driven contracts. Each context is autonomous — failure in one does not cascade synchronously to others.`,
    },
  ],
  prevLesson: 'ddd-large-scale-structure',
  nextLesson: 'ddd-knowledge-crunching',
}
