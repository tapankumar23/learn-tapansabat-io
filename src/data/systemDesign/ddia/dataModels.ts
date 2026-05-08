import type { Lesson } from '../../types'

export const dataModels: Lesson = {
  slug: 'ddia-data-models',
  title: 'Data Models',
  track: 'system-design',
  subTrack: 'ddia',
  lessonNumber: 2,
  tagline: 'Relational, document, and graph models — how each represents many-to-many relationships, when each excels, and how query languages reflect the underlying model.',
  keyConcepts: [
    {
      label: 'Relational Model',
      description: 'Tables, joins, and normalization. Handles many-to-many relationships naturally but creates an impedance mismatch with in-memory objects.',
    },
    {
      label: 'Document Model',
      description: 'JSON documents store related data together — one fetch, self-contained, schema flexible. Best for one-to-many trees with no many-to-many joins.',
    },
    {
      label: 'Graph Model',
      description: 'When everything is related to everything — social networks, roads, dependencies. Property graphs and triple-stores excel at multi-hop traversals.',
    },
    {
      label: 'Schema-on-Write vs Schema-on-Read',
      description: 'Relational databases enforce schema at write time; document databases check at read time. Each has different migration costs and flexibility trade-offs.',
    },
  ],
  sections: [
    {
      heading: 'Historical Models & Many-to-Many',
      body: `**IBM's IMS (1968) used a hierarchical tree. CODASYL offered a network model. The relational model replaced both — but why?**\n\nThe hierarchical model (IMS) stored records in a tree. Many-to-many relationships required denormalization or application-level joins — duplicating data and causing consistency problems. CODASYL's network model added pointers between records, but programmers had to navigate explicit access paths, making schema changes catastrophically difficult.\n\nCodd's relational model proposed a radical simplification: store all data in relations (tables), query with a high-level declarative language (SQL), and let the optimizer choose the access path. Schema changes no longer required rewriting application code.`,
      visualizer: 'DataModelsVisualizer',
    },
    {
      heading: 'The Relational Model',
      body: `**Tables, joins, normalization — and the impedance mismatch between relational rows and in-memory objects.**\n\nNormalization eliminates redundancy by storing each fact once. A \`users\` table and an \`addresses\` table are joined at query time. This is perfect for consistency but creates an impedance mismatch: in-memory objects with nested structures must be assembled from multiple rows.\n\nORMs (Hibernate, ActiveRecord) reduce the boilerplate but don't eliminate the conceptual mismatch. When the domain model is deeply nested (e.g., a LinkedIn profile with multiple positions, each with multiple skills), the relational model requires many tables and many joins.`,
    },
    {
      heading: 'The Document Model',
      body: `**JSON documents store related data together. One fetch, self-contained, schema flexible.**\n\nDocument databases (MongoDB, CouchDB) store related data in a single document — a LinkedIn profile is one JSON object with nested arrays for positions and skills. No joins needed for reads; the document is self-contained.\n\nThe tradeoff: many-to-many relationships are awkward. If multiple documents reference the same entity (e.g., a shared organization), updates must touch every document. Document models work best for one-to-many trees where the root has poor locality in the relational model.`,
    },
    {
      heading: 'Relational vs Document — Interactive',
      body: `**Same resume data, two models. Toggle to see how each represents it.**\n\nA resume with one person, multiple jobs, multiple schools, and multiple contact methods:\n\n- **Relational**: \`person\`, \`jobs\`, \`education\`, \`contacts\` tables joined by foreign keys. Normalized, consistent, requires 4 queries or 1 complex join.\n- **Document**: one JSON blob. Self-contained, fetched in one read, but updating a shared \`company\` entity requires touching every resume that references it.\n\nThe right choice depends on access patterns: mostly reads of the whole profile → document. Heavy writes with shared entities → relational.`,
    },
    {
      heading: 'The Graph Model',
      body: `**When everything is related to everything — social networks, roads, dependencies. Property graphs and triple-stores.**\n\nGraphs consist of vertices (nodes) and edges (relationships), both with arbitrary key-value properties. Cypher (Neo4j) and SPARQL are declarative query languages for graphs that express multi-hop traversals naturally.\n\nExample: "find the mutual friends of Alice and Bob who live in London" is one Cypher query. In SQL, it requires multiple self-joins. The graph model excels when the relationships between entities are as important as the entities themselves.`,
    },
    {
      heading: 'Declarative vs Imperative Query Languages',
      body: `**SQL hides the how. MapReduce exposes it. The declarative/imperative divide runs through all of computing.**\n\nSQL is declarative: you specify what data you want, not how to retrieve it. The query optimizer chooses the access path — index scans, hash joins, parallel execution — and can improve without changing application code.\n\nMapReduce is imperative: you write explicit map and reduce functions that process data step by step. More control, but the optimizer cannot help. CSS selectors are declarative; DOM manipulation is imperative. The declarative/imperative divide appears at every level of the stack.`,
    },
    {
      heading: 'Schema-on-write vs Schema-on-read',
      body: `**Relational databases enforce schema at write time. Document databases check at read time. Each has costs and benefits.**\n\n- **Schema-on-write** (relational): all data conforms to the schema before it's stored. Migration requires an \`ALTER TABLE\` statement, which on large tables can take hours and blocks writes.\n- **Schema-on-read** (document): any shape of data can be stored; the application interprets it at read time. Schema changes are instant — just start writing new fields. But old documents with missing fields require defensive code at every read site.\n\nNeither is universally better. Schema-on-write gives compile-time safety; schema-on-read gives runtime flexibility.`,
    },
    {
      heading: 'Datalog — Rules & Derived Facts',
      body: `**Datalog is the ancestor of SPARQL. Facts + rules = derived knowledge, computed step by step.**\n\nDatalog expresses data as predicates: \`name(alice, 'Alice')\`, \`lives_in(alice, london)\`. Rules derive new facts: \`london_resident(X) :- lives_in(X, london)\`. Queries are evaluated by applying rules repeatedly until no new facts are derived.\n\nDatalog underlies Datomic's query language and influenced SPARQL. It's less common in production than SQL or Cypher but demonstrates that the relational/graph/document divide is partly a matter of syntax — the underlying logical model is more unified.`,
    },
  ],
  prevLesson: 'ddia-reliability-scalability',
  nextLesson: 'ddia-storage-retrieval',
}
