import type { Lesson } from '../types'

export const graphsBfsDfs: Lesson = {
  slug: 'graphs-bfs-dfs',
  title: 'Graphs: BFS + DFS',
  track: 'dsa',
  cluster: 'Graphs',
  lessonNumber: 14,
  tagline: 'BFS for shortest path in unweighted graphs, level-by-level. DFS for connected components, cycle detection, path existence. Both O(V+E).',
  keyConcepts: [
    {
      label: 'BFS — Shortest Path',
      description: 'Unweighted edges, level-by-level exploration. Each dequeued node has minimal hop distance from source. Use multi-source BFS for simultaneous starts.',
    },
    {
      label: 'DFS — Connectivity & Cycles',
      description: 'Connected components, cycle detection via 3-color (WHITE/GRAY/BLACK), topological sort, island counting. Recursive or explicit stack.',
    },
    {
      label: 'Mark Before Enqueue',
      description: 'In BFS, mark visited BEFORE enqueuing — not after dequeuing. Prevents the same node being enqueued multiple times.',
    },
    {
      label: '3-Color Cycle Detection',
      description: 'WHITE=unvisited, GRAY=on current path, BLACK=fully processed. A back-edge to a GRAY node means a cycle exists.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**BFS (Breadth-First Search):** Use a queue. Mark nodes visited BEFORE enqueuing (not after dequeuing) to prevent duplicate processing. Each dequeued node has the minimum hop distance from the source.\n\n**DFS (Depth-First Search):** Use recursion or an explicit stack. For cycle detection in directed graphs, use 3-color marking: WHITE (unvisited), GRAY (on current DFS path), BLACK (fully processed). A back-edge to a GRAY node indicates a cycle.\n\n**Number of Islands:** DFS flood-fill — sink each '1' cell by flipping to '0', increment counter once per new island.\n\n**Complexity:** Both BFS and DFS run in O(V + E) with O(V) space for the queue/stack and visited set.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch BFS and DFS traverse a graph. BFS shows level-by-level queue state; DFS shows stack state and 3-color marking.',
      visualizer: 'GraphsBfsDfsVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'BFS template, iterative DFS, Number of Islands (flood-fill), and 3-color cycle detection templates.',
      code: {
        language: 'java',
        snippet: `// ─── BFS Template ───────────────────────────────────────────────────────────
void bfs(int start, List<List<Integer>> adj, int n) {
    boolean[] v = new boolean[n];
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(start);
    v[start] = true;                     // mark BEFORE enqueue, not after dequeue
    while (!q.isEmpty()) {
        int u = q.poll();
        // process u here
        for (int nb : adj.get(u))
            if (!v[nb]) { v[nb] = true; q.offer(nb); }
    }
}

// ─── Iterative DFS ──────────────────────────────────────────────────────────
void dfsIter(int start, List<List<Integer>> adj, int n) {
    boolean[] v = new boolean[n];
    ArrayDeque<Integer> s = new ArrayDeque<>();
    s.push(start);
    while (!s.isEmpty()) {
        int u = s.pop();
        if (v[u]) continue;              // skip if already visited
        v[u] = true;
        for (int nb : adj.get(u))
            if (!v[nb]) s.push(nb);
    }
}

// ─── Number of Islands (LC 200) ─────────────────────────────────────────────
public int numIslands(char[][] g) {
    int c = 0;
    for (int r = 0; r < g.length; r++)
        for (int col = 0; col < g[0].length; col++)
            if (g[r][col] == '1') { sink(g, r, col); c++; }
    return c;
}
void sink(char[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';                       // mark visited by flipping
    sink(g,r+1,c); sink(g,r-1,c); sink(g,r,c+1); sink(g,r,c-1);
}

// ─── Cycle Detection — 3-color DFS ──────────────────────────────────────────
// 0=WHITE(unvisited) 1=GRAY(in current path) 2=BLACK(done)
boolean hasCycle(int n, List<List<Integer>> adj) {
    int[] col = new int[n];
    for (int i = 0; i < n; i++)
        if (col[i] == 0 && dfc(i, adj, col)) return true;
    return false;
}
boolean dfc(int u, List<List<Integer>> adj, int[] col) {
    col[u] = 1;                           // GRAY — currently on path
    for (int v : adj.get(u)) {
        if (col[v] == 1) return true;    // back-edge → cycle
        if (col[v] == 0 && dfc(v, adj, col)) return true;
    }
    col[u] = 2;                           // BLACK — fully processed
    return false;
}`,
      },
    },
  ],
  prevLesson: 'trie',
  nextLesson: 'graphs-toposort',
}
