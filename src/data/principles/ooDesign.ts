import type { Lesson } from '../types'

export const ooDesign: Lesson = {
  slug: 'oo-design',
  title: 'OO Design Principles',
  track: 'principles',
  lessonNumber: 4,
  tagline: 'Composition over inheritance, Law of Demeter, Tell-Don\'t-Ask, Command-Query Separation, and the Principle of Least Astonishment.',
  keyConcepts: [
    {
      label: 'Composition over Inheritance',
      description: 'Prefer HAS-A over IS-A for behaviour sharing. Inheritance couples the subclass to the parent\'s implementation; composition keeps concerns independent.',
    },
    {
      label: 'Law of Demeter',
      description: 'Only talk to your immediate friends — count the dots. Each unit should have limited knowledge about other units and only interact with closely related objects.',
    },
    {
      label: 'Tell Don\'t Ask',
      description: 'Delegate decisions to the object that owns the data. Ask an object to do something; don\'t ask for its data and make the decision yourself.',
    },
    {
      label: 'Command Query Separation (CQS)',
      description: 'A method either changes state OR returns data — never both. Commands have side effects; queries are pure and referentially transparent.',
    },
  ],
  sections: [
    {
      heading: 'Composition over Inheritance',
      body: `**Prefer HAS-A over IS-A for behaviour sharing.**\n\nInheritance couples the subclass tightly to the parent class's implementation. Changes to the parent can silently break subclasses. Deep hierarchies are hard to reason about and even harder to test in isolation.\n\nComposition gives you the same code reuse without the coupling. A \`Logger\` injected into a \`UserService\` can be swapped, mocked, or extended without touching \`UserService\`. An \`AudioLogger extends Logger\` cannot be so easily decoupled.`,
      visualizer: 'OoDesignVisualizer',
    },
    {
      heading: 'Law of Demeter',
      body: `**Only talk to your immediate friends — count the dots.**\n\nThe Law of Demeter (principle of least knowledge) says a method should only call methods on: itself, its parameters, objects it created, and its direct component objects.\n\n- Violation: \`order.getCustomer().getAddress().getCity()\`\n- Compliant: \`order.getShippingCity()\`\n\nChained calls expose internal structure, creating tight coupling. If the internal structure of \`Customer\` changes, every call site that traverses it must be updated.`,
    },
    {
      heading: 'Tell Don\'t Ask',
      body: `**Delegate decisions to the object that owns the data.**\n\nTell Don't Ask is a natural complement to encapsulation. Instead of querying an object's state and then making a decision externally, tell the object what to do and let it use its own state to decide how.\n\n- Ask (bad): \`if (account.getBalance() >= amount) { account.debit(amount); }\`\n- Tell (good): \`account.debit(amount)\` — the account knows its own balance and throws if insufficient.\n\nThis keeps behavior close to the data that drives it, reducing duplication and making each class responsible for its own invariants.`,
    },
    {
      heading: 'Command Query Separation (CQS)',
      body: `**A method either changes state OR returns data — never both.**\n\nCommands perform an action and return void. Queries return data and have no side effects. This separation makes code dramatically easier to reason about — you can call a query any number of times without fear of changing program state.\n\nThe classic violation is \`pop()\` on a stack (removes and returns). CQS would split this into \`peek()\` (query) and \`remove()\` (command). Many practical systems bend this rule for performance, but understanding the trade-off is essential.`,
    },
    {
      heading: 'Principle of Least Astonishment (POLA)',
      body: `**Code should do exactly what its name suggests — nothing more.**\n\nA method named \`getUser()\` that deletes the user's session as a side effect violates POLA. Anyone reading the call site expects a read-only operation. The surprise is a bug waiting to happen.\n\nDesign interfaces so that correct usage is natural and incorrect usage is difficult or impossible. Names, signatures, and behavior should form a consistent mental model that requires no surprises to work with.`,
    },
  ],
  prevLesson: 'dry-kiss-yagni',
  nextLesson: 'code-smells',
}
