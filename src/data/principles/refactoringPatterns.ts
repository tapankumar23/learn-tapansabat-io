import type { Lesson } from '../types'

export const refactoringPatterns: Lesson = {
  slug: 'refactoring-patterns',
  title: 'Refactoring Patterns',
  track: 'principles',
  lessonNumber: 6,
  tagline: 'Six high-value refactoring patterns — Extract Method, Guard Clauses, Replace Conditional with Polymorphism, Introduce Parameter Object, Move Method, and Rename for Intent.',
  keyConcepts: [
    {
      label: 'Extract Method',
      description: 'When a comment explains a block, make that comment the method name. The comment disappears; the intent is encoded in the code itself.',
    },
    {
      label: 'Guard Clauses',
      description: 'Fail fast at the top so the happy path reads straight down. Invert conditions and return early to eliminate deep nesting.',
    },
    {
      label: 'Replace Conditional with Polymorphism',
      description: 'Adding a case should mean adding a file, not modifying one. Open/Closed in practice: new behavior via new classes.',
    },
    {
      label: 'Introduce Parameter Object',
      description: 'When parameters travel together, they belong in a class. Groups related data, reduces argument list length, and adds a place to put behavior.',
    },
  ],
  sections: [
    {
      heading: 'Extract Method',
      body: `**When a comment explains a block, make that comment the method name.**\n\nIf you feel the need to write a comment explaining what a block of code does, that's a signal to extract it into a method whose name *is* the explanation. The comment disappears because it's no longer needed — the intent is encoded directly in the code.\n\nExtract Method also enables reuse, reduces function length, and makes unit testing possible at a finer granularity.`,
      visualizer: 'RefactoringPatternsVisualizer',
    },
    {
      heading: 'Guard Clauses',
      body: `**Fail fast at the top so the happy path reads straight down.**\n\nDeep nesting from nested if-else chains is eliminated by inverting the conditions and returning (or throwing) early. Each guard clause handles an edge case and gets it out of the way, leaving the main logic of the function unindented and easy to follow.\n\n\`\`\`java\n// Before\nif (user != null) {\n  if (user.isActive()) {\n    // happy path 3 levels deep\n  }\n}\n\n// After\nif (user == null) return;\nif (!user.isActive()) return;\n// happy path at top level\n\`\`\``,
    },
    {
      heading: 'Replace Conditional with Polymorphism',
      body: `**Adding a case should mean adding a file, not modifying one.**\n\nA switch statement that dispatches on a type or status is a violation of OCP waiting to happen. Every new case requires modifying existing, tested code.\n\nReplace the switch with a polymorphic type: define an interface, implement it for each case, and let the runtime dispatch. Adding a new payment type means adding a new \`PaymentProcessor\` implementation — the routing code never changes.`,
    },
    {
      heading: 'Introduce Parameter Object',
      body: `**When parameters travel together, they belong in a class.**\n\nA method with five parameters that always appear together (\`startDate\`, \`endDate\`, \`userId\`, \`region\`, \`currency\`) is telling you that these parameters form a concept. Extract them into a \`ReportFilter\` class.\n\nThe benefits: shorter argument lists, a single place to add validation and behavior related to the group, and a reusable concept that can be named and referenced throughout the codebase.`,
    },
    {
      heading: 'Move Method',
      body: `**Methods should live where the data they need lives.**\n\nFeature Envy (a method that uses another class's data more than its own) is fixed by Move Method. Identify which class the method is most attracted to, move it there, and update all call sites.\n\nThe result: both classes become more cohesive. The original class has fewer responsibilities; the target class has the behavior that belongs with its data.`,
    },
    {
      heading: 'Rename for Intent',
      body: `**The cheapest, highest-leverage refactoring.**\n\nRenaming is free — it costs milliseconds with modern IDE refactoring tools and changes no behavior. Yet a single rename from \`process()\` to \`applyDiscountIfEligible()\` can permanently improve a reader's understanding of the codebase.\n\nRename aggressively and early. If you have to think about what a name means, rename it. The next reader (including future you) will thank you.`,
    },
  ],
  prevLesson: 'code-smells',
  nextLesson: 'defensive-advanced',
}
