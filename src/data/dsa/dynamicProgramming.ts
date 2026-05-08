import type { Lesson } from '../types'

export const dynamicProgramming: Lesson = {
  slug: 'dynamic-programming',
  title: 'Dynamic Programming',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 5,
  tagline: 'Use when the problem has optimal substructure and overlapping subproblems. Identify state variables, write the recurrence, set base cases, then choose traversal order.',
  keyConcepts: [
    {
      label: 'Knapsack',
      description: 'Include/exclude item. State: (item index, remaining capacity).',
    },
    {
      label: 'LCS / Strings',
      description: 'Two sequences. State: (i, j) positions. Match or skip.',
    },
    {
      label: 'LIS Pattern',
      description: 'Subsequence with constraint. dp[i] = best ending at i.',
    },
    {
      label: 'Grid DP',
      description: 'Navigate grid. State: (row, col). Direction constraints.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `DP is about recognizing that the brute force recursion visits the same subproblems repeatedly. Memoize top-down or fill a table bottom-up. The table dimensions equal the number of state variables.\n\n**Top-Down vs Bottom-Up:** Top-down (memoization): write the recursion naturally, add a cache. Easier to reason about. Bottom-up (tabulation): fill table in dependency order. No stack overhead, easier to optimize space.\n\n**Space Optimization:** If dp[i][j] only depends on dp[i-1][...], use two rows (rolling array). Reduces O(m*n) to O(n).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch the DP table fill cell by cell. The highlighted cell is being computed now.',
      visualizer: 'DynamicProgrammingVisualizer',
    },
    {
      heading: 'Java Template',
      body: '0/1 Knapsack, LCS, LIS (patience sorting), and Coin Change templates.',
      code: {
        language: 'java',
        snippet: `// 0/1 KNAPSACK — O(n*cap) time, O(n*cap) space
public int knapsack(int[] w, int[] v, int cap) {
    int n = w.length; int[][] dp = new int[n+1][cap+1];
    for (int i = 1; i <= n; i++)
        for (int c = 0; c <= cap; c++) {
            dp[i][c] = dp[i-1][c];
            if (w[i-1] <= c) dp[i][c] = Math.max(dp[i][c], dp[i-1][c-w[i-1]] + v[i-1]);
        }
    return dp[n][cap];
}

// LCS — O(mn) time and space
public int lcs(String s1, String s2) {
    int m = s1.length(), n = s2.length(); int[][] dp = new int[m+1][n+1];
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = s1.charAt(i-1) == s2.charAt(j-1)
                ? dp[i-1][j-1] + 1
                : Math.max(dp[i-1][j], dp[i][j-1]);
    return dp[m][n];
}

// LIS — O(n log n) patience sorting
public int lis(int[] nums) {
    List<Integer> tails = new ArrayList<>();
    for (int num : nums) {
        int pos = Collections.binarySearch(tails, num);
        if (pos < 0) pos = -(pos + 1);
        if (pos == tails.size()) tails.add(num); else tails.set(pos, num);
    }
    return tails.size();
}

// COIN CHANGE (min coins) — O(n*amount)
public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount+1];
    Arrays.fill(dp, amount+1); dp[0] = 0;
    for (int i = 1; i <= amount; i++)
        for (int c : coins)
            if (c <= i) dp[i] = Math.min(dp[i], dp[i-c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      },
    },
  ],
  prevLesson: 'monotonic-stack',
  nextLesson: 'heap',
}
