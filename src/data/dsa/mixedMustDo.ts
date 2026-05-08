import type { Lesson } from '../types'

export const mixedMustDo: Lesson = {
  slug: 'mixed-must-do',
  title: 'Mixed Must-Do Interview Problems',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 8,
  tagline: 'These appear on virtually every MANG phone screen. Core tools: array manipulation, two pointers, hashmaps. Master these 11 problems and you own the first 45 minutes of any interview.',
  keyConcepts: [
    {
      label: 'HashMap O(n)',
      description: 'HashMap lookup is amortized O(1). Use for "have I seen this before?" and complement lookup.',
    },
    {
      label: 'Two Pointers',
      description: 'Kills O(n^2) on sorted arrays. Left and right converge for sum problems; skip duplicates in 3Sum.',
    },
    {
      label: 'Sort First',
      description: 'Sort enables two-pointer and greedy approaches. Required for Merge Intervals and 3Sum.',
    },
    {
      label: 'Dedup in 3Sum',
      description: 'After fixing the outer pointer, skip duplicate values at both the outer and inner pointer positions.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `These problems appear on virtually every MANG phone screen. The core tools are array manipulation, two pointers, and hashmaps.\n\n**HashMap O(n):** Use for "have I seen this?" or frequency counting. Classic: Two Sum complement lookup.\n\n**Two Pointers:** Kills O(n^2) on sorted arrays. Left and right converge for pair-sum problems. Skip duplicates in 3Sum.\n\n**Sort First:** Enables greedy merging in Merge Intervals and two-pointer in 3Sum.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Interactive stepper for 3Sum, Container With Most Water, and Merge Intervals.',
      visualizer: 'MixedMustDoVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Two Sum, 3Sum, Container with Most Water, and Merge Intervals Java templates.',
      code: {
        language: 'java',
        snippet: `// TWO SUM — O(n) HashMap complement lookup
public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int comp = target - nums[i];
        if (map.containsKey(comp)) return new int[]{map.get(comp), i};
        map.put(nums[i], i);
    }
    return new int[]{};
}

// 3SUM — O(n^2) sort + two pointers
public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i-1]) continue; // skip outer dup
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum == 0) {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                while (l < r && nums[l] == nums[l+1]) l++;
                while (l < r && nums[r] == nums[r-1]) r--;
                l++; r--;
            } else if (sum < 0) l++;
            else r--;
        }
    }
    return res;
}

// MERGE INTERVALS — O(n log n) sort by start
public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    List<int[]> res = new ArrayList<>();
    int[] cur = intervals[0];
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] <= cur[1]) cur[1] = Math.max(cur[1], intervals[i][1]);
        else { res.add(cur); cur = intervals[i]; }
    }
    res.add(cur);
    return res.toArray(new int[0][]);
}`,
      },
    },
  ],
  prevLesson: 'backtracking',
  nextLesson: 'arrays-two-pointers-prefix',
}
