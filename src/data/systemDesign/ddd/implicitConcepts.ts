import type { Lesson } from '../../types'

export const implicitConcepts: Lesson = {
  slug: 'ddd-implicit-concepts',
  title: 'Making Implicit Concepts Explicit',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 5,
  tagline: 'Mining the domain language for hidden concepts — constraints as objects, processes as domain services, and the Specification pattern for composable, named business rules.',
  keyConcepts: [
    {
      label: 'Implicit Concepts',
      description: 'Domain concepts that are real and important to domain experts but have no explicit representation in the model — they exist only as conditions and comments scattered in code.',
    },
    {
      label: 'Constraints',
      description: 'Business rules that restrict the allowable state of a domain object. Making constraints explicit as named Value Objects separates invariant-checking from the state they protect.',
    },
    {
      label: 'Specification Pattern',
      description: 'A Value Object that encapsulates a business rule as a predicate. Specifications can be named, tested, and composed (AND, OR, NOT) for use in validation, selection, and construction.',
    },
    {
      label: 'Domain Processes',
      description: 'Multi-step business workflows that transform or evaluate domain objects. When a process is complex enough to have a name in the domain, extract it as a Domain Service.',
    },
  ],
  sections: [
    {
      heading: 'The Hidden Concept Problem',
      body: `**Unnamed concepts live in code as conditions.**\n\nEvery domain has concepts that are real and important to domain experts but that developers initially fail to model explicitly. Instead, these concepts exist as conditions, comments, or magic numbers scattered across the codebase.\n\nExample: an insurance company has the concept of a "Lapsed Policy" — a policy where premiums haven't been paid for 30 days. Initially, this appears in code as: \`if (policy.daysSinceLastPayment() > 30)\`. This condition *is* the concept "lapsed policy" — but it is never named.\n\nWhen the concept is unnamed:\n- The rule is duplicated in every place that needs to check it\n- Changing the 30-day threshold requires a codebase search\n- Domain experts can't point to it in the code\n- Conversations about "lapsed policies" have no code counterpart\n\nMaking it explicit — a \`LapsedPolicySpecification\` — fixes all of this at once.`,
      visualizer: 'ImplicitConceptsVisualizer',
    },
    {
      heading: 'Mining the Language',
      body: `**Listen for unnamed concepts in conversations.**\n\nImplicit concepts reveal themselves through how domain experts talk. Signals to watch for:\n\n- **Repeated explanations**: if domain experts explain the same concept three times in different sessions, it deserves a name and a class.\n- **Awkward code**: if implementing something requires a paragraph of comments, there's probably an implicit concept to extract.\n- **Missing vocabulary**: when developers say "the thing that checks if..." — that "thing" should probably be a named class.\n- **Conditional chains**: a long \`if/else if\` chain often encodes a business classification that deserves explicit representation.\n\nEvans also advises reading domain literature — industry manuals, regulatory documents, textbooks. These surface canonical concepts that practitioners take for granted and may never explicitly mention in conversations.`,
    },
    {
      heading: 'Constraints as Objects',
      body: `**Business rules that restrict state — make them first-class.**\n\nA constraint is a business rule that restricts the allowable states of a domain object. Constraints are often embedded invisibly in validation methods or guard clauses.\n\n*Before — implicit constraint:*\n\`\`\`java\npublic void addBid(Bid bid) {\n  if (bid.getAmount().compareTo(this.currentPrice) <= 0) {\n    throw new IllegalArgumentException(\n      "Bid must exceed current price"\n    );\n  }\n  this.bids.add(bid);\n}\n\`\`\`\n\n*After — explicit constraint:*\n\`\`\`java\npublic class BidMustExceedCurrentPrice {\n  public boolean isSatisfied(Bid bid, Auction auction) {\n    return bid.getAmount().isGreaterThan(auction.getCurrentPrice());\n  }\n}\n\`\`\`\n\nThe extracted constraint is named, testable in isolation, and sharable across validation, selection, and reporting. A domain expert can review it.`,
    },
    {
      heading: 'Specification Pattern',
      body: `**Composable, named business rules.**\n\nThe Specification pattern (Evans & Fowler) encapsulates a business rule as a predicate object. A specification is a Value Object with a single \`isSatisfiedBy(candidate)\` method.\n\n\`\`\`java\npublic interface Specification<T> {\n  boolean isSatisfiedBy(T candidate);\n  default Specification<T> and(Specification<T> other) {\n    return candidate -> this.isSatisfiedBy(candidate)\n                     && other.isSatisfiedBy(candidate);\n  }\n  default Specification<T> or(Specification<T> other) {\n    return candidate -> this.isSatisfiedBy(candidate)\n                     || other.isSatisfiedBy(candidate);\n  }\n  default Specification<T> not() {\n    return candidate -> !this.isSatisfiedBy(candidate);\n  }\n}\n\n// Readable, composable business rules\nSpecification<Customer> eligible =\n  new SeniorCustomer(65)\n    .and(new LoyalCustomer(5))\n    .and(new ActiveAccount());\n\nif (eligible.isSatisfiedBy(customer)) applyDiscount(customer);\n\`\`\`\n\nComposability is the key: each rule is independently testable and named in domain language.`,
    },
    {
      heading: 'Three Uses of Specification',
      body: `**Validation, selection, and construction.**\n\nEvans identifies three distinct uses for the Specification pattern — and using the same object for all three eliminates duplication of the business rule:\n\n1. **Validation**: check whether an object satisfies a rule.\n\`\`\`java\nif (!eligible.isSatisfiedBy(customer)) throw new IneligibleCustomerException();\n\`\`\`\n\n2. **Selection (querying)**: filter a collection or build a database query.\n\`\`\`java\ncustomers.stream()\n  .filter(eligible::isSatisfiedBy)\n  .toList();\n// Or: translate to a SQL WHERE clause for efficient database selection\n\`\`\`\n\n3. **Construction**: create test objects or fixtures that satisfy the specification.\n\`\`\`java\n// A factory that knows how to construct a qualifying test customer\nCustomer testCustomer = CustomerFactory.satisfying(eligible);\n\`\`\`\n\nThe same specification object serves three purposes — write the business rule once, use it everywhere.`,
    },
    {
      heading: 'Processes as Domain Services',
      body: `**Complex workflows deserve names too.**\n\nA process is a multi-step procedure that transforms domain state or computes a result. When a process is complex enough to have a name in the domain — "loan approval", "route planning", "capacity calculation" — it should have an explicit representation in the model.\n\nSimple processes: a method on an entity or value object.\n\nComplex processes that span multiple domain objects: a Domain Service.\n\n\`\`\`java\npublic class LoanApprovalProcess {\n  public ApprovalDecision evaluate(LoanApplication application) {\n    CreditScore score = creditBureau.getScore(application.applicant());\n    RiskProfile risk = riskModel.assess(application, score);\n    return approvalRules.decide(application, risk);\n  }\n}\n\`\`\`\n\nThe loan approval process now exists as a named domain concept. Domain experts can review the code. Test scenarios map to it directly. Changes in approval rules are localized to this class.`,
    },
    {
      heading: 'Five Categories of Hidden Concepts',
      body: `**Common patterns of implicit domain concepts.**\n\n1. **Classification rules** — "a premium customer is one who has spent more than $1000 in the last year." If this condition appears in multiple places, it's a hidden \`PremiumCustomerSpec\`.\n\n2. **Business exceptions** — "an overdue invoice" is not just an invoice with a past due date. It's a domain concept that may trigger collection procedures, late fees, and reporting. Name it.\n\n3. **Roles** — the same person may be a "buyer" in one context and a "seller" in another. These are different roles deserving separate representations, not boolean flags on a \`User\` entity.\n\n4. **Derived facts** — "estimated delivery date" is a complex calculation involving warehouse availability, shipping zone, carrier schedules. When that calculation has a name, give it a class.\n\n5. **Policies** — "the late payment policy" is a domain concept, not a magic constant. It should be a named, configurable object — especially when business stakeholders need to change it without a deployment.`,
    },
  ],
  prevLesson: 'ddd-domain-events',
  nextLesson: 'ddd-supple-design',
}
