import type { Lesson } from '../types'

export const monotonicStack: Lesson = {
  slug: 'monotonic-stack',
  title: 'Monotonic Stack',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 4,
  tagline: 'Use when you need the next/previous greater or smaller element, histogram areas, or temperature spans. Maintain a stack monotonically increasing or decreasing — pop and process when the invariant is violated.',
  keyConcepts: [
    {
      label: 'Increasing Stack',
      description: 'Pop when arr[i] is smaller than top. Used for next smaller element, largest rectangle.',
    },
    {
      label: 'Decreasing Stack',
      description: 'Pop when arr[i] is larger than top. Used for next greater element, daily temperatures.',
    },
    {
      label: 'Store Indices',
      description: 'Almost always store indices, not values. Lets you compute widths, spans, distances.',
    },
    {
      label: 'Sentinel Trick',
      description: 'Append a sentinel value (0 or -infinity) to flush the stack at the end. Avoids a separate post-loop cleanup pass.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `A monotonic stack keeps elements in a sorted order. When the current element violates the order, we pop and process — each element is pushed and popped at most once, giving **O(n) total** work.\n\n**The Pop Moment:** When you pop index j because arr[i] triggered it: arr[i] is the **next greater element** for j. The new stack top is the **previous greater element**. One pop gives you both answers.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Visualizing a decreasing monotonic stack on the input array. Bars are current element; highlighted bars are in the stack.',
      visualizer: 'MonotonicStackVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Next greater element, largest rectangle in histogram, and trapping rain water templates.',
      code: {
        language: 'java',
        snippet: `// NEXT GREATER ELEMENT — O(n) decreasing monotonic stack
public int[] nextGreaterElement(int[] nums) {
    int n = nums.length; int[] result = new int[n]; Arrays.fill(result, -1);
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!stack.isEmpty() && nums[stack.peek()] < nums[i])
            result[stack.pop()] = nums[i];
        stack.push(i);
    }
    return result;
}

// LARGEST RECTANGLE IN HISTOGRAM — sentinel trick
public int largestRectangleArea(int[] heights) {
    int n = heights.length, maxArea = 0;
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : heights[i];
        while (!stack.isEmpty() && heights[stack.peek()] > h) {
            int height = heights[stack.pop()];
            int width = stack.isEmpty() ? i : i - stack.peek() - 1;
            maxArea = Math.max(maxArea, height * width);
        }
        stack.push(i);
    }
    return maxArea;
}

// TRAPPING RAIN WATER — two-pointer O(1) space
public int trap(int[] height) {
    int left=0, right=height.length-1, water=0, maxL=0, maxR=0;
    while (left < right) {
        if (height[left] <= height[right]) {
            maxL = Math.max(maxL, height[left]);
            water += maxL - height[left++];
        } else {
            maxR = Math.max(maxR, height[right]);
            water += maxR - height[right--];
        }
    }
    return water;
}`,
      },
    },
  ],
  prevLesson: 'recursion',
  nextLesson: 'dynamic-programming',
}
