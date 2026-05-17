import type { Lesson } from '../../types'

export const buildingBlocks: Lesson = {
  slug: 'ddd-building-blocks',
  title: 'DDD Building Blocks',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 1,
  tagline: 'Entities, Value Objects, Aggregates, Domain Services, and Factories — the tactical patterns that translate business concepts into code with clear identity, invariants, and boundaries.',
  keyConcepts: [
    {
      label: 'Entities',
      description: 'Objects with a unique identity that persists over time. Two entities with the same attributes are still distinct if they have different IDs — identity is the defining characteristic.',
    },
    {
      label: 'Value Objects',
      description: 'Immutable objects defined entirely by their attributes. Two value objects with the same attributes are equal. Never mutate — replace instead.',
    },
    {
      label: 'Aggregates',
      description: 'Clusters of entities and value objects with a root that enforces invariants. External objects may only reference the aggregate root; cross-aggregate communication uses IDs only.',
    },
    {
      label: 'Domain Services & Factories',
      description: 'Domain Services encapsulate operations that don\'t belong to a single entity. Factories encapsulate complex construction logic for aggregates.',
    },
  ],
  sections: [
    {
      heading: 'The Problem: Messy Systems',
      body: `**Ripple effects and tangled dependencies.**\n\nWithout deliberate domain modeling, systems accumulate accidental complexity: business rules scattered across controllers, services, and scripts; the same concept represented in three different ways; a change to one module breaks five others.\n\nDomain-Driven Design (DDD) is a set of patterns for aligning the software model with the business domain. The goal: a codebase where the names, structures, and behaviors of code objects directly correspond to domain concepts — making the model a useful tool for reasoning about the business.`,
      visualizer: 'BuildingBlocksVisualizer',
    },
    {
      heading: 'Entities (Reference Objects)',
      body: `**Identity is the defining characteristic.**\n\nAn entity has a unique identity that persists across time and state changes. Two customers with the same name are still different customers — their identity is their customer ID, not their attributes.\n\nEntities are mutable: a customer can change their email, address, or name. The identity stays constant. Operations on entities change their state and may enforce invariants (e.g., a customer's email must be unique).\n\nCommon entity examples: User, Order, Product, Account, Employee.`,
    },
    {
      heading: 'Value Objects (Immutable Descriptors)',
      body: `**Equality by attributes, never mutate — replace.**\n\nA value object is defined entirely by its attributes. Two value objects with the same attributes are equal — there is no independent identity. Money(10, USD) == Money(10, USD).\n\nValue objects are immutable: to "change" a value object, replace it with a new instance. This eliminates shared mutable state bugs.\n\nCommon value object examples: Money, Address, DateRange, EmailAddress, PhoneNumber, Color, Coordinate. These are ideal candidates for DDD Value Objects — they carry domain meaning and have clear equality semantics.`,
    },
    {
      heading: 'Entity vs Value Object Comparison',
      body: `**Which one do you need?**\n\nAsk these questions:\n\n- **Does it have a lifecycle independent of its attributes?** → Entity (a User exists even if all attributes change)\n- **Is equality defined by attributes alone?** → Value Object (two addresses are equal if street, city, zip match)\n- **Can it be safely shared or copied?** → Value Object (immutable, no identity to track)\n- **Does it change over time?** → Entity (its state changes but identity stays)\n\nA common mistake: making every class an entity "to be safe." Overusing entities creates unnecessary complexity. When in doubt, start with a value object — promote to entity only when identity becomes necessary.`,
    },
    {
      heading: 'Aggregates',
      body: `**Clusters with a root enforcing invariants.**\n\nAn aggregate is a cluster of entities and value objects that are treated as a unit for data changes. The aggregate root is the entry point — external code may only hold references to the root, never to internal entities.\n\nThe root enforces all invariants within the aggregate. Example: an \`Order\` aggregate contains \`OrderLine\` items. The invariant "total price must match sum of line item prices" is enforced by \`Order\`, not by any individual \`OrderLine\`.\n\nDesign rule: each aggregate is a transaction boundary. Operations within an aggregate are atomic; cross-aggregate operations are eventually consistent.`,
    },
    {
      heading: 'Aggregate Rules & Boundaries',
      body: `**Cross-aggregate communication by ID only.**\n\nAggregates should be designed to be as small as possible — large aggregates create contention. Rules:\n\n1. Reference other aggregates by ID only — not by object reference. This enforces the boundary and enables separate storage.\n2. Only one aggregate is modified per transaction. Cross-aggregate consistency is eventual — enforced via domain events.\n3. Keep aggregates small. An aggregate with 20 entities is usually a design smell — break it apart.\n\nExample: an \`Order\` contains its \`OrderLines\` (within the aggregate boundary) and references the \`Customer\` and \`Product\` by ID (cross-aggregate references).`,
    },
    {
      heading: 'Domain Services',
      body: `**Logic that belongs to no single entity.**\n\nSome business operations don't naturally belong to a single entity or value object. These are Domain Services.\n\nExample: "transfer money between two accounts" involves two \`Account\` entities. Putting the logic in \`Account.transfer(other, amount)\` is awkward — which account owns the operation? A \`MoneyTransferService\` is the right home.\n\nDomain Services:\n- Operate on multiple entities or aggregates\n- Are stateless (state lives in entities, not services)\n- Express domain operations in the ubiquitous language`,
    },
    {
      heading: 'Factories',
      body: `**Encapsulate complex construction.**\n\nCreating a complex aggregate often involves business rules: an \`Order\` can only be created for an active customer, with at least one valid \`OrderLine\`, with a verified shipping address.\n\nA Factory encapsulates this construction logic and ensures the aggregate is created in a valid state. It may be a static factory method on the aggregate root, a separate Factory class, or a Domain Service that also handles persistence.\n\nThe goal: callers cannot create an aggregate in an invalid state. All invariants are enforced at construction time.`,
    },
  ],
  prevLesson: 'ddd-knowledge-crunching',
  nextLesson: 'ddd-bounded-contexts',
}
