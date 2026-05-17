import type { Lesson } from '../../types'

export const knowledgeCrunching: Lesson = {
  slug: 'ddd-knowledge-crunching',
  title: 'Knowledge Crunching',
  track: 'system-design',
  subTrack: 'ddd',
  lessonNumber: 1,
  tagline: 'How domain models emerge through intensive collaboration with domain experts — knowledge crunching, model-driven design, breakthrough moments, and the continuous refinement cycle at the heart of DDD.',
  keyConcepts: [
    {
      label: 'Knowledge Crunching',
      description: 'The intensive, iterative process of extracting, refining, and organizing domain knowledge from domain experts into a useful model — the engine behind all DDD practice.',
    },
    {
      label: 'Model-Driven Design',
      description: 'The code directly reflects the domain model. Model classes map to business concepts; operations mirror domain behaviors. Model and code evolve together, never diverging.',
    },
    {
      label: 'Breakthrough',
      description: 'A moment when a better model suddenly emerges — often after weeks of iteration — that resolves confusion, simplifies the design, and aligns perfectly with domain expert understanding.',
    },
    {
      label: 'Continuous Learning',
      description: 'Domain understanding deepens throughout the project. Developers become domain experts; domain experts learn what software can do. The model improves as knowledge improves.',
    },
  ],
  sections: [
    {
      heading: 'What Is Knowledge Crunching?',
      body: `**Extracting insight from domain experts.**\n\nKnowledge crunching is the intensive, iterative process of extracting, organizing, and refining domain knowledge into a useful model. It is not a phase — it happens continuously throughout a project.\n\nA developer sits with a loan officer and tries to understand how loans work. They draw diagrams, write pseudocode, ask "what happens when...?", and watch the domain expert react. The domain expert doesn't think in UML — they think in business scenarios. The developer's job is to extract that tacit knowledge and distill it into precise, useful abstractions.\n\nWithout knowledge crunching, models are invented by developers rather than discovered from the domain — producing software that solves the wrong problem precisely.`,
      visualizer: 'KnowledgeCrunchingVisualizer',
    },
    {
      heading: 'Domain Experts as Partners',
      body: `**Developers become students; experts become co-architects.**\n\nDomain experts hold the knowledge; developers hold the technical skills to model it. The crucial insight in Evans' approach: these roles must collaborate deeply and continuously — not just at requirements-gathering checkpoints.\n\nEffective knowledge crunching looks like:\n- Developers and domain experts working side-by-side on concrete scenarios ("what happens to an overdrawn account when a transfer is requested?")\n- Rapid prototype sketching in whiteboard sessions — not formal requirements documents\n- Domain experts correcting developer misconceptions early ("no, a 'lapsed policy' and a 'cancelled policy' are very different things")\n- Developers feeding back their understanding in domain language, letting experts validate or correct it\n\nThe partnership produces models that domain experts recognize as accurate — the most critical quality signal in DDD.`,
    },
    {
      heading: 'Model-Driven Design',
      body: `**Code is the model.**\n\nIn Model-Driven Design (MDD), the domain model is not a separate artifact (a UML diagram) that gets translated into code. The code *is* the model. When the model changes, the code changes — they are the same thing expressed in different forms.\n\nThis means:\n- Domain concepts become classes, not database tables\n- Business operations become methods with domain-meaningful names\n- Business invariants are enforced by the objects themselves, not by external validation scripts\n- Naming in code matches naming in conversations with domain experts exactly\n\nWhen developers must translate between "the model" and "the code", drift accumulates silently. By the time a UML diagram is three months old and has been implemented, it no longer reflects reality. MDD eliminates the translation step — the model is always current because it *is* the code.`,
    },
    {
      heading: 'Hands-On Modelers',
      body: `**No specialization between modeler and coder.**\n\nEvans argues strongly: the people who design the model must also be the people who write the code, and vice versa. Splitting "architecture/modeling" from "implementation" destroys the feedback loop that keeps the model healthy.\n\nWhen an architect designs the model but doesn't write the code:\n- Implementation reveals problems the architect doesn't see and can't fix in real time\n- The coder makes local decisions that gradually diverge from the model\n- The architect updates diagrams that coders ignore because they're perpetually out of date\n\nWhen the modeler writes the code:\n- Implementation problems immediately feed back into the model\n- The model stays grounded in what is actually implementable\n- Every coding decision is a modeling decision, made by someone who understands both sides`,
    },
    {
      heading: 'The Breakthrough Pattern',
      body: `**When the model suddenly becomes clear.**\n\nEvans describes a pattern that occurs in almost every significant DDD project: after a period of confusion and struggling with a clunky model, a breakthrough suddenly occurs. The team discovers a better way to think about the domain that resolves the confusion, simplifies the design, and aligns with what domain experts actually meant all along.\n\nBreakthroughs are disorienting — they require refactoring significant amounts of code. But they are immensely valuable. The model after a breakthrough is qualitatively better: it solves problems that were intractable before, makes new requirements easier to implement, and resonates with domain experts.\n\nBreakthroughs cannot be scheduled — but you can create the conditions for them: continuous close collaboration with domain experts, genuine willingness to refactor, and constant critical reflection on whether the current model truly captures the domain.`,
    },
    {
      heading: 'Continuous Refinement',
      body: `**The model improves as knowledge improves.**\n\nDomain understanding is not static. As developers work in a domain, they learn more. As domain experts interact with the software, they discover better ways to articulate their concepts. As the business evolves, the domain itself changes.\n\nEffective DDD teams treat refactoring as a continuous activity, not a special phase. When a better model is discovered, refactoring begins immediately. The longer a suboptimal model persists in code, the more expensive it is to change — because other code accumulates against it.\n\nEvans' advice: maintain a habit of deep reflection on the model. Ask regularly: "Does this design reflect how domain experts actually think? Are there concepts we've been ignoring? Have we made something complicated that is simple in the domain?"`,
    },
    {
      heading: 'Ingredients of Effective Knowledge Crunching',
      body: `**Six practices that make it work.**\n\n1. **Scenario walkthroughs**: walk through concrete business scenarios step by step with domain experts, not abstract requirements lists.\n2. **Prototype and validate quickly**: sketch models rapidly and show them to domain experts for immediate feedback — don't spend weeks polishing a model that turns out to be wrong.\n3. **Maintain a glossary**: write down domain terms as they emerge, with definitions agreed by both parties. Disagreements about terms signal modeling decisions.\n4. **Look for analogy and metaphor**: domain experts often explain things through analogies — these can reveal the right abstraction.\n5. **Follow the language**: when domain experts argue about terminology, it signals a modeling decision point — dig in, don't smooth it over.\n6. **Name things explicitly**: every concept deserves an explicit name. Unnamed concepts become code comments or boolean flags that erode model clarity over time.`,
    },
  ],
  nextLesson: 'ddd-building-blocks',
}
