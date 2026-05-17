import type { Lesson } from '../../types'

export const largeScaleStructure: Lesson = {
  slug: 'ddd-large-scale-structure',
  title: 'Large-Scale Structure',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 9,
  tagline: 'System metaphor, responsibility layers, knowledge level, and pluggable component frameworks — patterns for organizing large DDD systems so developers can navigate and reason about the whole without reading every part.',
  keyConcepts: [
    {
      label: 'Large-Scale Structure',
      description: 'An organizing principle spanning bounded contexts that gives the system coherent shape — a shared vocabulary for talking about the whole system beyond individual context boundaries.',
    },
    {
      label: 'System Metaphor',
      description: 'A concrete real-world analogy that captures how the system works at a high level. Shared by developers and domain experts alike; guides design decisions by example.',
    },
    {
      label: 'Responsibility Layers',
      description: 'Horizontal layers in the domain model, each with a distinct, domain-meaningful role. Higher layers depend on lower layers; lower layers never depend on higher ones.',
    },
    {
      label: 'Knowledge Level',
      description: 'A two-level pattern where an operational level handles individual instances and a higher knowledge level defines the rules and structures those instances must follow.',
    },
  ],
  sections: [
    {
      heading: 'The Problem of Scale',
      body: `**When bounded contexts multiply, how do you navigate the whole?**\n\nBounded contexts solve the problem of modeling within a single domain area. But in a large enterprise, there may be dozens of bounded contexts. How do developers understand how they all fit together? How do new engineers quickly build a mental model of the system as a whole?\n\nEvans introduces large-scale structure as the answer: an organizing principle that spans contexts, gives the system a coherent shape, and provides a shared vocabulary for discussing the whole. Unlike bounded contexts (which bound the model) and context maps (which describe relationships), large-scale structure governs the architecture across the entire system.\n\nCritically, large-scale structure should emerge from the domain — not be imposed as a technical framework. The best structures mirror something real about the business.`,
      visualizer: 'LargeScaleStructureVisualizer',
    },
    {
      heading: 'Evolving Order',
      body: `**Structure emerges; it is not designed upfront.**\n\nEvans introduces the concept of "evolving order": the large-scale structure of a system should emerge gradually through practice and refactoring, not be designed comprehensively upfront.\n\nUpfront architectural decisions about how dozens of contexts will relate are almost always wrong — because the domain isn't yet understood well enough to make those decisions correctly. Structure imposed too early becomes a straitjacket.\n\nInstead: let patterns emerge from the actual work. When developers repeatedly find themselves navigating the system in the same way, that navigation pattern is a candidate for formalization. When certain concepts always appear together, they may form a natural layer. Structure that emerges from repeated use is more likely to be genuinely useful than structure designed in advance.`,
    },
    {
      heading: 'System Metaphor',
      body: `**A shared analogy for the whole system.**\n\nA system metaphor is a concrete, intuitive analogy that captures how the system works — simple enough that all stakeholders share it, rich enough that it guides design decisions.\n\nClassic example: the "Shopping Cart" metaphor for e-commerce. The metaphor immediately communicates persistence, scoping to a session, and the shopping/checkout workflow. Design decisions ("should the cart persist across sessions?") can be discussed in terms of the metaphor without technical detail.\n\nGood metaphors are discovered, not invented. They emerge from conversations with domain experts who already have intuitive ways of describing how the system works. When you hear a domain expert spontaneously use an analogy — "it's like a pipeline" or "it works like a switchboard" — that analogy is worth exploring as a potential system metaphor.`,
    },
    {
      heading: 'Responsibility Layers',
      body: `**Horizontal layers by domain purpose, not technology.**\n\nResponsibility layers partition the domain model into horizontal strata, each with a distinct, well-defined domain role. Higher layers use lower layers; lower layers never depend on higher ones.\n\n*Example layers in an insurance system (top to bottom):*\n1. **Decision Support** — analysis, reporting, optimization recommendations\n2. **Policy** — business rules, underwriting guidelines, pricing models\n3. **Operations** — day-to-day activities: claims processing, premium collection\n4. **Commitments** — contracts, policies, obligations between parties\n5. **Operational** — physical facts: assets, locations, events\n\nEach layer groups responsibilities by their nature. A developer working on claims (Operations) knows immediately which layer to look in. Changes in policy rules (Policy layer) don't propagate down into physical facts (Operational layer).`,
    },
    {
      heading: 'Choosing Responsibility Layers',
      body: `**Layers should reflect real distinctions that domain experts recognize.**\n\nNot every system needs the same layers. The right layers depend on the domain. Questions to identify natural layers:\n\n- What persists indefinitely (commitments, contracts) vs. what changes frequently (daily operations)?\n- What is pure policy (rules, guidelines) vs. what is physical fact (assets, events, locations)?\n- What generates recommendations vs. what carries them out?\n\nLayers work well when:\n1. The team can immediately classify any new concept into a layer\n2. Dependency violations (lower layers depending on higher ones) are obviously wrong\n3. Discussions about a change naturally begin with "which layer does this belong in?"\n\nAvoid creating technically motivated layers ("the DTO layer", "the util layer") — layers must be motivated by genuine domain distinctions.`,
    },
    {
      heading: 'Knowledge Level',
      body: `**Two-level structure: instances and the rules they follow.**\n\nThe knowledge level pattern addresses domains where the same kinds of operations apply to different objects in different ways — and the "how it applies" is itself configurable business knowledge.\n\n*Example: a staffing agency:*\n- **Knowledge level**: defines the structures and rules — \`Role\`, \`SkillRequirement\`, \`BillingRate\`, certification requirements\n- **Operational level**: actual instances conforming to those rules — \`Employee\`, \`Placement\`, \`Invoice\`\n\nThe knowledge level captures what is variable across customers or business scenarios. The operational level is generic — it handles any configuration that the knowledge level defines.\n\nChanges to business rules (e.g., new certification requirements for a role) are made in the knowledge level; operational code is unchanged. This separation is valuable when business rules change frequently but the operational mechanics stay stable.`,
    },
    {
      heading: 'Pluggable Component Framework',
      body: `**Swap implementations without changing the core.**\n\nA pluggable component framework defines abstract interfaces for a set of behaviors, then allows different implementations to be plugged in — by configuration, deployment, or at runtime.\n\nIn DDD terms: the core domain defines ports (interfaces); pluggable components are adapters implementing those ports for specific technologies or business variants. This is a generalization of hexagonal architecture.\n\nExample: a retail bank and a commercial bank share the same abstract \`RiskAssessmentPort\`; each plugs in its own implementation. The framework is "pluggable" because swapping an implementation is a configuration change, not a core code change. This enables:\n- A/B testing of business logic variants\n- Per-tenant customization without forking the codebase\n- Parallel operation of old and new implementations during migration`,
    },
    {
      heading: 'Bringing It All Together',
      body: `**Aligning context map, distillation, and large-scale structure.**\n\nEvans shows how the three strategic tools are complementary views of the same system:\n\n- **Context map**: describes relationships between bounded contexts — who depends on whom, what the integration patterns are. Answer: "how do the parts connect?"\n- **Distillation**: identifies and protects the core domain within each context and across the system. Answer: "what matters most?"\n- **Large-scale structure**: provides the organizing principle that gives the whole system coherent shape. Answer: "how do the parts fit into a comprehensible whole?"\n\nApply them iteratively: build a context map first to understand what exists. Use distillation to identify the core domain and set investment priorities. Let the large-scale structure emerge from the domain's natural organization — don't impose it upfront.\n\nThe end state: a system where every developer, at every level, can quickly understand where new code belongs, why each context exists, and what the most important parts are.`,
    },
  ],
  prevLesson: 'ddd-distillation',
  nextLesson: 'ddd-in-practice',
}
