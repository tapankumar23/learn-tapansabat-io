import type { Lesson } from '../types'

export const arraysTwoPointersPrefix: Lesson = {
  slug: 'arrays-two-pointers-prefix',
  title: 'Arrays, Two Pointers & Prefix Sums',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 9,
  tagline: 'Prefix sums: O(n) build, O(1) range queries. Two pointers: eliminate O(n^2) nested loops on sorted or positive data. Difference arrays: O(1) range updates, O(n) final prefix pass.',
  keyConcepts: [
    {
      label: 'Prefix Sum',
      description: 'O(n) build, O(1) range query. Sum from L to R = prefix[R+1] - prefix[L].',
    },
    {
      label: 'Two Pointers',
      description: 'Sorted or monotone condition eliminates O(n^2) nested loops. Left and right converge.',
    },
    {
      label: 'Difference Array',
      description: 'Range add in O(1) using diff[l] += v, diff[r+1] -= v. Apply prefix sum at the end.',
    },
    {
      label: 'Subarray Sum = K',
      description: 'Use prefix sum + HashMap. Count subarrays where prefix[j] - prefix[i] == k.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**Prefix sums** build in O(n) and answer range sum queries in O(1). Sum from L to R inclusive = prefix[R+1] - prefix[L].\n\n**Two pointers** eliminate O(n^2) nested loops. Requires sorted input or a monotone condition (e.g., all positive). Left and right converge based on whether the current sum is too small or too large.\n\n**Difference arrays** support O(1) range updates: diff[l] += v, diff[r+1] -= v. Apply a prefix pass at the end to recover the final array.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Interactive stepper for Prefix Sum Build, Two Pointers (sorted), and Difference Array.',
      visualizer: 'ArraysTwoPointersPrefixVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Prefix sum range query, two-pointer pair sum, subarray sum equals K, and difference array templates.',
      code: {
        language: 'java',
        snippet: `// PREFIX SUM — O(n) build, O(1) range query
int[] buildPrefix(int[] arr) {
    int[] prefix = new int[arr.length + 1];
    for (int i = 0; i < arr.length; i++) prefix[i+1] = prefix[i] + arr[i];
    return prefix;
}
int rangeSum(int[] prefix, int l, int r) { return prefix[r+1] - prefix[l]; }

// TWO POINTERS — pair sum in sorted array
List<int[]> twoSumSorted(int[] arr, int target) {
    List<int[]> res = new ArrayList<>();
    int l = 0, r = arr.length - 1;
    while (l < r) {
        int sum = arr[l] + arr[r];
        if (sum == target) { res.add(new int[]{l, r}); l++; r--; }
        else if (sum < target) l++;
        else r--;
    }
    return res;
}

// SUBARRAY SUM EQUALS K — O(n) prefix + HashMap
public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    count.put(0, 1);
    int sum = 0, res = 0;
    for (int n : nums) {
        sum += n;
        res += count.getOrDefault(sum - k, 0);
        count.merge(sum, 1, Integer::sum);
    }
    return res;
}

// DIFFERENCE ARRAY — O(1) range update
int[] applyRangeUpdates(int n, int[][] updates) {
    int[] diff = new int[n + 1];
    for (int[] u : updates) { diff[u[0]] += u[2]; diff[u[1]+1] -= u[2]; }
    int[] res = new int[n];
    int running = 0;
    for (int i = 0; i < n; i++) { running += diff[i]; res[i] = running; }
    return res;
}`,
      },
    },
  ],
  prevLesson: 'mixed-must-do',
  nextLesson: 'hashing-intervals-sweep',
}
