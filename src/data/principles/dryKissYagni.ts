import type { Lesson } from '../types'

export const dryKissYagni: Lesson = {
  slug: 'dry-kiss-yagni',
  title: 'DRY · KISS · YAGNI',
  track: 'principles',
  lessonNumber: 3,
  tagline: 'Three complementary principles: eliminate duplication of knowledge, prefer simplicity, and resist building features before they are needed.',
  keyConcepts: [
    {
      label: 'DRY — Don\'t Repeat Yourself',
      description: 'Every piece of knowledge must have a single, unambiguous representation in the system. DRY is about knowledge, not syntax.',
    },
    {
      label: 'KISS — Keep It Simple',
      description: 'Prefer the simplest solution that works — not the cleverest. Complexity hides bugs; the clever solution is a single point of failure.',
    },
    {
      label: 'YAGNI — You Aren\'t Gonna Need It',
      description: 'Implement things when you actually need them, never when you just foresee you might. Speculative code adds dead lines that still need reading, testing, and maintaining.',
    },
    {
      label: 'Boy Scout Rule',
      description: 'Always leave the code cleaner than you found it. Each micro-cleanup takes seconds; compounded over months the codebase improves without dedicated refactoring sprints.',
    },
  ],
  sections: [
    {
      heading: 'DRY — Don\'t Repeat Yourself',
      body: `**Every piece of knowledge must have a single, unambiguous representation in the system.**\n\nDRY is about knowledge, not syntax. The goal: a business rule lives in exactly one place. Change it once; the entire system reflects the update.\n\nDuplicated code is only a symptom. The real problem is duplicated *knowledge* — two places in the system that must be kept in sync manually. Accidental code that looks the same but represents different concepts should *not* be merged (that would create false coupling).`,
      visualizer: 'DryKissYagniVisualizer',
    },
    {
      heading: 'KISS — Keep It Simple, Stupid',
      body: `**Prefer the simplest solution that works — not the cleverest.**\n\nComplexity hides bugs. A "clever" single regex that encodes five validation rules is a single point of failure — one wrong character breaks all five rules invisibly. A multi-step version lets you test, read, and debug each constraint independently.\n\nSimplicity is not the same as easy. Simple code can require significant upfront design effort. The payoff is that simple code is easier to understand, debug, and change for the lifetime of the project.`,
    },
    {
      heading: 'YAGNI — You Aren\'t Gonna Need It',
      body: `**Implement things when you actually need them, never when you just foresee you might need them.**\n\nThe speculative code has 3 dependencies that will never be used and 650+ dead lines — all of which need reading, testing, and maintaining forever. Every line of code is a liability, not an asset. Functionality you build today and don't use is functionality you maintain, document, and debug for free.\n\nAgile development exists precisely to address this: deliver the smallest increment that provides value, then respond to actual requirements as they emerge.`,
    },
    {
      heading: 'Boy Scout Rule',
      body: `**Always leave the code cleaner than you found it.**\n\nEach micro-cleanup takes seconds. Compounded across a team over months, the codebase improves organically without needing dedicated "refactoring sprints." Rename a confusing variable. Extract a helper. Delete a dead comment. These small acts of stewardship compound into significantly cleaner systems over time.`,
    },
    {
      heading: 'Fail Fast',
      body: `**Surface errors at the earliest possible moment — close to the source.**\n\nThe golden rule: validate at the border of your system (HTTP endpoints, CLI args, file inputs, external API responses). Assert invariants everywhere else inside. Bad data should never travel far.\n\nA null pointer exception thrown 20 call frames away from where the null was introduced is nearly impossible to debug. An \`IllegalArgumentException\` thrown at the entry point with a clear message ("userId cannot be null") is self-documenting and immediately actionable.`,
    },
  ],
  prevLesson: 'solid-principles',
  nextLesson: 'oo-design',
}
