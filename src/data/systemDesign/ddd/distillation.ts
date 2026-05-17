import type { Lesson } from '../../types'

export const distillation: Lesson = {
  slug: 'ddd-distillation',
  title: 'Distillation',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 8,
  tagline: 'Identifying and protecting the Core Domain — domain vision statements, highlighted core, cohesive mechanisms, segregated core, and abstract core for focusing investment on what truly differentiates the business.',
  keyConcepts: [
    {
      label: 'Core Domain',
      description: 'The part of the domain that makes the business unique and valuable. Where the best developers should spend most of their time. Everything else exists to support it.',
    },
    {
      label: 'Domain Vision Statement',
      description: 'A short written statement naming the core domain and explaining why it matters — what it does that a generic solution could not. Guides prioritization of engineering investment.',
    },
    {
      label: 'Segregated Core',
      description: 'Refactoring to move core domain concepts into their own separate module, isolated from supporting and generic functionality so it can evolve without interference.',
    },
    {
      label: 'Cohesive Mechanisms',
      description: 'Algorithmic frameworks that express core domain logic in a self-contained, explicitly named way — separating mechanical complexity from domain expressiveness.',
    },
  ],
  sections: [
    {
      heading: 'The Need for Distillation',
      body: `**Focus on what truly matters.**\n\nIn a large domain, all parts feel equally important when you're inside the work. But they're not. One part — the core domain — is unique to the business and represents its competitive advantage. The rest either supports the core or is generic infrastructure that any company needs.\n\nDistillation is the process of identifying and separating the core domain from everything else, so that the team can concentrate the best talent, deepest modeling, and most careful design on the part that matters most.\n\nEvans' observation: in most projects, the core domain is buried under equal amounts of supporting logic and generic plumbing. Teams spend as much time on email sending (generic) as on the core pricing algorithm (core domain). Distillation makes the core visible, explicit, and protectable.`,
      visualizer: 'DistillationVisualizer',
    },
    {
      heading: 'Core Domain',
      body: `**The differentiating part of the model.**\n\nThe core domain is the subset of the domain model that:\n- Differentiates the business from its competitors\n- Directly delivers the unique value to customers\n- Would be difficult or impossible to buy off the shelf\n- Justifies the existence of custom software\n\nExamples:\n- **Amazon**: recommendation engine (core); order management (supporting); email delivery (generic)\n- **Uber**: real-time matching algorithm (core); driver payments (supporting); map rendering (generic)\n- **A hospital**: clinical decision support logic (core); scheduling (supporting); authentication (generic)\n\nThe core domain should receive the best engineering talent, deepest domain modeling, and most careful design. Generic and supporting domains get less investment — or are bought rather than built.`,
    },
    {
      heading: 'Generic and Supporting Subdomains',
      body: `**Three subdomain types determine investment strategy.**\n\n**Core domain**: unique capability — invest deeply, custom-build, apply full DDD patterns.\n\n**Supporting subdomain**: necessary for the core but not differentiating. Custom-build (because off-the-shelf doesn't fit), but with less rigor than the core. Cleaner designs are worth pursuing but not at the cost of delaying core domain work.\n\n**Generic subdomain**: commodity functionality available off the shelf. Buy it, use an open-source solution, or outsource it. Spending engineering time re-implementing authentication, email, or PDF generation is waste — those problems are solved.\n\nThe most common mistake: treating all three equally. Teams build custom authentication (generic), buy a CRM (possibly core), and under-invest in the actual differentiating algorithm (core). Distillation corrects this allocation.`,
    },
    {
      heading: 'Domain Vision Statement',
      body: `**Write the core domain in plain language.**\n\nThe Domain Vision Statement is a short paragraph (one page maximum) that:\n1. Names the core domain\n2. Explains the value it creates\n3. Distinguishes it from what a generic solution could provide\n\n*Example for a loan origination system:*\n> "The core domain is the risk-adjusted loan pricing engine that enables the bank to offer competitive rates to creditworthy customers while maintaining acceptable default rates. Unlike commodity credit scoring, our engine incorporates proprietary behavioral signals and sector-specific risk factors that our underwriters have developed over decades. This capability is the primary source of differentiation from national competitors."\n\nThe vision statement guides prioritization. When deciding whether to invest in a feature, ask: does this serve the core domain? It also aligns domain experts and developers on what the software is ultimately for.`,
    },
    {
      heading: 'Highlighted Core',
      body: `**Mark core elements explicitly.**\n\nIn a codebase that has not undergone structural separation, the highlighted core is the simplest form of distillation: explicitly flag which classes, methods, and modules are part of the core domain.\n\nImplementation options:\n- A written "distillation document" listing and describing core classes\n- Code annotations or comments: \`// CORE DOMAIN\`\n- A package naming convention: \`com.company.domain.core.*\`\n- A dedicated module with a clear name\n\nHighlighting the core communicates investment priority to the team. Code reviews become asymmetric — changes to core domain classes get deeper scrutiny than changes to supporting logic.\n\nThe highlighted core is the first step of distillation. Segregated core is the structural completion of the same process.`,
    },
    {
      heading: 'Segregated Core',
      body: `**Move core into its own module.**\n\nSegregated core goes beyond highlighting: core domain concepts are physically separated into their own package, module, or bounded context. Supporting and generic code cannot reach into the core without crossing a visible boundary.\n\n\`\`\`\ncom.bank.core/\n  RiskEngine.java         # Core: pricing + risk\n  LoanOffer.java          # Core: offer aggregate\n  RiskScore.java          # Core: value object\ncom.bank.support/\n  ApplicationWorkflow.java\n  DocumentStorage.java\ncom.bank.generic/\n  EmailService.java\n  AuthService.java\n\`\`\`\n\nThe physical separation makes the core explicit, protects it from accidental coupling, and makes it easier to test in isolation. Segregating the core is a significant refactoring — it typically reveals hidden dependencies and forces explicit decisions about what truly is "core" vs. what merely seemed important.`,
    },
    {
      heading: 'Cohesive Mechanisms',
      body: `**Separate algorithmic frameworks from domain logic.**\n\nSometimes a core domain concept requires significant mathematical or algorithmic machinery to implement — route optimization, statistical modeling, graph traversal. This machinery can obscure the domain logic if mixed in.\n\nA cohesive mechanism is a separate framework that encapsulates the mechanical complexity, exposing a domain-meaningful interface:\n\n\`\`\`java\n// Mechanical complexity hidden inside\npublic class ShortestRouteCalculator {\n  // Dijkstra's algorithm, priority queue, graph traversal\n  public Route calculate(Location from, Location to, RoadNetwork network) { ... }\n}\n\n// Domain logic stays expressive\npublic class DeliveryRoutePlanner {\n  public DeliveryRoute plan(Depot depot, List<Stop> stops) {\n    return new DeliveryRoute(\n      calculator.calculate(depot.location(), stops, roadNetwork)\n    );\n  }\n}\n\`\`\`\n\nThe domain model stays expressive; the algorithm stays encapsulated in a named, testable mechanism.`,
    },
    {
      heading: 'Abstract Core',
      body: `**Polymorphic core that supporting contexts implement.**\n\nIn very large systems, the core domain may have high-level concepts that are implemented differently across different supporting contexts. An abstract core defines these concepts as abstract classes or interfaces; supporting modules provide concrete implementations.\n\nThis allows the core to express policy and structure without depending on any specific implementation. Supporting contexts implement the interfaces the core requires — the dependency flows inward toward the core.\n\n*Example:* a financial institution's abstract core defines \`RiskAssessment\` as an interface. The retail banking module and the commercial banking module each provide different implementations — but both conform to the core's abstract definition. The core's risk scoring logic works with either.\n\nAbstract core is the most advanced distillation pattern — appropriate only in large systems where the same core concepts appear across multiple distinct contexts with genuinely different implementations.`,
    },
  ],
  prevLesson: 'ddd-architectural-patterns',
  nextLesson: 'ddd-large-scale-structure',
}
