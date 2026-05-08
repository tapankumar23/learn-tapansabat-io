import type { Lesson } from '../../types'

export const domainEvents: Lesson = {
  slug: 'ddd-domain-events',
  title: 'Domain Events',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 3,
  tagline: 'Domain events as immutable business facts, event storming for collaborative design, aggregate-generated events, publish-subscribe decoupling, and eventual consistency across bounded contexts.',
  keyConcepts: [
    {
      label: 'Domain Events',
      description: 'Immutable facts that something meaningful happened in the domain — OrderPlaced, PaymentReceived, ShipmentDispatched. Past tense, business language, never mutated.',
    },
    {
      label: 'Event Storming',
      description: 'A collaborative workshop where domain experts and developers use sticky notes to map out all events, commands, and actors in a business process.',
    },
    {
      label: 'Publish / Subscribe',
      description: 'The aggregate publishes events; independent subscribers react. Publishers and subscribers are decoupled — adding a new subscriber requires no changes to the publisher.',
    },
    {
      label: 'Eventual Consistency',
      description: 'Cross-context updates via domain events are eventually consistent — the receiving context will process the event and update, but not immediately.',
    },
  ],
  sections: [
    {
      heading: 'What is a Domain Event?',
      body: `**Immutable fact that happened.**\n\nA domain event captures a business fact that occurred at a point in time. It is named in past tense (\`OrderPlaced\`, not \`PlaceOrder\`), contains all relevant data at the time of occurrence, and is immutable — it represents history and should never be mutated.\n\nDomain events are distinct from technical events (HTTP requests, message queue messages). They are part of the ubiquitous language — a domain expert should recognize and understand \`OrderPlaced\`, \`InventoryReserved\`, \`PaymentDeclined\`.\n\nEvents capture past business truth and should never be mutated.`,
      visualizer: 'DomainEventsVisualizer',
    },
    {
      heading: 'OrderPlaced Event Flow',
      body: `**Fan-out to multiple handlers.**\n\nWhen a customer places an order, the \`Order\` aggregate raises an \`OrderPlaced\` event. Multiple bounded contexts react independently:\n\n- **Inventory context**: reserve the ordered items\n- **Billing context**: initiate payment collection\n- **Notification context**: send order confirmation email\n- **Fulfillment context**: queue for picking and packing\n\nOne event drives independent workflows in billing, shipping, and notification contexts. None of these contexts know about each other — they only know about \`OrderPlaced\`. Adding a new handler (e.g., a fraud detection service) requires no changes to the Order context.`,
    },
    {
      heading: 'Event Storming Introduction',
      body: `**Timeline with commands and events.**\n\nEvent Storming (Alberto Brandolini) is a workshop format for rapidly discovering a business domain. Participants:\n\n- **Orange sticky notes**: domain events (facts that happened)\n- **Blue sticky notes**: commands (actions that trigger events)\n- **Yellow sticky notes**: actors (who initiates the command)\n- **Pink sticky notes**: external systems\n\nThe team arranges events in chronological order on a long timeline. Hot spots (areas of confusion, disagreement, or complexity) are marked in red. Event storming reveals process flow and hidden domain decisions quickly — a 2-hour workshop can surface a year's worth of implicit domain knowledge.`,
    },
    {
      heading: 'Aggregates and Event Generation',
      body: `**State transitions emit events.**\n\nWhen an aggregate's state changes meaningfully, it should emit a domain event. The event is raised by the aggregate root and published to interested subscribers.\n\nExample:\n\`\`\`java\npublic class Order {\n  public void place() {\n    this.status = OrderStatus.PLACED;\n    this.raiseEvent(new OrderPlaced(this.id, this.customerId, this.lines));\n  }\n}\n\`\`\`\n\nAggregate state changes should produce explicit events for history and integration. The event is part of the aggregate's contract — it's part of the domain model, not an infrastructure concern.`,
    },
    {
      heading: 'Publish/Subscribe Pattern',
      body: `**Publisher with independent subscribers.**\n\nThe publish/subscribe pattern decouples event producers from event consumers. The publisher raises an event without knowing who (if anyone) is listening. Subscribers register their interest in specific event types and are notified when events occur.\n\nIn a microservices architecture, a message broker (Kafka, RabbitMQ, SQS) mediates between publishers and subscribers. Publishers write events to the broker; subscribers consume from the broker at their own pace.\n\nPublish once, react many times. Subscribers stay decoupled from publisher internals — they can be added, removed, or changed without modifying the publisher.`,
    },
    {
      heading: 'Eventual Consistency',
      body: `**Consistency window between event publication and handler execution.**\n\nWhen the Order context publishes \`OrderPlaced\`, the Inventory context processes it asynchronously. Between the event being published and the inventory being reserved, the system is in an intermediate state — the order exists but inventory is not yet reserved.\n\nThis eventual consistency is acceptable for most business operations: the customer sees "order confirmed" immediately; inventory is reserved within milliseconds. The window is brief.\n\nHandling failures: if the Inventory context fails to process \`OrderPlaced\`, it retries. If inventory is insufficient, it publishes \`InventoryReservationFailed\` — the Order context listens and cancels the order (a compensating transaction).`,
    },
  ],
  prevLesson: 'ddd-bounded-contexts',
  nextLesson: 'ddd-architectural-patterns',
}
