import type { Lesson } from '../types'

export const backtracking: Lesson = {
  slug: 'backtracking',
  title: 'Backtracking',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 7,
  tagline: 'Exhaustive search over combinatorial space with pruning. Choose → Explore → Unchoose. Three variants: subsets, permutations, constraint satisfaction.',
  keyConcepts: [
    {
      label: 'Subsets',
      description: 'Include / Exclude each element. 2^n total paths.',
    },
    {
      label: 'Permutations',
      description: 'Arrange all elements. n! total paths.',
    },
    {
      label: 'Constraints (CSP)',
      description: 'Satisfaction: prune early on constraint violation. N-Queens, Sudoku.',
    },
    {
      label: 'Choose → Explore → Unchoose',
      description: 'The universal backtracking template: make a choice, recurse deeper, undo the choice to try the next option.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `Backtracking explores a decision tree. At each node you **choose** a candidate, **explore** deeper, then **unchoose** (backtrack) to try the next option. Pruning cuts off branches that can never lead to a valid solution.\n\nThree main variants:\n- **Subsets:** Include/exclude each element. 2^n total paths.\n- **Permutations:** Arrange all elements. n! total paths.\n- **Constraints:** Satisfaction — prune early on constraint violation (N-Queens, Sudoku).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch the decision tree grow as candidates are chosen and pruned. N-Queens, Combination Sum, and Subsets are available.',
      visualizer: 'BacktrackingVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Subsets, permutations, combination sum, and N-Queens templates.',
      code: {
        language: 'java',
        snippet: `// SUBSETS — include/exclude, O(2^n)
void subsets(int[] nums, int idx, List<Integer> cur, List<List<Integer>> res) {
    res.add(new ArrayList<>(cur));
    for (int i = idx; i < nums.length; i++) {
        cur.add(nums[i]);
        subsets(nums, i + 1, cur, res);
        cur.remove(cur.size() - 1); // unchoose
    }
}

// PERMUTATIONS — boolean used[] array, O(n*n!)
void permute(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {
    if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        cur.add(nums[i]);
        permute(nums, used, cur, res);
        cur.remove(cur.size() - 1);
        used[i] = false;
    }
}

// COMBINATION SUM — reuse allowed, O(2^(target/min))
void combinationSum(int[] cands, int target, int idx, List<Integer> cur, List<List<Integer>> res) {
    if (target == 0) { res.add(new ArrayList<>(cur)); return; }
    for (int i = idx; i < cands.length; i++) {
        if (cands[i] > target) break; // sorted + pruning
        cur.add(cands[i]);
        combinationSum(cands, target - cands[i], i, cur, res); // i not i+1: reuse
        cur.remove(cur.size() - 1);
    }
}

// N-QUEENS — constraint satisfaction
void solveNQueens(int n, int row, int[] cols, List<String[]> res) {
    if (row == n) { res.add(buildBoard(cols, n)); return; }
    for (int col = 0; col < n; col++) {
        if (isValid(cols, row, col)) {
            cols[row] = col;
            solveNQueens(n, row + 1, cols, res);
        }
    }
}`,
      },
    },
  ],
  prevLesson: 'heap',
  nextLesson: 'mixed-must-do',
}
