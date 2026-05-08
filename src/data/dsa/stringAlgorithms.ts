import type { Lesson } from '../types'

export const stringAlgorithms: Lesson = {
  slug: 'string-algorithms',
  title: 'String Algorithms + Parsing',
  track: 'dsa',
  cluster: 'Edge Cases',
  lessonNumber: 20,
  tagline: 'KMP for O(n+m) substring search via failure function. Rabin-Karp rolling hash. Expression evaluation via two-stack parsing. Bracket/nesting problems via stack.',
  keyConcepts: [
    {
      label: 'KMP Failure Function',
      description: 'Precompute the longest proper prefix that is also a suffix. Use it to skip redundant comparisons — O(n+m) overall, no text backtracking.',
    },
    {
      label: 'Rabin-Karp Rolling Hash',
      description: 'Hash each window in O(1) by subtracting the outgoing character and adding the incoming one. Average O(n+m) substring search.',
    },
    {
      label: 'Expression Evaluation',
      description: 'Two-stack parsing (values + operators) or a single stack with sign for +/- with parentheses. Handles precedence and nested expressions.',
    },
    {
      label: 'Bracket / Nesting via Stack',
      description: 'Push open brackets; on close bracket, check top of stack for match. Stack empty at end means valid. Also handles nested decode/decode-string.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `**KMP (Knuth-Morris-Pratt):** Build a failure function (LPS array) in O(m). During search, when a mismatch occurs at pattern[j], jump to failure[j-1] instead of restarting from scratch. Text pointer never moves backward — O(n+m) total.\n\n**Rabin-Karp:** Compute a hash for the first window, then roll: remove outgoing character's contribution, add incoming character's. Check for exact match only on hash collision.\n\n**Expression Evaluation:** Maintain a running result, current number, and sign. On '(', push result and sign to stack; reset. On ')', finish current sub-expression and combine with saved values.\n\n**Valid Parentheses / Stack:** Push opening brackets; on closing bracket, verify the top of the stack matches. O(n) time, O(n) space.`,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Watch KMP build the failure function and scan the text without backtracking, with text and pattern alignment shown.',
      visualizer: 'StringAlgorithmsVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'KMP failure function, KMP search (O(n+m) no backtracking), and Basic Calculator I (stack-based expression eval) templates.',
      code: {
        language: 'java',
        snippet: `// ─── KMP: Build Failure Function ─────────────────────────────────
int[] buildFailure(String p) {
    int m = p.length();
    int[] f = new int[m];
    int k = 0;
    for (int i = 1; i < m; i++) {
        while (k > 0 && p.charAt(k) != p.charAt(i)) k = f[k - 1];
        if (p.charAt(k) == p.charAt(i)) k++;
        f[i] = k;
    }
    return f;
}

// ─── KMP: Search — O(n + m), no text backtracking ────────────────
List<Integer> kmpSearch(String t, String p) {
    List<Integer> res = new ArrayList<>();
    int[] f = buildFailure(p);
    int k = 0;
    for (int i = 0; i < t.length(); i++) {
        while (k > 0 && p.charAt(k) != t.charAt(i)) k = f[k - 1];
        if (p.charAt(k) == t.charAt(i)) k++;
        if (k == p.length()) {
            res.add(i - k + 1);
            k = f[k - 1];   // continue searching for overlapping matches
        }
    }
    return res;
}

// ─── Basic Calculator I (handles +, -, parentheses) ──────────────
public int calculate(String s) {
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    int result = 0, num = 0, sign = 1;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) num = num * 10 + (c - '0');
        else if (c == '+') { result += sign * num; num = 0; sign = 1; }
        else if (c == '-') { result += sign * num; num = 0; sign = -1; }
        else if (c == '(') { stack.push(result); stack.push(sign); result = 0; sign = 1; }
        else if (c == ')') {
            result += sign * num; num = 0;
            result *= stack.pop();   // sign before '('
            result += stack.pop();   // result before '('
        }
    }
    return result + sign * num;
}`,
      },
    },
  ],
  prevLesson: 'bit-manipulation',
  nextLesson: 'designish',
}
