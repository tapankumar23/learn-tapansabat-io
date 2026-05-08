import type { Lesson } from '../../types'

export const storageSearch: Lesson = {
  slug: 'sdi-storage-search',
  title: 'Storage & Search',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 4,
  tagline: 'URL shortener, web crawler, trie autocomplete, and distributed file storage (Google Drive) — four canonical system design problems covering hashing, BFS, prefix trees, and block deduplication.',
  keyConcepts: [
    {
      label: 'URL Shortener',
      description: 'Base62 encoding of a hash, collision handling with re-hashing or UUID, and 301 vs 302 redirect trade-offs for caching and analytics.',
    },
    {
      label: 'Web Crawler',
      description: 'BFS traversal with a URL frontier queue, Bloom filter deduplication, politeness delay per domain, and distributed worker coordination.',
    },
    {
      label: 'Trie Autocomplete',
      description: 'Prefix tree traversal returning top-K results per prefix. Cache popular prefixes; update trie from a batch aggregation job.',
    },
    {
      label: 'Distributed File Storage',
      description: 'Split files into fixed-size blocks. Deduplicate blocks by content hash. Sync only changed blocks (delta sync). Version history via block snapshots.',
    },
  ],
  sections: [
    {
      heading: 'URL Shortener',
      body: `**Base62 encoding, hash collision, 301 vs 302 redirect.**\n\nDesign: generate a 7-character Base62 string (62^7 = ~3.5 trillion unique IDs). Two approaches:\n\n1. **Hash + encode**: MD5/SHA-1 the long URL, take the first 7 characters. Collision: rehash or append a salt. The same long URL always maps to the same short URL (idempotent).\n2. **Unique ID + encode**: generate a globally unique ID (Snowflake or DB auto-increment), Base62 encode it. No collision possible. Different short URLs per duplicate long URL.\n\n**301 vs 302**:\n- 301 (Permanent): browser caches the redirect. Reduces server load. Analytics miss repeat visits.\n- 302 (Temporary): browser re-requests every time. Higher server load. Analytics capture every click.`,
      visualizer: 'StorageSearchVisualizer',
    },
    {
      heading: 'Web Crawler',
      body: `**BFS traversal, bloom filter dedup, politeness delay, distributed workers.**\n\nArchitecture:\n1. Seed URLs in a priority queue (URL frontier), ordered by priority (PageRank, freshness).\n2. Workers fetch pages, parse links, filter with a **Bloom filter** (cheap "has this URL been visited?" check).\n3. New URLs are added to the frontier. Visited URLs are added to the Bloom filter and stored.\n\n**Politeness**: crawlers must not overload servers. Enforce a minimum delay between requests to the same domain (typically 1 second). Use a per-domain queue to throttle.\n\n**Scale**: Google's crawler processes billions of pages. Distributed workers, consistent hashing on domain to assign domains to workers, deduplication of content by hashing page bodies.`,
    },
    {
      heading: 'Trie Autocomplete',
      body: `**Prefix traversal, Top-K results, cache hit.**\n\nA trie (prefix tree) stores all search terms. Each node represents a character. Traversing from the root to a node spells a prefix. The subtree rooted at that node contains all completions.\n\n**Top-K optimization**: at each node, store the top-K most frequent completions for that prefix. Avoids traversing the entire subtree on every query — O(1) lookup after building the index.\n\n**Scale**:\n- Trie is built from query logs via a batch aggregation job (runs daily/weekly).\n- Cache popular prefixes (first 2-3 characters cover most queries) — serve from cache, not trie.\n- Shard the trie by prefix range. A shard for [a-m] and [n-z] halves the size per node.`,
    },
    {
      heading: 'Google Drive / Cloud Storage',
      body: `**Block splitting, deduplication, delta sync, version history.**\n\nFile storage design:\n1. **Block splitting**: split files into fixed-size blocks (4MB). Each block is content-addressed by its SHA-256 hash.\n2. **Deduplication**: if two files share blocks, store the block only once. A file is a list of block hashes (the manifest).\n3. **Delta sync**: when a file changes, only the changed blocks are uploaded. The manifest is updated with new block hashes.\n4. **Version history**: each version of a file is a separate manifest pointing to (possibly shared) blocks. Roll back by restoring a previous manifest.\n5. **CDN for reads**: blocks are served from edge nodes near the user. Uploads go to the nearest regional endpoint.`,
    },
  ],
  prevLesson: 'sdi-rate-limiter',
  nextLesson: 'sdi-feeds-messaging',
}
