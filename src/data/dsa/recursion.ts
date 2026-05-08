import type { Lesson } from '../types'

export const recursion: Lesson = {
  slug: 'recursion',
  title: 'Recursion',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 3,
  tagline: 'Use when the problem has self-similar substructure — a base case that stops the recursion and a recursive case that reduces the problem. If subproblems overlap, memoize.',
  keyConcepts: [
    {
      label: 'Linear Recursion',
      description: 'One recursive call per frame. O(n) depth. Reversing a linked list, factorial, power.',
    },
    {
      label: 'Branching Recursion',
      description: 'Two or more calls per frame. Exponential: O(2^n) or O(n!). Subsets, permutations, parens.',
    },
    {
      label: 'Tail Recursion',
      description: 'Recursive call is the last operation. JVM cannot optimize, but logic converts to a loop.',
    },
    {
      label: 'Memoization Trigger',
      description: 'If the same arguments appear multiple times in the call tree, add a HashMap cache. Transforms O(2^n) to O(n).',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `Every recursive function needs two parts: a **base case** (stop condition) and a **recursive case** (reduce and call). Three structural types determine complexity.\n\n**The Recursion Contract:** Assume the recursive call returns the correct answer for a smaller input. Your job: combine the result for the current input. Trust the contract.\n\n**Memoization:** If you notice the same arguments appearing multiple times in the call tree, add a HashMap cache. Transforms O(2^n) to O(n).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch the recursion tree build node-by-node. The highlighted node is the active call frame.',
      visualizer: 'RecursionVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Subsequences (include/exclude), permutations (swap-based), and balanced parentheses templates.',
      code: {
        language: 'java',
        snippet: `// SUBSEQUENCES — include/exclude pattern, O(2^n)
void subsequences(int[] arr, int idx, List<Integer> cur, List<List<Integer>> res) {
    if (idx == arr.length) { res.add(new ArrayList<>(cur)); return; }
    cur.add(arr[idx]); // include
    subsequences(arr, idx+1, cur, res);
    cur.remove(cur.size()-1); // exclude (backtrack)
    subsequences(arr, idx+1, cur, res);
}

// PERMUTATIONS — swap-based, O(n*n!)
void permute(int[] arr, int start, List<String> res) {
    if (start == arr.length) { res.add(Arrays.toString(arr)); return; }
    for (int i = start; i < arr.length; i++) {
        swap(arr, start, i);
        permute(arr, start+1, res);
        swap(arr, start, i); // restore
    }
}

// BALANCED PARENTHESES — open >= close invariant
void genParens(int open, int close, int n, StringBuilder sb, List<String> res) {
    if (sb.length() == 2*n) { res.add(sb.toString()); return; }
    if (open < n)     { sb.append('('); genParens(open+1, close, n, sb, res); sb.deleteCharAt(sb.length()-1); }
    if (close < open) { sb.append(')'); genParens(open, close+1, n, sb, res); sb.deleteCharAt(sb.length()-1); }
}`,
      },
    },
  ],
  prevLesson: 'binary-search',
  nextLesson: 'monotonic-stack',
}
