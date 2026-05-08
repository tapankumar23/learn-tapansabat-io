import type { Lesson } from '../../types'

export const boundedContexts: Lesson = {
  slug: 'ddd-bounded-contexts',
  title: 'Bounded Contexts',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 2,
  tagline: 'Ubiquitous language, bounded context boundaries, context maps, shared kernel, anti-corruption layers, and open host services — the strategic patterns for managing large domains.',
  keyConcepts: [
    {
      label: 'Ubiquitous Language',
      description: 'A shared vocabulary between developers and domain experts, used consistently in code, documentation, and conversation. Removes translation bugs.',
    },
    {
      label: 'Bounded Context',
      description: 'An explicit boundary within which a domain model applies. The same word (e.g., "customer") may mean different things in different contexts — and that\'s intentional.',
    },
    {
      label: 'Context Map',
      description: 'A diagram of all bounded contexts and the relationships between them. Relationship types: shared kernel, customer-supplier, conformist, anti-corruption layer, open host service.',
    },
    {
      label: 'Anti-Corruption Layer',
      description: 'A translation layer that prevents a legacy or external context\'s concepts from polluting the core domain model. Translates between the external model and the internal model.',
    },
  ],
  sections: [
    {
      heading: 'Ubiquitous Language',
      body: `**Business and code terms aligned.**\n\nThe ubiquitous language is the shared vocabulary used by both domain experts and developers in all communication — conversations, documents, and code. When a domain expert says "order", the code has an \`Order\` class. When they say "fulfill", the code has a \`fulfill()\` method.\n\nShared language removes translation bugs and aligns team reasoning. When developers use different terms than domain experts (the "order" is called a \`Transaction\` in code), every conversation requires mental translation — introducing errors and slowing communication.`,
      visualizer: 'BoundedContextsVisualizer',
    },
    {
      heading: 'One Language Everywhere Problem',
      body: `**Overloaded terms in a monolith.**\n\nIn a large monolith, the same word means different things to different teams. A "customer" in Sales is a prospect being pursued. A "customer" in Billing is an account with payment history. A "customer" in Shipping is a delivery address.\n\nForcing a single \`Customer\` class to satisfy all three contexts creates a bloated, incoherent model. A billing rule change breaks the shipping module. A sales field clutters the billing schema.\n\nA single model for all teams creates ambiguity and accidental breakage — the motivation for bounded contexts.`,
    },
    {
      heading: 'Bounded Contexts Defined',
      body: `**Split by meaning and responsibility.**\n\nA bounded context is an explicit linguistic boundary within which a particular domain model is defined and applicable. Within the Sales context, \`Customer\` means one thing. Within Billing, it means something else. Both are valid and explicit within their respective contexts.\n\nBounded contexts map to microservices in modern architectures — but the concept predates microservices and applies equally to modular monoliths. Each context has its own model, its own database, and its own ubiquitous language.`,
    },
    {
      heading: 'Sales Context Deep Dive',
      body: `**Quote, Order, LineItem, Pricing.**\n\nWithin the Sales bounded context:\n- A \`Lead\` becomes a \`Quote\` when pricing is proposed.\n- A \`Quote\` becomes an \`Order\` when accepted by the customer.\n- An \`Order\` contains \`LineItems\`, each with a \`Product\`, quantity, and \`Price\`.\n- \`Pricing\` rules (discounts, promotions, volume pricing) are domain logic within Sales.\n\nThese concepts are specific to Sales. Billing has \`Invoice\` and \`PaymentSchedule\`. Shipping has \`Shipment\` and \`DeliveryAddress\`. Each context is internally consistent and precise.`,
    },
    {
      heading: 'Context Map',
      body: `**Relationship types between contexts.**\n\nA context map documents the relationships between bounded contexts:\n\n- **Shared Kernel**: two contexts share a small, explicitly defined subset of the domain model. Both teams must coordinate on changes to the shared part.\n- **Customer-Supplier**: the upstream context (supplier) provides an API; the downstream context (customer) adapts. The supplier has power; the customer conforms or negotiates.\n- **Conformist**: the downstream context simply adopts the upstream model as-is. No translation layer. Easiest integration; the downstream gives up model independence.\n- **Anti-Corruption Layer**: the downstream wraps the upstream with a translation layer. Protects the downstream model from upstream concepts.`,
    },
    {
      heading: 'Shared Kernel',
      body: `**Small jointly owned overlap.**\n\nA shared kernel is a subset of the domain model shared between two contexts — both teams own and maintain it together. Changes to the shared kernel require coordination between teams.\n\nThe shared kernel must stay tiny. Common contents: shared identity types (CustomerId, OrderId), shared events (OrderPlaced), shared value objects (Money, Address). The larger the shared kernel, the more coupling between contexts — eroding the independence that bounded contexts provide.\n\nShared kernel must be synchronized by both teams — typically enforced via a shared library with a versioned API.`,
    },
    {
      heading: 'Anti-Corruption Layer',
      body: `**Legacy to clean domain translation.**\n\nWhen integrating with a legacy system or an external API, the Anti-Corruption Layer (ACL) acts as a translation adapter. The ACL translates the external system's model into the internal domain model and vice versa.\n\nWithout an ACL, the external system's concepts (often poorly named, overloaded, or historically accreted) leak into the core domain — polluting the ubiquitous language and creating coupling to external implementation details.\n\nThe ACL encapsulates the translation: the core domain speaks its own clean language; the ACL speaks the external language at the boundary.`,
    },
    {
      heading: 'Open Host Service and Published Language',
      body: `**Stable public contract.**\n\nAn Open Host Service exposes the bounded context's capabilities as a service with a well-defined, versioned public API. Multiple downstream contexts can integrate without special treatment.\n\nA Published Language is a well-documented, versioned schema for inter-context communication — often JSON Schema, Protobuf, or Avro. It decouples context versions: a downstream can continue using v1 of the published language while the upstream ships v2.\n\nPublished language lets new consumers connect without core redesign. The upstream owns the language; downstream consumers are isolated from internal model changes.`,
    },
  ],
  prevLesson: 'ddd-building-blocks',
  nextLesson: 'ddd-domain-events',
}
