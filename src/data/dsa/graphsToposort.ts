import type { Lesson } from '../types'

export const graphsToposort: Lesson = {
  slug: 'graphs-toposort',
  title: 'Graphs: Topological Sort',
  track: 'dsa',
  cluster: 'Graphs',
  lessonNumber: 15,
  tagline: "Order nodes in a DAG so every node appears before its dependents. Kahn's BFS detects cycles; DFS postorder builds the order in reverse.",
  keyConcepts: [
    {
      label: "Kahn's Algorithm",
      description: 'BFS-based. Compute in-degrees; seed queue with zero-in-degree nodes. Decrement in-degree as edges are consumed. If output size < n, a cycle exists.',
    },
    {
      label: 'DFS Postorder',
      description: 'Run DFS; push each node to a stack AFTER all descendants are visited. Pop the stack for topological order.',
    },
    {
      label: 'Cycle Detection',
      description: "Kahn's: output size < n means cycle. DFS: 3-color marking — GRAY node re-visited means back-edge (cycle).",
    },
    {
      label: 'DAG Requirement',
      description: 'Topological sort is only possible on Directed Acyclic Graphs. Any cycle makes a valid ordering impossible.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**Topological Sort** orders nodes in a DAG so that for every directed edge u → v, node u appears before v.\n\n**Kahn's Algorithm (BFS):** Compute in-degree for all nodes. Seed a queue with all zero-in-degree nodes. On each dequeue, add the node to the result and decrement neighbors' in-degrees, enqueuing any that reach zero. If the result has fewer than n nodes, the graph has a cycle.\n\n**DFS Postorder:** Recursively visit all unvisited neighbors of u; after all descendants are processed, push u to a stack. Pop the stack for the topological ordering.\n\n**Cycle Detection:** In Kahn's, output.size() < n implies a cycle. In DFS, use 3-color marking — reaching a GRAY (in-progress) node via a back-edge indicates a cycle.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: "Watch Kahn's BFS process in-degrees level by level, or DFS postorder build the topological order in reverse.",
      visualizer: 'GraphsToposortVisualizer',
    },
    {
      heading: 'Java Template',
      body: "Kahn's Algorithm (BFS in-degree), DFS Postorder, and cycle detection via 3-color marking templates.",
      code: {
        language: 'java',
        snippet: `// Kahn's Algorithm — BFS in-degree approach
int[] kahn(int n, int[][] prereqs) {
    List<List<Integer>> adj = new ArrayList<>();
    int[] ind = new int[n];
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] p : prereqs) {
        adj.get(p[1]).add(p[0]);   // p[1] -> p[0]
        ind[p[0]]++;
    }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (ind[i] == 0) q.offer(i);
    int[] ord = new int[n];
    int idx = 0;
    while (!q.isEmpty()) {
        int u = q.poll();
        ord[idx++] = u;
        for (int v : adj.get(u))
            if (--ind[v] == 0) q.offer(v);
    }
    return idx == n ? ord : new int[0]; // empty = cycle detected
}

// DFS Postorder — push to stack after all neighbours visited
void dfsTopo(int u, List<List<Integer>> adj,
             boolean[] vis, ArrayDeque<Integer> res) {
    vis[u] = true;
    for (int v : adj.get(u))
        if (!vis[v]) dfsTopo(v, adj, vis, res);
    res.push(u); // push AFTER all descendants
}

// Cycle detection in DFS (three-color marking)
boolean hasCycle(int u, List<List<Integer>> adj,
                 int[] color) { // 0=white,1=gray,2=black
    color[u] = 1;
    for (int v : adj.get(u)) {
        if (color[v] == 1) return true;  // back-edge = cycle
        if (color[v] == 0 && hasCycle(v, adj, color)) return true;
    }
    color[u] = 2;
    return false;
}`,
      },
    },
  ],
  prevLesson: 'graphs-bfs-dfs',
  nextLesson: 'graphs-shortest-path',
}
