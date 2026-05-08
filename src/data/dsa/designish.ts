import type { Lesson } from '../types'

export const designish: Lesson = {
  slug: 'designish',
  title: 'Design-ish DSA',
  track: 'dsa',
  cluster: 'Edge Cases',
  lessonNumber: 21,
  tagline: 'LRU, LFU, sliding window median, reservoir sampling — data structure design at interview depth',
  keyConcepts: [
    {
      label: 'LRU Cache',
      description: 'Doubly-linked list (DLL) + HashMap. Map gives O(1) node access; DLL maintains recency order (head = MRU, tail = LRU). get and put both O(1).',
    },
    {
      label: 'LFU Cache',
      description: 'Three maps: keyVal, keyFreq, freqKeys (freq → LinkedHashSet for LRU tiebreak). Track minFreq. All operations O(1) amortized.',
    },
    {
      label: 'Sliding Window Median',
      description: 'Two heaps (max-heap lower half, min-heap upper half). Lazy deletion via delayMap for elements leaving window. Rebalance to keep size diff ≤ 1.',
    },
    {
      label: 'Reservoir Sampling',
      description: 'Keep first k items. For item i > k: with probability k/i replace a random reservoir element. After n items, each element has k/n probability of being chosen.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**LRU Cache (O(1) get/put):** Combine a HashMap (O(1) access by key) with a doubly-linked list (O(1) move-to-front and remove-from-tail). Head = MRU, Tail = LRU. On get: move node to head. On put (new, full): remove tail node from both DLL and map, insert new node at head.\n\n**LFU Cache (O(1) with 3 maps):** Harder than LRU. Maintain keyVal (key→value), keyFreq (key→frequency), and freqKeys (freq→LinkedHashSet for LRU ordering within same frequency). Track minFreq; update on every access. Evict the first element of freqKeys.get(minFreq).\n\n**Sliding Window Median:** Two-heap approach with lazy deletion. Max-heap for the lower half, min-heap for the upper half. Invariant: max-heap.top() ≤ min-heap.top() and |sizes| differ by at most 1. Deletions use a delay map and are processed lazily during rebalance.\n\n**Reservoir Sampling:** Fill a reservoir of size k. For each subsequent item at index i, generate a random j in [0, i]. If j < k, replace reservoir[j]. Guarantees uniform probability k/n for each element.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch LRU Cache operations move nodes through the doubly-linked list, showing get and put with evictions.',
      visualizer: 'DesignishVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'LRU Cache (manual DLL + HashMap), LFU Cache (three-map approach), and Reservoir Sampling templates.',
      code: {
        language: 'java',
        snippet: `// ===== LRU CACHE — Manual DLL + HashMap =====
class LRUCache {
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0,0), tail = new Node(0,0);

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail; tail.prev = head;
    }

    public int get(int key) {
        if (!map.containsKey(key)) return -1;
        Node node = map.get(key);
        moveToHead(node);
        return node.val;
    }

    public void put(int key, int value) {
        if (map.containsKey(key)) {
            Node node = map.get(key);
            node.val = value;
            moveToHead(node);
        } else {
            if (map.size() == capacity) {
                Node lru = removeTail();
                map.remove(lru.key);
            }
            Node node = new Node(key, value);
            addToHead(node);
            map.put(key, node);
        }
    }

    private void addToHead(Node n) { n.prev=head; n.next=head.next; head.next.prev=n; head.next=n; }
    private void removeNode(Node n) { n.prev.next=n.next; n.next.prev=n.prev; }
    private void moveToHead(Node n) { removeNode(n); addToHead(n); }
    private Node removeTail() { Node n=tail.prev; removeNode(n); return n; }

    static class Node { int key, val; Node prev, next; Node(int k,int v){key=k;val=v;} }
}

// ===== LFU CACHE =====
class LFUCache {
    private final int capacity;
    private int minFreq;
    private final Map<Integer,Integer> keyVal = new HashMap<>();
    private final Map<Integer,Integer> keyFreq = new HashMap<>();
    private final Map<Integer,LinkedHashSet<Integer>> freqKeys = new HashMap<>();

    public LFUCache(int capacity) { this.capacity = capacity; }

    public int get(int key) {
        if (!keyVal.containsKey(key)) return -1;
        incrementFreq(key);
        return keyVal.get(key);
    }

    public void put(int key, int value) {
        if (capacity <= 0) return;
        if (keyVal.containsKey(key)) { keyVal.put(key, value); incrementFreq(key); return; }
        if (keyVal.size() == capacity) {
            LinkedHashSet<Integer> minSet = freqKeys.get(minFreq);
            int evict = minSet.iterator().next();
            minSet.remove(evict);
            keyVal.remove(evict); keyFreq.remove(evict);
        }
        keyVal.put(key, value); keyFreq.put(key, 1);
        freqKeys.computeIfAbsent(1, k -> new LinkedHashSet<>()).add(key);
        minFreq = 1;
    }

    private void incrementFreq(int key) {
        int f = keyFreq.get(key);
        keyFreq.put(key, f+1);
        freqKeys.get(f).remove(key);
        if (freqKeys.get(f).isEmpty() && f == minFreq) minFreq++;
        freqKeys.computeIfAbsent(f+1, k -> new LinkedHashSet<>()).add(key);
    }
}

// ===== RESERVOIR SAMPLING =====
public int[] reservoirSample(int[] stream, int k) {
    int[] reservoir = Arrays.copyOf(stream, k);
    Random rand = new Random();
    for (int i = k; i < stream.length; i++) {
        int j = rand.nextInt(i + 1);
        if (j < k) reservoir[j] = stream[i];
    }
    return reservoir;
}`,
      },
    },
  ],
  prevLesson: 'string-algorithms',
  nextLesson: 'sliding-window',
}
