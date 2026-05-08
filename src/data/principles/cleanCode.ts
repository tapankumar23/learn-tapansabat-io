import type { Lesson } from '../types'

export const cleanCode: Lesson = {
  slug: 'clean-code',
  title: 'Clean Code Fundamentals',
  track: 'principles',
  lessonNumber: 1,
  tagline: 'Naming, functions, abstraction, comments, and formatting — the craft of writing code that humans can read and maintain.',
  keyConcepts: [
    {
      label: 'Naming',
      description: 'Reveal intent in the name itself. Good names are the cheapest documentation you can write — they front-load the explanation once.',
    },
    {
      label: 'Single Responsibility Functions',
      description: 'A function does one thing if you can describe it without using "and". Small, focused functions are easy to name, test, reuse, and delete.',
    },
    {
      label: 'Single Level of Abstraction',
      description: 'Every function operates at one consistent zoom level — avoid mixing DB queries, business logic, and HTML rendering in the same function.',
    },
    {
      label: 'Meaningful Comments',
      description: 'Comments should explain why, not what. Treat every comment as a failure to make the code itself clear — then write the comment anyway when needed.',
    },
  ],
  sections: [
    {
      heading: 'Naming',
      body: `**Reveal intent, reduce cognitive load.**\n\nGood names are the cheapest documentation you can write. Every time you force a reader to pause and decode a name, you break their flow. Name for the reader who will encounter this code 6 months from now — often you.\n\nShort forms like \`url\`, \`id\`, \`dto\`, \`ctx\` carry universal meaning in their domain — they're fine. Hungarian notation (\`strName\`, \`bIsValid\`) is obsolete; the IDE already knows the type. The goal is to name for *intent*, not for type.\n\n- Bad: \`d\`, \`temp\`, \`x2\`, \`fn\`, \`data\`\n- Good: \`daysSinceLastLogin\`, \`runningTotal\`, \`discountedPrice\`, \`userEmail\`, \`getFlaggedCells\``,
      visualizer: 'CleanCodeVisualizer',
    },
    {
      heading: 'Functions',
      body: `**Do one thing, name it well, keep arguments minimal.**\n\nFunctions are the primary unit of composition in most codebases. A function that does one thing is easy to name, easy to test, easy to reuse, and easy to delete.\n\nThe "and" test: if you can't describe what a function does in one sentence without using the word "and", it does too much. Split them.\n\nWhen side effects are unavoidable (DB writes, emails, logging), isolate them at the system edges. The core business logic should be pure and testable without mocks — the core insight behind hexagonal architecture and functional core / imperative shell.`,
    },
    {
      heading: 'Single Level of Abstraction (SLA)',
      body: `**Every function operates at one consistent zoom level.**\n\nMixing abstraction levels in a single function forces the reader to context-switch between zoom levels mid-read. Extract low-level operations into well-named helpers so the calling function reads like a policy, not an implementation.\n\n- Mixed: DB query + business logic + HTML generation in one function\n- Clean: \`fetchActivePremiumUsers()\`, \`buildUserListHtml(users)\`, \`response.write(html)\` — all high-level in the top function`,
    },
    {
      heading: 'Comments',
      body: `**Comments that explain why — not what — are worth keeping.**\n\nEvery comment is a failure to make the code itself clear — that's not a reason to avoid comments, it's a reason to treat them as a last resort. Prefer expressive code. When a comment is necessary, make it explain the *why* (the business reason, the constraint, the gotcha), not the *what* (which the code already shows).\n\nDelete commented-out code. It's not a safety net — that's what version control is for.`,
    },
    {
      heading: 'Formatting & Structure',
      body: `**Consistent layout removes cognitive friction.**\n\nFormatting is a communication tool. It signals to the reader how the code is structured before they read a single keyword. Consistent indentation, blank lines between logical blocks, and a predictable file layout reduce the mental effort needed to navigate a codebase.\n\nUse a formatter (Prettier, gofmt, Black) and commit to it team-wide. The specific rules matter less than the consistency.`,
    },
  ],
  prevLesson: 'defensive-advanced',
  nextLesson: 'solid-principles',
}
