import type { Lesson } from '../types'

export const treesBst: Lesson = {
  slug: 'trees-bst',
  title: 'Trees + BST',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 12,
  tagline: 'Hierarchical recursive divide-and-conquer. BST: left < root < right. Master DFS (pre/in/post-order), BFS (level-order), and reconstruction from traversals.',
  keyConcepts: [
    {
      label: 'BST Property',
      description: 'For every node: all values in left subtree < node.val < all values in right subtree. Inorder traversal yields a sorted sequence.',
    },
    {
      label: 'DFS Traversals',
      description: 'Pre-order: root→left→right (copy/serialize). In-order: sorted output from BST. Post-order: delete/evaluate (children first).',
    },
    {
      label: 'BFS / Level-Order',
      description: 'Queue-based. Process level by level. Use queue size snapshot to group by level (LC 102).',
    },
    {
      label: 'Pass Min/Max Bounds',
      description: 'Validate BST by passing (min, max) bounds down the recursion — comparing only with the parent is incorrect.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**BST Property:** For every node: all values in left subtree < node.val < all values in right subtree. Inorder traversal yields sorted sequence.\n\n**DFS Traversals:** Pre-order (root→left→right) for copy/serialize. In-order for sorted output. Post-order (children first) for delete/evaluate.\n\n**BFS / Level-Order:** Queue-based. Snapshot queue.size() at the start of each level to group nodes correctly.\n\n**Validate BST:** Pass (min, max) bounds — comparing only with the parent is insufficient for deeply nested nodes.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch BST search step through a D3-rendered tree, highlighting the current comparison node.',
      visualizer: 'TreesBstVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Inorder iterative, LCA, validate BST, diameter, max path sum, serialize/deserialize, and BST deletion.',
      code: {
        language: 'java',
        snippet: `// Inorder Iterative (explicit stack)
List<Integer> inorderIter(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    ArrayDeque<TreeNode> s = new ArrayDeque<>();
    TreeNode c = root;
    while (c != null || !s.isEmpty()) {
        while (c != null) { s.push(c); c = c.left; }  // go left
        c = s.pop(); res.add(c.val);                   // visit
        c = c.right;                                   // go right
    }
    return res;
}

// Lowest Common Ancestor (LC 236)
TreeNode lca(TreeNode r, TreeNode p, TreeNode q) {
    if (r == null || r == p || r == q) return r;
    TreeNode l  = lca(r.left,  p, q);
    TreeNode ri = lca(r.right, p, q);
    if (l != null && ri != null) return r;  // found in both subtrees
    return l != null ? l : ri;
}

// Validate BST (LC 98) — pass min/max bounds, NOT just child comparison
boolean isValidBST(TreeNode r, long min, long max) {
    if (r == null) return true;
    if (r.val <= min || r.val >= max) return false;
    return isValidBST(r.left,  min,   r.val)
        && isValidBST(r.right, r.val, max);
}
// Call: isValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE)

// Diameter of Binary Tree (LC 543)
int maxDiam = 0;
int diameter(TreeNode node) {
    if (node == null) return 0;
    int L = diameter(node.left);
    int R = diameter(node.right);
    maxDiam = Math.max(maxDiam, L + R);  // path through this node
    return 1 + Math.max(L, R);           // height upward
}

// Serialize/Deserialize (LC 297) — preorder with null markers
String serialize(TreeNode root) {
    if (root == null) return "#";
    return root.val + "," + serialize(root.left) + "," + serialize(root.right);
}`,
      },
    },
  ],
  prevLesson: 'linked-lists',
  nextLesson: 'trie',
}
