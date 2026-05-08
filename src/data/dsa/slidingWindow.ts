import type { Lesson } from '../types'

export const slidingWindow: Lesson = {
  slug: 'sliding-window',
  title: 'Sliding Window',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 1,
  tagline: 'Contiguous subarray/substring satisfying a constraint — O(n) by maintaining a window that expands right and contracts left.',
  keyConcepts: [
    {
      label: 'Fixed Window',
      description: 'Window size stays constant at k. Advance left by 1 every time right passes k.',
    },
    {
      label: 'Variable Window',
      description: 'Window shrinks from the left whenever the constraint is violated. Right pointer never moves back.',
    },
    {
      label: 'Invariant',
      description: 'The window [left, right] always satisfies the problem constraint. Violations trigger left to advance.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `Two variants share the same pointer-pair skeleton but differ in how the window contracts.\n\n**Fixed Window (size k):** Advance left by 1 every time right advances past k.\n\n**Variable Window:** Shrink from the left while the constraint is violated.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Observe how the left and right pointers move across the array as the window expands and contracts.',
      visualizer: 'SlidingWindowVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Fixed-window and variable-window templates ready to adapt.',
      code: {
        language: 'java',
        snippet: `// ===== FIXED WINDOW =====
public int maxSumFixed(int[] arr, int k) {
    int windowSum = 0, maxSum = Integer.MIN_VALUE;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    maxSum = windowSum;
    for (int i = k; i < arr.length; i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = Math.max(maxSum, windowSum);
    }
    return maxSum;
}

// ===== VARIABLE WINDOW (general template) =====
public int variableWindow(int[] arr) {
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, result = 0;
    for (int right = 0; right < arr.length; right++) {
        freq.merge(arr[right], 1, Integer::sum);
        while (freq.size() > 2) {
            freq.merge(arr[left], -1, Integer::sum);
            if (freq.get(arr[left]) == 0) freq.remove(arr[left]);
            left++;
        }
        result = Math.max(result, right - left + 1);
    }
    return result;
}

// ===== SLIDING WINDOW MAXIMUM (monotonic deque) =====
public int[] maxSlidingWindow(int[] nums, int k) {
    int n = nums.length;
    int[] result = new int[n - k + 1];
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!dq.isEmpty() && dq.peekFirst() < i - k + 1) dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] < nums[i]) dq.pollLast();
        dq.offerLast(i);
        if (i >= k - 1) result[i - k + 1] = nums[dq.peekFirst()];
    }
    return result;
}`,
      },
    },
  ],
  prevLesson: 'designish',
  nextLesson: 'binary-search',
}
