import type { Lesson } from '../types'

export const solidPrinciples: Lesson = {
  slug: 'solid-principles',
  title: 'SOLID Principles',
  track: 'principles',
  lessonNumber: 2,
  tagline: 'Five object-oriented design principles — SRP, OCP, LSP, ISP, DIP — that make software easier to extend, test, and maintain.',
  keyConcepts: [
    {
      label: 'Single Responsibility Principle',
      description: 'A class should have only one reason to change. SRP is about cohesion: grouping things that change together.',
    },
    {
      label: 'Open / Closed Principle',
      description: 'Open for extension, closed for modification. Add behavior by writing new code, not modifying existing code — avoiding regressions.',
    },
    {
      label: 'Liskov Substitution Principle',
      description: 'Subtypes must be substitutable for their base types. LSP violations compile fine but surface as runtime exceptions or silent wrong results.',
    },
    {
      label: 'Interface Segregation Principle',
      description: 'Clients should not depend on methods they do not use. Narrow interfaces reduce coupling and isolate change.',
    },
    {
      label: 'Dependency Inversion Principle',
      description: 'Depend on abstractions, not concretions. Business logic and infrastructure both import a shared abstraction — making logic portable and testable.',
    },
  ],
  sections: [
    {
      heading: 'Single Responsibility Principle',
      body: `**A class should have only one reason to change.**\n\nSRP is about cohesion: grouping things that change together. If a class has multiple responsibilities, changes to one responsibility can break or require re-testing of unrelated functionality. The goal is stable, predictable change boundaries.\n\nA class that handles user authentication, sends emails, and formats reports is three classes, not one. Each concern should live in its own class so that changes to email formatting don't risk breaking authentication logic.`,
      visualizer: 'SolidPrinciplesVisualizer',
    },
    {
      heading: 'Open / Closed Principle',
      body: `**Open for extension — closed for modification.**\n\nOCP reduces the risk of regressions. When you add behavior by writing new code (not modifying existing code), you cannot break existing tests. The existing code path is unchanged and still verified.\n\nThe classic implementation: depend on an abstraction, add new implementations. Adding a new payment provider means adding a new class that implements \`PaymentGateway\`, not editing a switch statement in existing code.`,
    },
    {
      heading: 'Liskov Substitution Principle',
      body: `**Subtypes must be substitutable for their base types.**\n\nLSP violations surface as runtime exceptions, unexpected null returns, or silent wrong results. They compile fine — the type system cannot catch them. Only tests and runtime execution reveal the violation.\n\nThe canonical example: a \`Square\` that extends \`Rectangle\` and overrides \`setWidth\` to also set height violates LSP. Code that works correctly with a \`Rectangle\` (setting width and height independently) will silently break when given a \`Square\`.`,
    },
    {
      heading: 'Interface Segregation Principle',
      body: `**Clients should not depend on methods they do not use.**\n\nISP reduces coupling. When a class depends on a narrow interface, changes to unrelated methods cannot affect it. This is especially important at module boundaries where recompilation cascades become costly.\n\nPrefer many small, focused interfaces over one large "fat" interface. A \`Printable\` interface and a \`Saveable\` interface are better than a single \`Document\` interface that forces every implementor to support both.`,
    },
    {
      heading: 'Dependency Inversion Principle',
      body: `**Depend on abstractions, not concretions.**\n\nDIP inverts the traditional layering direction. Instead of business logic importing infrastructure classes, both sides import a shared abstraction. This makes business logic portable and independently testable — inject an \`InMemoryRepository\` in tests with no database needed.\n\nHigh-level modules should not depend on low-level modules. Both should depend on abstractions. Abstractions should not depend on details. Details should depend on abstractions.`,
    },
  ],
  prevLesson: 'clean-code',
  nextLesson: 'dry-kiss-yagni',
}
