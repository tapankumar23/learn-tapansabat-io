import type { Lesson } from '../types'

export const graphsShortestPath: Lesson = {
  slug: 'graphs-shortest-path',
  title: 'Graphs: Shortest Path',
  track: 'dsa',
  cluster: 'Graphs',
  lessonNumber: 16,
  tagline: 'Dijkstra for non-negative weights, Bellman-Ford for negative weights and cycle detection, and multi-source BFS for unweighted graphs.',
  keyConcepts: [
    {
      label: 'Dijkstra',
      description: 'Min-heap (priority queue) of [dist, node]. Relax edges greedily. Skip stale heap entries with dist > d[u]. O((V+E) log V).',
    },
    {
      label: 'Bellman-Ford',
      description: 'Relax all edges V-1 times. A Vth relaxation means a negative cycle exists. O(V·E).',
    },
    {
      label: 'Multi-Source BFS',
      description: 'Seed the queue with all source nodes simultaneously. BFS naturally finds minimum hop distances from the nearest source.',
    },
    {
      label: 'Stale Entry Skip',
      description: 'Dijkstra uses a lazy deletion pattern: when dequeuing, check if dist > d[u] and skip if so — the entry is outdated.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**Dijkstra's Algorithm:** Use a min-heap of [dist, node]. Initialize all distances to infinity except source (0). On each pop, if the entry is stale (dist > d[u]), skip it. Otherwise relax all outgoing edges, updating d[v] and pushing to the heap if improved. O((V+E) log V). Only works with non-negative edge weights.\n\n**Bellman-Ford:** Relax all E edges exactly V-1 times. If a Vth pass still relaxes any edge, a negative cycle is reachable. O(V·E). Use for graphs with negative weights or when negative cycle detection is needed.\n\n**Multi-Source BFS:** Push all source nodes into the queue simultaneously with distance 0. Standard BFS then finds the minimum distance from the nearest source for every node in O(V+E).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch Dijkstra process nodes via min-heap with distance updates, or Bellman-Ford iterate through all edges relaxing distances.',
      visualizer: 'GraphsShortestPathVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Dijkstra (min-heap with stale-entry skip), Bellman-Ford (negative cycle detection), and Cheapest Flights Within K Stops templates.',
      code: {
        language: 'java',
        snippet: `// Dijkstra's Algorithm — O((V+E) log V)
int[] dijkstra(int n, List<int[]>[] adj, int src) {
    int[] d = new int[n];
    Arrays.fill(d, Integer.MAX_VALUE);
    d[src] = 0;
    // min-heap: [dist, node]
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    pq.offer(new int[]{0, src});
    while (!pq.isEmpty()) {
        int[] c = pq.poll();
        int dist = c[0], u = c[1];
        if (dist > d[u]) continue; // stale entry
        for (int[] e : adj[u]) {
            int v = e[0], w = e[1];
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                pq.offer(new int[]{d[v], v});
            }
        }
    }
    return d;
}

// Bellman-Ford — O(V·E), detects negative cycles
int[] bellmanFord(int n, int[][] edges, int src) {
    int[] d = new int[n];
    Arrays.fill(d, Integer.MAX_VALUE);
    d[src] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (int[] e : edges) {
            if (d[e[0]] != Integer.MAX_VALUE && d[e[0]] + e[2] < d[e[1]])
                d[e[1]] = d[e[0]] + e[2];
        }
    }
    // Nth pass: if anything relaxes, negative cycle exists
    for (int[] e : edges)
        if (d[e[0]] != Integer.MAX_VALUE && d[e[0]] + e[2] < d[e[1]])
            return new int[0]; // negative cycle detected
    return d;
}

// LC 787: Cheapest Flights Within K Stops
int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
    int[] prices = new int[n];
    Arrays.fill(prices, Integer.MAX_VALUE);
    prices[src] = 0;
    for (int i = 0; i <= k; i++) {
        int[] tmp = Arrays.copyOf(prices, n);
        for (int[] f : flights)
            if (prices[f[0]] != Integer.MAX_VALUE)
                tmp[f[1]] = Math.min(tmp[f[1]], prices[f[0]] + f[2]);
        prices = tmp;
    }
    return prices[dst] == Integer.MAX_VALUE ? -1 : prices[dst];
}`,
      },
    },
  ],
  prevLesson: 'graphs-toposort',
  nextLesson: 'graphs-mst',
}
