import type { Lesson } from '../types'

export const bitManipulation: Lesson = {
  slug: 'bit-manipulation',
  title: 'Bit Manipulation',
  track: 'dsa',
  cluster: 'Edge Cases',
  lessonNumber: 19,
  tagline: 'XOR tricks, bitmask operations, counting bits, power-of-2 checks, and bitmask DP for subset enumeration — all in O(1) or O(log n).',
  keyConcepts: [
    {
      label: 'XOR Cancellation',
      description: 'a ^ a = 0, a ^ 0 = a. XOR all elements — duplicates cancel, leaving the single unique element.',
    },
    {
      label: 'Brian Kernighan',
      description: 'n & (n-1) clears the lowest set bit. Loop until n = 0 to count set bits in O(popcount) instead of O(32).',
    },
    {
      label: 'Power-of-2 Check',
      description: 'n > 0 && (n & (n-1)) == 0. Powers of 2 have exactly one set bit; subtracting 1 flips all lower bits.',
    },
    {
      label: 'Bitmask DP',
      description: 'Represent a subset as an integer. Enumerate 2^n subsets in O(2^n) or iterate sub-subsets via (mask-1)&mask trick.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**XOR Properties:** a ^ a = 0, a ^ 0 = a. XOR-ing all elements cancels duplicates, leaving the single unique element (LC 136).\n\n**Brian Kernighan's trick:** n & (n-1) clears the lowest set bit. Repeat until n = 0 to count set bits in O(number of set bits) rather than O(32).\n\n**Power-of-2:** n > 0 && (n & (n-1)) == 0. A power of 2 has exactly one set bit; n-1 flips all bits at or below that position.\n\n**Bitmask DP:** Represent a subset of n elements as a bitmask (integer). Enumerate all 2^n subsets in order. Bit j is set in mask iff element j is in the subset. Used for TSP, scheduling, and subset-sum variants.\n\n**Count Bits DP:** dp[i] = dp[i >> 1] + (i & 1). Right shift drops the last bit; add 1 if the last bit was set. Computes popcount for 0..n in O(n).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch XOR cancellation eliminate duplicate numbers, with binary representations shown at each step.',
      visualizer: 'BitManipulationVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'XOR single number, Brian Kernighan popcount, power-of-2 check, count bits DP, bitmask DP skeleton, subset enumeration, and missing number templates.',
      code: {
        language: 'java',
        snippet: `// ─── XOR Tricks ───────────────────────────────────────────
public int singleNumber(int[] nums) {
    int r = 0;
    for (int n : nums) r ^= n;
    return r;  // duplicates cancel (a^a=0), single remains
}

// Brian Kernighan: n & (n-1) clears lowest set bit each iteration
public int hammingWeight(int n) {
    int c = 0;
    while (n != 0) { n &= (n - 1); c++; }
    return c;
}

public boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}

// DP: dp[i] = dp[i>>1] + (i&1)  — counting bits for 0..n in O(n)
public int[] countBits(int n) {
    int[] dp = new int[n + 1];
    for (int i = 1; i <= n; i++)
        dp[i] = dp[i >> 1] + (i & 1);
    return dp;
}

// ─── Bitmask DP skeleton (TSP / visit-all-nodes) ──────────
// state = subset as int; bit j set means element j is included
for (int mask = 0; mask < (1 << n); mask++) {
    for (int j = 0; j < n; j++) {
        if ((mask >> j & 1) == 1)
            dp[mask] = Math.min(dp[mask ^ (1 << j)] + cost[j], dp[mask]);
    }
}

// ─── Subsets via bitmask enumeration (LC 78) ──────────────
List<List<Integer>> subsets = new ArrayList<>();
for (int mask = 0; mask < (1 << n); mask++) {
    List<Integer> sub = new ArrayList<>();
    for (int j = 0; j < n; j++)
        if ((mask >> j & 1) == 1) sub.add(nums[j]);
    subsets.add(sub);
}

// ─── Missing Number (LC 268): XOR 0..n with array ─────────
public int missingNumber(int[] nums) {
    int xor = nums.length;
    for (int i = 0; i < nums.length; i++) xor ^= i ^ nums[i];
    return xor;
}`,
      },
    },
  ],
  prevLesson: 'union-find',
  nextLesson: 'string-algorithms',
}
