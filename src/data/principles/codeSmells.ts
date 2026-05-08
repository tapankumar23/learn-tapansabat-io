import type { Lesson } from '../types'

export const codeSmells: Lesson = {
  slug: 'code-smells',
  title: 'Code Smells',
  track: 'principles',
  lessonNumber: 5,
  tagline: 'Seven classic code smells — God Class, Feature Envy, Primitive Obsession, Shotgun Surgery, Divergent Change, Deep Nesting, and Magic Numbers — and how to recognize them.',
  keyConcepts: [
    {
      label: 'God Class / Long Method',
      description: 'One class that knows and does everything. It has too many responsibilities, too many fields, and too many methods — the hub of the entire system.',
    },
    {
      label: 'Feature Envy',
      description: 'A method more interested in another class\'s data than its own. It belongs in the class it keeps reaching into.',
    },
    {
      label: 'Primitive Obsession',
      description: 'Using primitives where a domain object belongs. A Money type is safer and more expressive than a raw double.',
    },
    {
      label: 'Shotgun Surgery',
      description: 'One change requires edits in many unrelated places. This indicates that knowledge is scattered and not centralized.',
    },
  ],
  sections: [
    {
      heading: 'God Class / Long Method',
      body: `**One class that knows and does everything.**\n\nA God Class accumulates responsibilities over time through feature accretion. It becomes the hub of the system — everything imports it, nothing can be tested without it, and no one fully understands it. Long methods share the same problem at smaller scale.\n\nThe refactoring: apply Extract Class and Extract Method until each class has a single, clear responsibility. The result is a hub-and-spoke architecture replaced by a network of cohesive collaborators.`,
      visualizer: 'CodeSmellsVisualizer',
    },
    {
      heading: 'Feature Envy',
      body: `**A method more interested in another class's data than its own.**\n\nFeature Envy is a sign that behavior is in the wrong place. If a method calls five methods on \`Order\` and one on \`self\`, it probably belongs on \`Order\`.\n\nThe refactoring: Move Method. Move the envious method to the class it depends on most. This co-locates behavior and data, making both classes more cohesive.`,
    },
    {
      heading: 'Primitive Obsession',
      body: `**Using primitives where a domain object belongs.**\n\nA \`String phoneNumber\` has no validation, no formatting, and no operations. A \`PhoneNumber\` class encapsulates all three. Primitive obsession leads to validation logic scattered across the codebase, incompatible representations, and impossible-to-enforce invariants.\n\nDomain-Driven Design addresses this directly with Value Objects: immutable, self-validating objects that represent a concept in the domain model.`,
    },
    {
      heading: 'Shotgun Surgery',
      body: `**One change requires edits in many unrelated places.**\n\nShotgun Surgery indicates that a single concept is represented in multiple places — the opposite of DRY. Adding a new user role requires touching 12 different files: controllers, services, repositories, UI templates, tests.\n\nThe fix: centralize the knowledge. A single \`Role\` abstraction or a policy object that encodes role behavior eliminates the scattering.`,
    },
    {
      heading: 'Divergent Change',
      body: `**One class changed for many unrelated reasons.**\n\nDivergent Change is the inverse of Shotgun Surgery. If you find yourself changing the same class every time there's a new business rule, a new database, or a new UI requirement, the class has too many responsibilities.\n\nThe fix: Extract Class to separate concerns. Each extracted class changes for exactly one reason.`,
    },
    {
      heading: 'Deep Nesting',
      body: `**The Pyramid of Doom — cognitive load stacks like indentation.**\n\nDeep nesting forces the reader to track multiple conditions simultaneously. Each level of indentation adds to the mental stack the reader must maintain. Code with 5 levels of nesting is nearly impossible to follow.\n\nThe fix: Guard Clauses (return early for invalid states), Extract Method (move nested logic to named helpers), or restructure using polymorphism.`,
    },
    {
      heading: 'Magic Numbers & Strings',
      body: `**Unexplained literals that require a decoder ring to understand.**\n\nWhat does \`status == 3\` mean? What about \`retries < 5\`? Magic numbers and strings force the reader to cross-reference documentation, comments, or tribal knowledge to understand the code.\n\nThe fix: named constants and enums. \`status == OrderStatus.SHIPPED\` and \`retries < MAX_RETRY_ATTEMPTS\` are self-documenting. The constant lives in one place; change it once and every use is updated.`,
    },
  ],
  prevLesson: 'oo-design',
  nextLesson: 'refactoring-patterns',
}
