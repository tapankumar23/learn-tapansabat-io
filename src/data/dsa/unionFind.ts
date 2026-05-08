import type { Lesson } from '../types'

export const unionFind: Lesson = {
  slug: 'union-find',
  title: 'Union-Find (DSU)',
  track: 'dsa',
  cluster: 'Graphs',
  lessonNumber: 18,
  tagline: 'Disjoint Set Union — O(α(n)) dynamic connectivity with path compression + union by rank',
  keyConcepts: [
    {
      label: 'Path Compression',
      description: 'On every find, set parent[x] = root directly — flattens the path. Makes subsequent finds O(1) amortized.',
    },
    {
      label: 'Union by Rank',
      description: 'Always attach the smaller-rank tree under the larger-rank root — bounds tree height at O(log n).',
    },
    {
      label: 'DSU vs BFS/DFS',
      description: 'Use DSU for dynamic edge additions and repeated connectivity queries. Use BFS/DFS when you need the actual path or directed graph properties.',
    },
    {
      label: 'Weighted DSU',
      description: 'Store edge ratios alongside parent pointers. Accumulate weights during path compression to answer ratio queries in O(α(n)).',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**DSU (Disjoint Set Union)** maintains a forest of disjoint sets. Two operations: \`find(x)\` returns the root representative of x's component; \`union(a, b)\` merges two components.\n\n**Path Compression:** During \`find\`, set every node's parent directly to the root. Flattens the tree for future queries.\n\n**Union by Rank:** Always attach the shorter tree under the taller root. Keeps tree height bounded at O(log n).\n\n**Combined complexity:** O(α(n)) per operation, where α is the inverse Ackermann function — effectively O(1) for all practical inputs.\n\n**Weighted DSU:** Augment each node with a weight representing its ratio to its parent. Accumulate weights during path compression to answer ratio queries (e.g., LC 399 Evaluate Division).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch union operations merge components and find operations with path compression flatten trees.',
      visualizer: 'UnionFindVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'DSU class (path compression + union by rank) and Weighted DSU for ratio/equation problems.',
      code: {
        language: 'java',
        snippet: `// ===== UNION-FIND (DSU) — Path Compression + Union by Rank =====
class DSU {
    private int[] parent, rank;
    private int components;

    public DSU(int n) {
        parent = new int[n];
        rank   = new int[n];
        components = n;
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    public int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]); // path compression
        return parent[x];
    }

    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false; // already same component
        if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;
        if (rank[ra] == rank[rb]) rank[ra]++;
        components--;
        return true;
    }

    public boolean connected(int a, int b) { return find(a) == find(b); }
    public int getComponents() { return components; }
}

// ===== WEIGHTED DSU (for rank/ratio problems) =====
class WeightedDSU {
    int[] parent;
    double[] weight; // weight[x] = weight(x) / weight(parent[x])

    public WeightedDSU(int n) {
        parent = new int[n];
        weight = new double[n];
        for (int i = 0; i < n; i++) { parent[i] = i; weight[i] = 1.0; }
    }

    public int find(int x) {
        if (parent[x] == x) return x;
        int root = find(parent[x]);
        weight[x] *= weight[parent[x]]; // accumulate weight on path compression
        parent[x] = root;
        return root;
    }

    public boolean union(int a, int b, double ratio) { // ratio = val(a) / val(b)
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        parent[ra] = rb;
        weight[ra] = ratio * weight[b] / weight[a];
        return true;
    }

    public double query(int a, int b) {
        if (find(a) != find(b)) return -1.0; // not connected
        return weight[a] / weight[b];
    }
}`,
      },
    },
  ],
  prevLesson: 'graphs-mst',
  nextLesson: 'bit-manipulation',
}
