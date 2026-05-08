import type { Lesson } from '../types'

export const defensiveAdvanced: Lesson = {
  slug: 'defensive-advanced',
  title: 'Defensive & Advanced Patterns',
  track: 'principles',
  lessonNumber: 7,
  tagline: 'Separation of Concerns, Defensive vs Offensive Programming, Dependency Injection, and Design by Contract — the architectural principles behind resilient, testable systems.',
  keyConcepts: [
    {
      label: 'Separation of Concerns',
      description: 'Each layer answers exactly one question. HTTP handling, business logic, and persistence are independent layers that can evolve independently.',
    },
    {
      label: 'Defensive vs Offensive Programming',
      description: 'Graceful at the border — loud inside. Validate inputs at system boundaries; use assertions aggressively inside to surface bugs early.',
    },
    {
      label: 'Dependency Injection & IoC',
      description: 'Declare dependencies — don\'t create them. Inversion of Control moves object creation to a container, making every class independently testable.',
    },
    {
      label: 'Design by Contract',
      description: 'Preconditions, postconditions, and invariants. Each component specifies exactly what it requires and guarantees — making integration reliable.',
    },
  ],
  sections: [
    {
      heading: 'Separation of Concerns (SoC)',
      body: `**Each layer answers exactly one question.**\n\nSoC is the organizing principle behind layered architecture, hexagonal architecture, and microservices. The HTTP layer handles request parsing and response formatting. The service layer encodes business rules. The repository layer handles persistence. None of these layers should know about the others' implementation details.\n\nWhen concerns are properly separated, you can swap the database without touching business logic, and you can test business logic without spinning up a web server.`,
      visualizer: 'DefensiveAdvancedVisualizer',
    },
    {
      heading: 'Defensive vs. Offensive Programming',
      body: `**Graceful at the border — loud inside.**\n\nAt system boundaries (HTTP endpoints, message consumers, file readers), be defensive: validate all inputs, return meaningful error responses, handle unexpected formats gracefully. Bad data from external sources is expected.\n\nInside the system, be offensive: use assertions aggressively, throw exceptions on violated invariants, fail loudly rather than silently. A null that shouldn't exist should throw immediately, not propagate 20 call frames before causing a confusing error.`,
    },
    {
      heading: 'Dependency Injection & IoC',
      body: `**Declare dependencies — don't create them.**\n\nInversion of Control (IoC) moves the responsibility for creating objects out of the class that uses them and into an external container or factory. Dependency Injection is the most common pattern for achieving IoC.\n\nThe benefit: every class becomes independently testable. Inject a mock repository, a fake email sender, or an in-memory cache in tests. The class under test never knows or cares about the real implementations. Spring, Guice, and Dagger are popular IoC containers for Java; similar patterns exist in every modern language.`,
    },
    {
      heading: 'Design by Contract (DbC)',
      body: `**Preconditions · Postconditions · Invariants.**\n\nDesign by Contract formalizes the agreement between a caller and a callee:\n\n- **Preconditions**: what the caller must guarantee before calling (e.g., \`amount > 0\`)\n- **Postconditions**: what the callee guarantees after returning (e.g., \`account.balance == old.balance - amount\`)\n- **Invariants**: properties that must hold at all observable states (e.g., \`balance >= 0\`)\n\nEven without a formal DbC language, documenting and asserting these contracts catches integration bugs early and makes component behavior explicit and testable.`,
    },
  ],
  prevLesson: 'refactoring-patterns',
  nextLesson: 'clean-code',
}
