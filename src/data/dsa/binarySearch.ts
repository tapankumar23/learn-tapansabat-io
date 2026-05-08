import type { Lesson } from '../types'

export const binarySearch: Lesson = {
  slug: 'binary-search',
  title: 'Binary Search',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 2,
  tagline: 'Input is sorted, OR you can define a monotonic predicate f(x) where the answer is the boundary between false→true. O(log n) per search.',
  keyConcepts: [
    {
      label: 'Classic Search',
      description: 'Array is sorted. Shrink [lo, hi] toward target. Use mid = lo + (hi - lo) / 2 to avoid overflow.',
    },
    {
      label: 'Search on Answer',
      description: 'lo/hi are answer-space bounds. Define a canAchieve(mid) predicate. Binary search finds the boundary.',
    },
    {
      label: 'Lower / Upper Bound',
      description: 'Lower bound finds first index >= target (hi = n, loop while lo < hi). Upper bound finds first index > target.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `The key insight: you don't need a sorted array — you need a **monotonic predicate**. If you can answer "is mid a valid answer?" in O(P), the whole search is O(P · log R).\n\n**Classic:** Array is sorted. Shrink [lo, hi] toward target.\n\n**Search on Answer:** lo/hi are answer-space bounds. Predicate is canAchieve(mid).`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch lo, hi, and mid pointers converge on the target through binary halving.',
      visualizer: 'BinarySearchVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Classic binary search, lower/upper bound, and search-on-answer templates.',
      code: {
        language: 'java',
        snippet: `// ===== CLASSIC BINARY SEARCH =====
public int binarySearch(int[] arr, int target) {
    int lo = 0, hi = arr.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2; // avoid overflow
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

// ===== LOWER BOUND (first index >= target) =====
public int lowerBound(int[] arr, int target) {
    int lo = 0, hi = arr.length; // open interval [0, n)
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

// ===== UPPER BOUND (first index > target) =====
public int upperBound(int[] arr, int target) {
    int lo = 0, hi = arr.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

// ===== SEARCH ON ANSWER TEMPLATE =====
public int searchOnAnswer(int[] arr, int constraints) {
    int lo = minFeasible(arr);   // smallest possible answer
    int hi = maxFeasible(arr);   // largest possible answer
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canAchieve(arr, mid, constraints)) hi = mid; // find minimum feasible
        else lo = mid + 1;
    }
    return lo;
}`,
      },
    },
  ],
  prevLesson: 'sliding-window',
  nextLesson: 'recursion',
}
