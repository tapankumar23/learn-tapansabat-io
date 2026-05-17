import type { Lesson } from '../../types'

export const suppleDesign: Lesson = {
  slug: 'ddd-supple-design',
  title: 'Supple Design',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 6,
  tagline: 'Intention-revealing interfaces, side-effect-free functions, assertions, conceptual contours, standalone classes, and closure of operations — the patterns that make a domain model a pleasure to use and safely extend.',
  keyConcepts: [
    {
      label: 'Intention-Revealing Interfaces',
      description: 'Names of classes and methods reveal their domain purpose, not their mechanism. A caller should not need to read implementation code to understand what an operation does.',
    },
    {
      label: 'Side-Effect-Free Functions',
      description: 'Operations that return results without modifying state. These can be freely composed, tested, and reasoned about. Commands that mutate state are clearly separated from queries that return values.',
    },
    {
      label: 'Conceptual Contours',
      description: 'Objects and operations are decomposed where the domain itself decomposes — at natural fault lines where concepts change independently.',
    },
    {
      label: 'Closure of Operations',
      description: 'An operation whose return type is the same as the type of its arguments. Enables fluent, compositional APIs without introducing new concepts into the model.',
    },
  ],
  sections: [
    {
      heading: 'What Is Supple Design?',
      body: `**Design that is easy to use, extend, and understand.**\n\nSupple design (Evans, Chapter 10) is about making the domain model a joy to work with — not just technically correct, but expressively designed so that developers can use it fluently without surprises.\n\nA rigid design is one where you must read implementations to understand what a method does, where calls have unexpected side effects, where changing one thing breaks three others. A supple design is the opposite: you can use the model confidently from its interface alone, compose operations safely, and extend behavior without fear.\n\nSupple design requires deliberate effort — it doesn't emerge accidentally. Evans identifies a set of patterns that, applied together, move a design from rigid to supple. The goal they collectively lead toward is **declarative design**: code that expresses business rules in the language of the domain.`,
      visualizer: 'SuppleDesignVisualizer',
    },
    {
      heading: 'Intention-Revealing Interfaces',
      body: `**Names tell you what, not how.**\n\nAn intention-revealing interface is one where the names of classes and methods express the purpose of the operation in domain terms — not the mechanism.\n\n*Mechanism-revealing (rigid):*\n\`\`\`java\npublic void processAmount(BigDecimal x, boolean flag) { ... }\npublic void calc(Order o) { ... }\n\`\`\`\n\n*Intention-revealing (supple):*\n\`\`\`java\npublic void applyDiscount(Percentage discount) { ... }\npublic void applyLoyaltyReward(Customer customer) { ... }\n\`\`\`\n\nThe "what" (apply a discount) is clear from the name. A developer can compose operations on the model without reading implementations — which makes refactoring safer and design discussions more productive.\n\nGood names cost time but pay dividends every time the interface is called.`,
    },
    {
      heading: 'Side-Effect-Free Functions',
      body: `**Query without consequence.**\n\nA side-effect-free function returns a result without modifying any state. It is safe to call multiple times, in any order, and to compose with other functions.\n\nEvans calls for a clear separation between:\n- **Functions (queries)**: return a value, have no side effects. Safe to compose and call freely.\n- **Commands (procedures)**: modify state, ideally return nothing. Document what state they change.\n\nThis is Command-Query Separation (CQS) applied at the domain level. Value objects are naturally side-effect-free — they're immutable. Most domain service operations should also be functions. When a method both modifies state and returns a meaningful value, consider splitting it.\n\n*Before:*\n\`\`\`java\npublic Order place() {\n  this.status = PLACED; // side effect + return\n  return this;\n}\n\`\`\`\n\n*After:*\n\`\`\`java\npublic void place() { this.status = PLACED; }  // command\npublic boolean isPlaced() { return status == PLACED; } // query\n\`\`\``,
    },
    {
      heading: 'Assertions',
      body: `**State invariants and postconditions explicitly.**\n\nAssertions make the model's contract explicit. They have two forms:\n\n1. **Invariants**: conditions that must always be true. An \`Order\` must always have at least one \`OrderLine\`. An account balance must be representable as a non-negative \`Money\`. Enforce these with guard clauses in constructors and mutators.\n\n2. **Postconditions**: what is guaranteed to be true after an operation completes. After \`placeOrder()\`, the order's status is \`PLACED\` and an \`OrderPlaced\` event has been raised.\n\nAssertions can live in code (\`assert\`, guard clauses, \`Objects.requireNonNull\`) or in documentation (method contracts, tests). They prevent callers from building on incorrect assumptions about the model's state.\n\nExplicit contracts eliminate the need to read implementation bodies to understand what the model guarantees.`,
    },
    {
      heading: 'Conceptual Contours',
      body: `**Decompose where the domain decomposes.**\n\nConceptual contours are about finding the right granularity for objects and operations — decomposing at the natural fault lines of the domain rather than at arbitrary technical boundaries.\n\nThe domain has natural "fault lines" — places where concepts change independently. An \`Order\` and its \`ShippingAddress\` are different concepts: an order can change its shipping address without otherwise changing. They should be separate objects.\n\nWhen you cut across natural seams, you create coupling: a change in one concept forces changes in another. When you cut at natural seams, each piece evolves independently.\n\nPractical heuristic: if you frequently need to pass around just part of an object, or if two attributes of an object change for different reasons, the object should probably be split. Let the domain's natural divisions guide boundaries.`,
    },
    {
      heading: 'Standalone Classes',
      body: `**Minimize dependencies for conceptual clarity.**\n\nA standalone class is one with minimal or no dependencies on other domain classes (beyond primitive types and standard library types). It is the most conceptually self-contained unit — you can understand it without understanding anything else.\n\nEvery dependency adds cognitive load. When a class has 8 collaborators, understanding it requires understanding 8 other things first. Standalone classes are immediately graspable.\n\nNot every class can be standalone, but the design goal is to maximize those that are. Value objects are natural candidates — \`Money\`, \`EmailAddress\`, \`DateRange\` stand alone. When a class is accumulating dependencies, ask: can some be extracted into a standalone value object?\n\nStandalone classes also tend to have the best test coverage — they need no mocking infrastructure.`,
    },
    {
      heading: 'Closure of Operations',
      body: `**Return the same type — enable fluent composition.**\n\nClosure of operations: an operation on a type returns the same type. This enables operations to be naturally composed without introducing foreign concepts.\n\n*Money with closure:*\n\`\`\`java\nMoney price    = Money.of(10, USD);\nMoney reduced  = price.minus(discount);    // Money → Money\nMoney withTax  = reduced.plus(tax);        // Money → Money\nMoney rounded  = withTax.roundToCents();   // Money → Money\n\`\`\`\n\nEach operation returns a \`Money\` — they can be chained fluently. No foreign types are introduced. The arithmetic of money stays within the \`Money\` type.\n\nClosure of operations is natural for value objects (money arithmetic, date arithmetic) and for collections (filter, map, reduce returning the same collection type). It enables declarative, compositional code that reads like the domain.`,
    },
    {
      heading: 'Declarative Design: The Goal',
      body: `**Express rules, not procedures.**\n\nDeclarative design is the destination that all supple design patterns lead toward: code that expresses *what* the business rules are, not *how* to implement them step by step.\n\n*Procedural:*\n\`\`\`java\nif (customer.getAge() >= 65\n    && customer.getYearsAsCustomer() >= 5) {\n  double discount = 0.15;\n  price = price * (1 - discount);\n}\n\`\`\`\n\n*Declarative (supple):*\n\`\`\`java\nif (seniorLoyalCustomer.isSatisfiedBy(customer)) {\n  price = price.applyDiscount(SENIOR_LOYALTY_DISCOUNT);\n}\n\`\`\`\n\nThe declarative form reads like domain language. The business rule is named (\`seniorLoyalCustomer\`), making it discoverable, independently testable, and modifiable in one place. The combination of intention-revealing names, side-effect-free functions, closure of operations, and the Specification pattern naturally produces this result.`,
    },
  ],
  prevLesson: 'ddd-implicit-concepts',
  nextLesson: 'ddd-architectural-patterns',
}
