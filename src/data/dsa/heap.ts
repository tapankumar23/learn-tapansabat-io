import type { Lesson } from '../types'

export const heap: Lesson = {
  slug: 'heap',
  title: 'Heap / Priority Queue',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 6,
  tagline: "Use when you need repeated min/max access, Top-K elements, merging K sorted sequences, or a streaming median. Java's PriorityQueue is a min-heap; pass Comparator.reverseOrder() for max-heap.",
  keyConcepts: [
    {
      label: 'Top-K',
      description: 'Keep min-heap of size k. If new element > peek, poll then offer. O(n log k).',
    },
    {
      label: 'Merge K Sorted',
      description: 'Push each list head into min-heap. Poll smallest, push its next. O(n log k).',
    },
    {
      label: 'Streaming Median',
      description: 'Max-heap for lower half, min-heap for upper half. Balance sizes. Median from tops.',
    },
    {
      label: 'Sift-Up / Sift-Down',
      description: 'Insert at next leaf, sift up swapping with parent. Poll swaps root with last, sift down to smaller child.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `A binary heap is a **complete binary tree** stored as an array. For node at index i: parent = (i-1)/2, left child = 2i+1, right child = 2i+2. Min-heap invariant: every parent <= its children.\n\n**Sift-Up (Insert):** Add element at the next leaf position. Compare with parent. If smaller (min-heap), swap. Repeat up to root. Max O(log n) swaps.\n\n**Sift-Down (Poll):** Swap root with last element. Remove last. Compare new root with smaller child. Swap if needed. Repeat downward. Max O(log n) swaps.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Insert elements into a min-heap one by one (sift-up), then poll three times (sift-down). Watch each swap highlighted in the tree and array.',
      visualizer: 'HeapVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Kth largest (min-heap of size k), merge K sorted lists, and streaming median (two-heap trick).',
      code: {
        language: 'java',
        snippet: `// KTH LARGEST — min-heap keeps the k largest seen so far
public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> minH = new PriorityQueue<>();
    for (int n : nums) {
        minH.offer(n);
        if (minH.size() > k) minH.poll();
    }
    return minH.peek();
}
// Time O(n log k)  Space O(k)

// MERGE K SORTED LISTS — min-heap on node value
public ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> pq = new PriorityQueue<>(
        (a, b) -> Integer.compare(a.val, b.val)
    );
    for (ListNode h : lists) if (h != null) pq.offer(h);
    ListNode dummy = new ListNode(0), cur = dummy;
    while (!pq.isEmpty()) {
        cur.next = pq.poll();
        cur = cur.next;
        if (cur.next != null) pq.offer(cur.next);
    }
    return dummy.next;
}
// Time O(n log k)  Space O(k)  where n = total nodes, k = list count

// FIND MEDIAN FROM DATA STREAM — two balanced heaps
class MedianFinder {
    // lo = max-heap  (lower half)
    PriorityQueue<Integer> lo = new PriorityQueue<>(Comparator.reverseOrder());
    // hi = min-heap  (upper half)
    PriorityQueue<Integer> hi = new PriorityQueue<>();

    public void addNum(int n) {
        lo.offer(n);             // push to lower half
        hi.offer(lo.poll());     // ensure max(lo) <= min(hi)
        // keep lo.size() >= hi.size()
        if (lo.size() < hi.size()) lo.offer(hi.poll());
    }

    public double findMedian() {
        return lo.size() > hi.size()
            ? lo.peek()
            : (lo.peek() + hi.peek()) / 2.0;
    }
}
// NOTE: Use Integer.compare(a, b) NOT (a - b) — avoids int overflow!`,
      },
    },
  ],
  prevLesson: 'dynamic-programming',
  nextLesson: 'backtracking',
}
