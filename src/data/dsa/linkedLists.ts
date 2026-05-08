import type { Lesson } from '../types'

export const linkedLists: Lesson = {
  slug: 'linked-lists',
  title: 'Linked Lists',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 11,
  tagline: 'Master in-place O(1)-space manipulation using three canonical tools: dummy head, slow/fast pointers, and recursion. Floyd\'s cycle detection is the signature algorithm — elegant, O(1) space, and the entry point for a dozen interview problems.',
  keyConcepts: [
    {
      label: 'Dummy Head',
      description: 'Create a fake node before the real head. Return dummy.next at the end. Eliminates null-checks when stitching nodes onto an initially empty result list.',
    },
    {
      label: 'Slow / Fast Pointers',
      description: 'Fast moves 2x faster than slow. When fast reaches the end, slow is at the midpoint. Used for cycle detection, finding middle, Nth from end.',
    },
    {
      label: "Floyd's Cycle Detection",
      description: 'Phase 1: find meeting point (cycle exists if slow == fast). Phase 2: reset slow to head, advance both 1 step — they meet at cycle entry.',
    },
    {
      label: 'In-Place Reversal',
      description: 'prev/cur/next triple: save next, reverse link, advance prev, advance cur. O(n) time, O(1) space.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `Each node holds a **value** and a **next** pointer. The last node's next = null. A **dummy/sentinel head** simplifies edge cases when inserting at the front.\n\n**Dummy Head Pattern:** Create a fake node before the real head. Return dummy.next at the end. Eliminates null-checks when stitching nodes onto an initially empty result list.\n\n**Floyd's Cycle Detection:** Slow pointer moves 1 step, fast pointer moves 2 steps. If they meet, a cycle exists. Reset slow to head and advance both 1 step to find the exact cycle entry node.`,
    },
    {
      heading: "Step-Through Visualizer — Floyd's",
      body: "Watch slow and fast pointers traverse the linked list. Phase 1 detects the meeting point; Phase 2 finds the cycle entry node.",
      visualizer: 'LinkedListsVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Reverse linked list (iterative + recursive), Floyd\'s cycle detection, and remove Nth from end templates.',
      code: {
        language: 'java',
        snippet: `// Iterative — O(n) time, O(1) space
public ListNode reverseList(ListNode head) {
    ListNode p = null, c = head;
    while (c != null) {
        ListNode n = c.next;   // 1. save next
        c.next = p;            // 2. reverse link
        p = c;                 // 3. advance prev
        c = n;                 // 4. advance cur
    }
    return p;                  // new head
}

// LC 141 — O(n) time, O(1) space — no HashSet
public boolean hasCycle(ListNode h) {
    ListNode s = h, f = h;
    while (f != null && f.next != null) {
        s = s.next;
        f = f.next.next;
        if (s == f) return true;
    }
    return false;
}

// LC 142 — find the exact cycle-entry node
// Math: dist(head->entry) == dist(meet->entry going forward)
public ListNode detectCycle(ListNode h) {
    ListNode s = h, f = h;
    while (f != null && f.next != null) {
        s = s.next;
        f = f.next.next;
        if (s == f) {
            s = h;                  // reset slow to head
            while (s != f) {       // both advance 1 step
                s = s.next;
                f = f.next;
            }
            return s;              // cycle start node
        }
    }
    return null;
}

// LC 19 — dummy head + two pointers (n+1) apart
public ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode fast = dummy, slow = dummy;
    for (int i = 0; i <= n; i++) fast = fast.next; // n+1 gap
    while (fast != null) {
        slow = slow.next;
        fast = fast.next;
    }
    slow.next = slow.next.next;  // unlink target node
    return dummy.next;
}`,
      },
    },
  ],
  prevLesson: 'hashing-intervals-sweep',
  nextLesson: 'trees-bst',
}
