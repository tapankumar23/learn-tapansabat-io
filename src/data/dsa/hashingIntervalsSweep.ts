import type { Lesson } from '../types'

export const hashingIntervalsSweep: Lesson = {
  slug: 'hashing-intervals-sweep',
  title: 'Hashing, Intervals & Sweep Line',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 10,
  tagline: 'HashMap gives O(1) lookup and frequency counting. Intervals model time-ranges, booking windows, and coverage. Sweep line converts 2-D overlap problems into a 1-D sorted scan — counting active events becomes O(n log n).',
  keyConcepts: [
    {
      label: 'Hashing',
      description: 'HashMap gives O(1) lookup. Use sorted-char key for anagrams, complement lookup for Two Sum, HashSet boundary for longest consecutive run.',
    },
    {
      label: 'Intervals',
      description: 'Sort by start time. Merging overlaps: if next.start <= current.end, extend. Overlap check: [a,b] and [c,d] overlap iff a < d && c < b.',
    },
    {
      label: 'Sweep Line',
      description: 'Explode each interval into two events: (start, +1) and (end, -1). Sort all events. Scan left-to-right; peak counter = minimum rooms needed.',
    },
    {
      label: 'Anagram Grouping',
      description: 'Sort each word to get a canonical key. Group by key in a HashMap. O(n * k log k) where k is word length.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**Hashing:** Use a HashMap when you need O(1) "have I seen this before?" or frequency counting. Canonical use-cases: anagram detection (sorted-char key), two-sum complement lookup, longest consecutive run (HashSet boundary check).\n\n**Intervals:** Sort intervals by start time. Merging overlaps: if next.start <= current.end, extend. Checking overlap: [a,b] and [c,d] overlap iff a < d && c < b.\n\n**Sweep Line:** Explode each interval into two events: (start, +1) and (end, -1). Sort all events. Scan left to right maintaining a running counter. Peak counter = minimum rooms / maximum concurrent meetings.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Interactive stepper for HashMap operations, interval merging, and sweep line event processing.',
      visualizer: 'HashingIntervalsSweepVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Anagram grouping, merge intervals, minimum meeting rooms (sweep line), and longest consecutive sequence templates.',
      code: {
        language: 'java',
        snippet: `// GROUP ANAGRAMS — O(n * k log k)
public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> map = new HashMap<>();
    for (String s : strs) {
        char[] chars = s.toCharArray(); Arrays.sort(chars);
        map.computeIfAbsent(new String(chars), k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(map.values());
}

// MERGE INTERVALS — O(n log n)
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
}

// MIN MEETING ROOMS — sweep line O(n log n)
public int minMeetingRooms(int[][] intervals) {
    int n = intervals.length;
    int[] starts = new int[n], ends = new int[n];
    for (int i = 0; i < n; i++) { starts[i] = intervals[i][0]; ends[i] = intervals[i][1]; }
    Arrays.sort(starts); Arrays.sort(ends);
    int rooms = 0, maxRooms = 0, e = 0;
    for (int s : starts) {
        if (s < ends[e]) rooms++;
        else e++;
        maxRooms = Math.max(maxRooms, rooms);
    }
    return maxRooms;
}

// LONGEST CONSECUTIVE SEQUENCE — O(n) HashSet
public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int n : nums) set.add(n);
    int longest = 0;
    for (int n : set) {
        if (!set.contains(n - 1)) { // start of sequence
            int len = 1;
            while (set.contains(n + len)) len++;
            longest = Math.max(longest, len);
        }
    }
    return longest;
}`,
      },
    },
  ],
  prevLesson: 'arrays-two-pointers-prefix',
  nextLesson: 'linked-lists',
}
