import type { Lesson } from '../types'

export const trie: Lesson = {
  slug: 'trie',
  title: 'Trie (Prefix Tree)',
  track: 'dsa',
  cluster: 'Core Toolkit',
  lessonNumber: 13,
  tagline: 'Character-by-character tree enabling O(L) prefix queries impossible with hashing. Trade memory for prefix power.',
  keyConcepts: [
    {
      label: 'Autocomplete / Prefix Search',
      description: 'Find all words sharing a prefix in O(prefix_len + results). HashMaps cannot do this without scanning all keys.',
    },
    {
      label: 'Word Existence Checks',
      description: 'insert/search/startsWith all O(L). Wildcards (\'.\') handled via DFS on trie nodes.',
    },
    {
      label: 'XOR Trie',
      description: 'Insert integers bit-by-bit MSB→LSB. Query opposite bit greedily to maximize XOR in O(32).',
    },
    {
      label: 'Memory Trade-off',
      description: 'Each node holds 26 child pointers (or a HashMap). Consider compressed trie / radix tree or DAWG when memory matters.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**Trie (Prefix Tree):** Each node represents one character. Insert/search/startsWith all run in O(L) where L is word length.\n\n**TrieNode:** Holds an array of 26 child pointers (fast, but memory-heavy) or a HashMap (sparse/unicode-safe). A boolean \`end\` marks word completion.\n\n**XOR Trie:** Insert integers bit-by-bit from MSB to LSB. To maximize XOR, greedily choose the opposite bit at each level. Answers maximum XOR queries in O(32).\n\n**Word Search II:** Build a trie from the word list, then DFS over the board pruning branches not in the trie.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch words being inserted into the trie character by character, with path highlighting and node creation counts.',
      visualizer: 'TrieVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Trie class (insert/search/startsWith), Word Search II (trie-based board DFS), and XOR Trie templates.',
      code: {
        language: 'java',
        snippet: `// TrieNode — 26-child array (faster) or HashMap (sparse/unicode)
class TrieNode {
    TrieNode[] c = new TrieNode[26];
    boolean end = false;
}

class Trie {
    TrieNode root = new TrieNode();

    // O(L) insert
    public void insert(String w) {
        TrieNode cur = root;
        for (char ch : w.toCharArray()) {
            int i = ch - 'a';
            if (cur.c[i] == null) cur.c[i] = new TrieNode();
            cur = cur.c[i];
        }
        cur.end = true;
    }

    // O(L) exact search
    public boolean search(String w) {
        TrieNode n = node(w);
        return n != null && n.end;
    }

    // O(L) prefix check
    public boolean startsWith(String p) { return node(p) != null; }

    private TrieNode node(String s) {
        TrieNode cur = root;
        for (char ch : s.toCharArray()) {
            int i = ch - 'a';
            if (cur.c[i] == null) return null;
            cur = cur.c[i];
        }
        return cur;
    }
}

// Word Search II — trie-based board DFS
public List<String> findWords(char[][] board, String[] words) {
    Trie trie = new Trie();
    for (String w : words) trie.insert(w);
    Set<String> res = new HashSet<>();
    int R = board.length, C = board[0].length;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            dfs(board, r, c, trie.root, "", res);
    return new ArrayList<>(res);
}
void dfs(char[][] b, int r, int c, TrieNode node, String path, Set<String> res) {
    if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || b[r][c] == '#') return;
    int i = b[r][c] - 'a';
    if (node.c[i] == null) return; // prune — no trie path
    node = node.c[i]; path += b[r][c];
    if (node.end) res.add(path);
    char tmp = b[r][c]; b[r][c] = '#';
    dfs(b,r+1,c,node,path,res); dfs(b,r-1,c,node,path,res);
    dfs(b,r,c+1,node,path,res); dfs(b,r,c-1,node,path,res);
    b[r][c] = tmp;
}

// Maximum XOR of Two Numbers (XOR Trie)
int[][] xorTrie = new int[32*100001][2];
int xorIdx = 1;
void xorInsert(int n) {
    int cur = 0;
    for (int b = 31; b >= 0; b--) {
        int bit = (n >> b) & 1;
        if (xorTrie[cur][bit] == 0) xorTrie[cur][bit] = xorIdx++;
        cur = xorTrie[cur][bit];
    }
}
int xorQuery(int n) {
    int cur = 0, result = 0;
    for (int b = 31; b >= 0; b--) {
        int want = 1 - ((n >> b) & 1); // prefer opposite bit
        if (xorTrie[cur][want] != 0) { result |= (1 << b); cur = xorTrie[cur][want]; }
        else cur = xorTrie[cur][1-want];
    }
    return result;
}`,
      },
    },
  ],
  prevLesson: 'trees-bst',
  nextLesson: 'graphs-bfs-dfs',
}
