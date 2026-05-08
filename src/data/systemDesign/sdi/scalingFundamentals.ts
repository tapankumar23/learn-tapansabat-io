import type { Lesson } from '../../types'

export const scalingFundamentals: Lesson = {
  slug: 'sdi-scaling-fundamentals',
  title: 'Scaling Fundamentals',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 1,
  tagline: 'From a single server to a globally distributed system — DNS, load balancers, database replication, caching, CDN, stateless architecture, message queues, sharding, and multi-data-center routing.',
  keyConcepts: [
    {
      label: 'Vertical vs Horizontal Scaling',
      description: 'Scale-up adds resources to one machine and hits a ceiling. Scale-out adds more machines and is theoretically unlimited — but requires stateless design.',
    },
    {
      label: 'Load Balancer & Database Replication',
      description: 'Load balancers distribute traffic across web servers. Primary-replica DB replication separates write and read paths for throughput and fault tolerance.',
    },
    {
      label: 'Cache & CDN',
      description: 'Cache reduces DB load for reads (hit ~1ms vs miss ~100ms). CDN serves static assets from edge nodes near users, reducing latency globally.',
    },
    {
      label: 'Stateless Architecture & Sharding',
      description: 'Move session state to a shared store so any server can handle any request. Shard the database horizontally when vertical scaling is exhausted.',
    },
  ],
  sections: [
    {
      heading: 'Single Server to Multi-Tier',
      body: `**DNS resolution and layer separation.**\n\nA single server handles web, app, and database — simple but not scalable or reliable. The first step: separate the web/app tier from the database tier. Now each can be scaled independently.\n\nDNS resolves the domain to an IP. Traffic goes to the web/app server. Data is stored in a separate database server. With the tiers separated, you can add more web servers behind a load balancer and scale the database independently.`,
      visualizer: 'ScalingFundamentalsVisualizer',
    },
    {
      heading: 'Vertical vs Horizontal Scaling',
      body: `**Scale-up hits a ceiling; scale-out is unlimited.**\n\n- **Vertical scaling**: add CPU, RAM, SSD to the existing machine. Simple — no code changes needed. Hard ceiling at the largest available machine. Single point of failure.\n- **Horizontal scaling**: add more machines. Requires stateless application design (each server must handle any request). Enables auto-scaling and geographic distribution. No theoretical ceiling.\n\nIn practice: scale up until it hurts, then scale out. Start simple, add complexity only when needed.`,
    },
    {
      heading: 'Load Balancer',
      body: `**Round-robin routing + health-check failover.**\n\nA load balancer sits in front of the web tier and distributes incoming requests across multiple servers. The client sees one IP (the load balancer's); individual server IPs are internal and hidden.\n\nHealth checks: the load balancer periodically pings each server. If a server fails to respond, it is removed from the pool — traffic is automatically rerouted to healthy servers. Algorithms: round-robin (sequential), least-connections (route to the server with the fewest active connections), IP-hash (same client always hits the same server — useful for sticky sessions).`,
    },
    {
      heading: 'Database Replication',
      body: `**Primary writes, replica reads, automatic failover.**\n\nIn a primary-replica setup: all writes go to the primary. Changes are replicated asynchronously to one or more replicas. Reads can be distributed across replicas — scaling read throughput linearly with replica count.\n\n**Failover**: if the primary fails, a replica is promoted to primary. If a replica fails, reads are redirected to the primary or another replica. The replication lag means replicas may serve slightly stale data — acceptable for most reads.`,
    },
    {
      heading: 'Cache Layer (Redis)',
      body: `**Cache-aside: HIT returns ~1ms, MISS fetches from DB ~100ms.**\n\nCache sits between the application and the database. The application checks the cache first; if the data is present (HIT), return it immediately. If missing (MISS), query the database, write the result to the cache, then return it.\n\nConsiderations:\n- **Expiration**: TTL prevents stale data from living forever in the cache.\n- **Consistency**: cache and database can diverge — invalidate or update the cache on writes.\n- **Eviction policy**: LRU (Least Recently Used) is the most common — evict the least recently accessed entry when the cache is full.`,
    },
    {
      heading: 'Content Delivery Network (CDN)',
      body: `**Edge nodes serve static assets near users.**\n\nA CDN is a geographically distributed network of servers that cache static content (images, videos, CSS, JS). When a user requests content, they are routed to the nearest edge node. If the edge has the content (cache hit), it's served immediately with low latency. On a miss, the edge fetches from the origin server.\n\nPush CDN: the origin proactively uploads content to edge nodes when content changes — good for predictable large files. Pull CDN: the edge fetches from origin on first request and caches — good for unpredictable access patterns.`,
    },
    {
      heading: 'Stateless Architecture',
      body: `**Session state moved to a shared store.**\n\nStateful servers store session data locally — a user must always hit the same server. This prevents horizontal scaling and complicates failover. Stateless servers store session data in a shared external store (Redis, DynamoDB, a database).\n\nWith stateless servers, any server in the pool can handle any request. Load balancers can use round-robin routing freely. Auto-scaling adds and removes servers without losing session data. This is a prerequisite for elastic horizontal scaling.`,
    },
    {
      heading: 'Message Queue (Async Processing)',
      body: `**Producers and consumers decoupled via a buffer.**\n\nLong-running tasks (image resizing, email sending, report generation) should not block the HTTP request-response cycle. A message queue decouples the producer (the web server that receives the request) from the consumer (a worker that processes the task).\n\nThe producer enqueues the task and returns immediately (202 Accepted). Workers pull from the queue and process tasks asynchronously. Benefits: independent scaling of producers and consumers, retry on failure, smoothing of traffic spikes.`,
    },
    {
      heading: 'Database Sharding',
      body: `**Horizontal partitioning by shard key.**\n\nWhen a single database instance can no longer handle the write load or data volume, shard horizontally: split the data across multiple database instances by a shard key (e.g., user_id % N).\n\nChallenges:\n- **Resharding**: adding a new shard requires migrating data — consistent hashing minimizes movement.\n- **Cross-shard joins**: queries that span shards must be executed at the application layer.\n- **Celebrity/hot shard**: a single shard key (e.g., a celebrity's ID) may receive disproportionate traffic — requires key salting or further sub-sharding.`,
    },
    {
      heading: 'Multi-Data-Center Traffic Routing',
      body: `**Geo DNS, regional failover, and active-active resilience.**\n\nTo reduce latency globally and achieve regional fault tolerance, deploy the system in multiple datacenters. Geo DNS routes users to the nearest datacenter based on their IP location.\n\n**Failover**: if one datacenter becomes unavailable, DNS TTL determines how quickly traffic shifts to the other datacenter (typically minutes). Active-active: both datacenters serve live traffic simultaneously, with data replication between them. Active-passive: one datacenter is primary; the other is a hot standby that takes over on failure.`,
    },
  ],
  prevLesson: 'sdi-email-leaderboard',
  nextLesson: 'sdi-core-distributed',
}
