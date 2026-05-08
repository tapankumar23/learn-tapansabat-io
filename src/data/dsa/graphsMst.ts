import type { Lesson } from '../types'

export const graphsMst: Lesson = {
  slug: 'graphs-mst',
  title: 'Graphs: MST',
  track: 'dsa',
  cluster: 'Graphs',
  lessonNumber: 17,
  tagline: 'Find the minimum-cost spanning tree with Kruskal (DSU-based) or Prim (heap-based)',
  keyConcepts: [
    {
      label: "Kruskal's Algorithm",
      description: 'Sort all edges by weight; greedily add an edge if it does not form a cycle — use DSU (Union-Find) to detect cycles in near-O(1). O(E log E).',
    },
    {
      label: "Prim's Algorithm",
      description: 'Grow MST from a start node; maintain a min-heap of (weight, vertex) for cut edges between MST and non-MST vertices. O(E log V).',
    },
    {
      label: 'MST Properties',
      description: 'V-1 edges, no cycles, fully connected. Unique if all edge weights are distinct. The minimum-weight edge crossing any cut is always in the MST.',
    },
    {
      label: 'Kruskal vs Prim',
      description: 'Kruskal is edge-centric (better for sparse graphs). Prim is vertex-centric (better for dense graphs). Both produce the same MST.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**MST (Minimum Spanning Tree):** Connects all V vertices with exactly V-1 edges at minimum total weight. No cycles allowed.\n\n**Kruskal's Algorithm:** Sort all edges by weight ascending. Iterate; for each edge, use DSU to check if the two endpoints are already connected. If not, add the edge to the MST and union them. Stop after V-1 edges are added. Time: O(E log E).\n\n**Prim's Algorithm:** Start from any node. Maintain a min-heap of (edge_weight, neighbor). On each pop, if the neighbor is already in the MST, skip. Otherwise add it and push all its outgoing edges. Time: O(E log V).\n\n**When to use which:** Kruskal is simpler for sparse graphs; Prim is better for dense graphs (E ≈ V²).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: "Watch Kruskal's sort edges and greedily add them using DSU, or Prim's grow the MST outward from a seed node.",
      visualizer: 'GraphsMstVisualizer',
    },
    {
      heading: 'Java Template',
      body: "Kruskal's MST (DSU with path compression + union by rank) and Prim's MST (min-heap) templates.",
      code: {
        language: 'java',
        snippet: `// ===== KRUSKAL'S MST (DSU-based) =====
public int kruskalMST(int n, int[][] edges) {
    // edges[i] = {u, v, weight}
    Arrays.sort(edges, (a, b) -> a[2] - b[2]);
    int[] parent = new int[n], rank = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int totalCost = 0, edgesAdded = 0;
    for (int[] edge : edges) {
        int u = edge[0], v = edge[1], w = edge[2];
        int pu = find(parent, u), pv = find(parent, v);
        if (pu != pv) {
            union(parent, rank, pu, pv);
            totalCost += w;
            if (++edgesAdded == n - 1) break;
        }
    }
    return edgesAdded == n - 1 ? totalCost : -1; // -1 if disconnected
}

private int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

private void union(int[] parent, int[] rank, int a, int b) {
    if (rank[a] < rank[b]) { int t = a; a = b; b = t; }
    parent[b] = a;
    if (rank[a] == rank[b]) rank[a]++;
}

// ===== PRIM'S MST (Min-Heap) =====
public int primMST(int n, List<List<int[]>> adj) {
    // adj.get(u) = list of {v, weight}
    boolean[] inMST = new boolean[n];
    PriorityQueue<int[]> pq = new PriorityQueue<>((a,b) -> Integer.compare(a[0],b[0]));
    pq.offer(new int[]{0, 0}); // {weight, node}
    int totalCost = 0;
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int w = cur[0], u = cur[1];
        if (inMST[u]) continue;
        inMST[u] = true;
        totalCost += w;
        for (int[] nei : adj.get(u)) {
            if (!inMST[nei[0]]) pq.offer(new int[]{nei[1], nei[0]});
        }
    }
    return totalCost;
}`,
      },
    },
  ],
  prevLesson: 'graphs-shortest-path',
  nextLesson: 'union-find',
}
