// Runnable coding problems. Each problem is solvable in JavaScript or Python; tests are
// executed in the browser (JS in a Web Worker, Python via Pyodide).
//
// compare: "exact" (default, deep-equal JSON) | "unordered" (top-level array, any order)
//          | "unorderedDeep" (array of arrays, inner and outer order ignored) | "float"

export const problems = [
  {
    id: "two-sum",
    title: "Two Sum",
    level: "easy",
    tags: ["Hash Map", "Array"],
    fn: "twoSum",
    params: ["nums", "target"],
    desc: `נתון מערך מספרים \`nums\` ומספר \`target\`. החזר את **האינדקסים** של שני מספרים שסכומם \`target\` (בסדר עולה). מובטח שיש פתרון יחיד.

דוגמה: \`nums = [2,7,11,15], target = 9\` → \`[0,1]\``,
    hints: ["פתרון נאיבי: שתי לולאות — O(n²).", "לכל מספר, ה'משלים' שלו הוא target - n. איך מוצאים אותו ב-O(1)?", "Hash map מערך → אינדקס, במעבר אחד."],
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    ],
    solution: {
      js: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      py: `def twoSum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`,
    },
    complexity: "O(n) זמן, O(n) זיכרון",
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    level: "easy",
    tags: ["Stack", "String"],
    fn: "isValid",
    params: ["s"],
    desc: `בדוק האם מחרוזת שמכילה רק \`()[]{}\` מאוזנת: כל פותח נסגר ע"י אותו סוג ובסדר הנכון.

\`"()[]{}"\` → \`true\`, \`"(]"\` → \`false\`, \`"([)]"\` → \`false\``,
    hints: ["איזה מבנה נתונים שומר 'מה נפתח אחרון'?", "Stack: פותח → push, סוגר → בדוק שה-top תואם ו-pop.", "בסוף ה-stack חייב להיות ריק."],
    tests: [
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["([)]"], expected: false },
      { args: ["{[]}"], expected: true },
      { args: [""], expected: true },
      { args: ["(("], expected: false },
      { args: ["]"], expected: false },
    ],
    solution: {
      js: `function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}`,
      py: `def isValid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    },
    complexity: "O(n) זמן, O(n) זיכרון",
  },
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    level: "easy",
    tags: ["Hash Set"],
    fn: "containsDuplicate",
    params: ["nums"],
    desc: `החזר \`true\` אם ערך כלשהו מופיע במערך לפחות פעמיים.`,
    hints: ["Set זוכר מה כבר ראינו.", "אפשר גם להשוות את גודל ה-Set לאורך המערך."],
    tests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3, 4]], expected: false },
      { args: [[]], expected: false },
    ],
    solution: {
      js: `function containsDuplicate(nums) {
  return new Set(nums).size !== nums.length;
}`,
      py: `def containsDuplicate(nums):
    return len(set(nums)) != len(nums)`,
    },
    complexity: "O(n)",
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    level: "easy",
    tags: ["Hash Map", "String"],
    fn: "isAnagram",
    params: ["s", "t"],
    desc: `החזר \`true\` אם \`t\` היא אנגרמה של \`s\` (אותן אותיות באותן כמויות).

\`"anagram", "nagaram"\` → \`true\``,
    hints: ["ספירת תווים.", "מיון שתי המחרוזות הוא O(n log n); ספירה היא O(n)."],
    tests: [
      { args: ["anagram", "nagaram"], expected: true },
      { args: ["rat", "car"], expected: false },
      { args: ["a", "ab"], expected: false },
    ],
    solution: {
      js: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = {};
  for (const c of s) count[c] = (count[c] || 0) + 1;
  for (const c of t) {
    if (!count[c]) return false;
    count[c]--;
  }
  return true;
}`,
      py: `from collections import Counter

def isAnagram(s, t):
    return Counter(s) == Counter(t)`,
    },
    complexity: "O(n)",
  },
  {
    id: "best-time-stock",
    title: "Best Time to Buy and Sell Stock",
    level: "easy",
    tags: ["Array", "Greedy"],
    fn: "maxProfit",
    params: ["prices"],
    desc: `\`prices[i]\` הוא מחיר מניה ביום i. מותר לקנות פעם אחת ולמכור פעם אחת (אחרי הקנייה). החזר את הרווח המקסימלי (או 0).

\`[7,1,5,3,6,4]\` → \`5\``,
    hints: ["עבור כל יום — מה המחיר הנמוך ביותר שראינו עד עכשיו?"],
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[2, 4, 1]], expected: 2 },
    ],
    solution: {
      js: `function maxProfit(prices) {
  let min = Infinity, best = 0;
  for (const p of prices) {
    min = Math.min(min, p);
    best = Math.max(best, p - min);
  }
  return best;
}`,
      py: `def maxProfit(prices):
    lo, best = float("inf"), 0
    for p in prices:
        lo = min(lo, p)
        best = max(best, p - lo)
    return best`,
    },
    complexity: "O(n) זמן, O(1) זיכרון",
  },
  {
    id: "fizzbuzz",
    title: "FizzBuzz",
    level: "easy",
    tags: ["Basics"],
    fn: "fizzBuzz",
    params: ["n"],
    desc: `החזר מערך מחרוזות מ-1 עד n: "Fizz" לכפולות של 3, "Buzz" לכפולות של 5, "FizzBuzz" לכפולות של שניהם, ואחרת המספר כמחרוזת.

כן, זה עדיין מופיע בסינונים ראשוניים 🙂`,
    hints: ["לבדוק קודם את המקרה של 15."],
    tests: [
      { args: [3], expected: ["1", "2", "Fizz"] },
      { args: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
      { args: [15], expected: ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"] },
    ],
    solution: {
      js: `function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    out.push(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : String(i));
  }
  return out;
}`,
      py: `def fizzBuzz(n):
    return ["FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i)
            for i in range(1, n + 1)]`,
    },
    complexity: "O(n)",
  },
  {
    id: "valid-palindrome",
    title: "Valid Palindrome",
    level: "easy",
    tags: ["Two Pointers", "String"],
    fn: "isPalindrome",
    params: ["s"],
    desc: `בדוק אם מחרוזת היא פלינדרום אחרי התעלמות מתווים שאינם אותיות/ספרות (באנגלית) ומאותיות גדולות/קטנות.

\`"A man, a plan, a canal: Panama"\` → \`true\``,
    hints: ["שני מצביעים מהקצוות, דלג על תווים לא אלפאנומריים."],
    tests: [
      { args: ["A man, a plan, a canal: Panama"], expected: true },
      { args: ["race a car"], expected: false },
      { args: [" "], expected: true },
    ],
    solution: {
      js: `function isPalindrome(s) {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let i = 0, j = t.length - 1;
  while (i < j) if (t[i++] !== t[j--]) return false;
  return true;
}`,
      py: `def isPalindrome(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]`,
    },
    complexity: "O(n)",
  },
  {
    id: "merge-sorted",
    title: "Merge Two Sorted Arrays",
    level: "easy",
    tags: ["Two Pointers", "Sorting"],
    fn: "mergeSorted",
    params: ["a", "b"],
    desc: `מזג שני מערכים ממוינים למערך ממוין אחד — **בלי** להשתמש ב-sort.`,
    hints: ["שני מצביעים, כל פעם לוקחים את הקטן מבין השניים."],
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1]], expected: [1] },
      { args: [[1, 1, 2], [1, 3]], expected: [1, 1, 1, 2, 3] },
    ],
    solution: {
      js: `function mergeSorted(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return out.concat(a.slice(i), b.slice(j));
}`,
      py: `def mergeSorted(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]`,
    },
    complexity: "O(n+m)",
  },
  {
    id: "binary-search",
    title: "Binary Search",
    level: "easy",
    tags: ["Binary Search"],
    fn: "search",
    params: ["nums", "target"],
    desc: `במערך ממוין עולה, החזר את האינדקס של \`target\` או \`-1\`. דרישה: O(log n).`,
    hints: ["lo, hi ותנאי עצירה lo <= hi.", "mid = lo + floor((hi - lo) / 2)"],
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[], 1], expected: -1 },
    ],
    solution: {
      js: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      py: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    },
    complexity: "O(log n)",
  },
  {
    id: "group-anagrams",
    title: "Group Anagrams",
    level: "medium",
    tags: ["Hash Map", "String"],
    fn: "groupAnagrams",
    params: ["words"],
    compare: "unorderedDeep",
    desc: `קבץ מילים שהן אנגרמות זו של זו. הסדר לא משנה.

\`["eat","tea","tan","ate","nat","bat"]\` → \`[["eat","tea","ate"],["tan","nat"],["bat"]]\``,
    hints: ["מה משותף לכל האנגרמות? מפתח קנוני.", "המילה הממוינת כמפתח ב-hash map."],
    tests: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], expected: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] },
      { args: [[""]], expected: [[""]] },
      { args: [["a"]], expected: [["a"]] },
    ],
    solution: {
      js: `function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
      py: `from collections import defaultdict

def groupAnagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())`,
    },
    complexity: "O(n·k log k) כש-k אורך מילה",
  },
  {
    id: "top-k-frequent",
    title: "Top K Frequent Elements",
    level: "medium",
    tags: ["Hash Map", "Heap", "Bucket Sort"],
    fn: "topKFrequent",
    params: ["nums", "k"],
    compare: "unordered",
    desc: `החזר את k האיברים השכיחים ביותר (בכל סדר). מובטחת תשובה יחידה.

\`[1,1,1,2,2,3], k=2\` → \`[1,2]\``,
    hints: ["קודם ספירה.", "מיון לפי שכיחות — O(n log n). Heap בגודל k — O(n log k). Bucket sort — O(n)."],
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
      { args: [[4, 4, 5, 5, 5, 6, 6, 6, 6], 2], expected: [5, 6] },
    ],
    solution: {
      js: `function topKFrequent(nums, k) {
  const count = new Map();
  for (const n of nums) count.set(n, (count.get(n) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, c] of count) buckets[c].push(n);
  const out = [];
  for (let c = buckets.length - 1; c > 0 && out.length < k; c--) out.push(...buckets[c]);
  return out.slice(0, k);
}`,
      py: `from collections import Counter

def topKFrequent(nums, k):
    return [n for n, _ in Counter(nums).most_common(k)]`,
    },
    complexity: "O(n) עם bucket sort",
  },
  {
    id: "longest-substring",
    title: "Longest Substring Without Repeating Characters",
    level: "medium",
    tags: ["Sliding Window", "Hash Map"],
    fn: "lengthOfLongestSubstring",
    params: ["s"],
    desc: `החזר את האורך של תת-המחרוזת הרציפה הארוכה ביותר בלי תווים חוזרים.

\`"abcabcbb"\` → \`3\` ("abc")`,
    hints: ["Sliding window [l, r].", "שמור את המיקום האחרון של כל תו; כשתו חוזר בתוך החלון — הזז את l."],
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: [""], expected: 0 },
      { args: ["abba"], expected: 2 },
    ],
    solution: {
      js: `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    if (last.has(s[r]) && last.get(s[r]) >= l) l = last.get(s[r]) + 1;
    last.set(s[r], r);
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
      py: `def lengthOfLongestSubstring(s):
    last, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1
        last[ch] = r
        best = max(best, r - l + 1)
    return best`,
    },
    complexity: "O(n)",
  },
  {
    id: "product-except-self",
    title: "Product of Array Except Self",
    level: "medium",
    tags: ["Prefix Sum", "Array"],
    fn: "productExceptSelf",
    params: ["nums"],
    desc: `החזר מערך שבו כל איבר הוא מכפלת כל האיברים **חוץ** ממנו — בלי חילוק וב-O(n).

\`[1,2,3,4]\` → \`[24,12,8,6]\``,
    hints: ["מכפלת כל מה שמשמאל × מכפלת כל מה שמימין.", "מעבר משמאל לימין ואז מימין לשמאל."],
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[1, 0, 3]], expected: [0, 3, 0] },
    ],
    solution: {
      js: `function productExceptSelf(nums) {
  const out = new Array(nums.length).fill(1);
  let left = 1;
  for (let i = 0; i < nums.length; i++) { out[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = nums.length - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }
  return out;
}`,
      py: `def productExceptSelf(nums):
    out = [1] * len(nums)
    left = 1
    for i in range(len(nums)):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in reversed(range(len(nums))):
        out[i] *= right
        right *= nums[i]
    return out`,
    },
    complexity: "O(n) זמן, O(1) זיכרון נוסף",
  },
  {
    id: "merge-intervals",
    title: "Merge Intervals",
    level: "medium",
    tags: ["Sorting", "Intervals"],
    fn: "merge",
    params: ["intervals"],
    desc: `מזג קטעים חופפים. \`[[1,3],[2,6],[8,10],[15,18]]\` → \`[[1,6],[8,10],[15,18]]\`

(שאלה מאוד נפוצה — מופיעה גם בגרסאות של "לוח פגישות").`,
    hints: ["למיין לפי התחלה.", "אם הקטע הנוכחי מתחיל לפני שהאחרון נגמר — להאריך את האחרון."],
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
    ],
    solution: {
      js: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of intervals) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`,
      py: `def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`,
    },
    complexity: "O(n log n)",
  },
  {
    id: "num-islands",
    title: "Number of Islands",
    level: "medium",
    tags: ["Graph", "BFS/DFS", "Grid"],
    fn: "numIslands",
    params: ["grid"],
    desc: `נתונה מטריצה של "1" (יבשה) ו-"0" (מים). ספור איים — אזורי יבשה מחוברים אופקית/אנכית.`,
    hints: ["עבור כל '1' שלא ביקרנו בו — מצאנו אי חדש.", "DFS/BFS שמסמן את כל האי כ'ביקרנו'."],
    tests: [
      {
        args: [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]],
        expected: 3,
      },
      { args: [[["1", "1", "1"], ["0", "1", "0"], ["1", "1", "1"]]], expected: 1 },
      { args: [[["0"]]], expected: 0 },
    ],
    solution: {
      js: `function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== "1") return;
    grid[r][c] = "0";
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (grid[r][c] === "1") { count++; sink(r, c); }
  return count;
}`,
      py: `def numIslands(grid):
    R, C = len(grid), len(grid[0])
    count = 0
    def sink(r, c):
        stack = [(r, c)]
        while stack:
            r, c = stack.pop()
            if 0 <= r < R and 0 <= c < C and grid[r][c] == "1":
                grid[r][c] = "0"
                stack += [(r+1, c), (r-1, c), (r, c+1), (r, c-1)]
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count`,
    },
    complexity: "O(R·C)",
  },
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    level: "easy",
    tags: ["DP"],
    fn: "climbStairs",
    params: ["n"],
    desc: `אפשר לעלות מדרגה אחת או שתיים בכל צעד. בכמה דרכים שונות אפשר להגיע למדרגה n?`,
    hints: ["ways(n) = ways(n-1) + ways(n-2)", "זה פיבונאצ'י — אפשר עם שני משתנים."],
    tests: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [5], expected: 8 },
      { args: [30], expected: 1346269 },
    ],
    solution: {
      js: `function climbStairs(n) {
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
      py: `def climbStairs(n):
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
    },
    complexity: "O(n) זמן, O(1) זיכרון",
  },
  {
    id: "coin-change",
    title: "Coin Change",
    level: "medium",
    tags: ["DP"],
    fn: "coinChange",
    params: ["coins", "amount"],
    desc: `מספר המטבעות המינימלי שסכומם \`amount\` (כמות בלתי מוגבלת מכל מטבע). אם אי אפשר — \`-1\`.

\`coins=[1,2,5], amount=11\` → \`3\``,
    hints: ["Greedy לא תמיד עובד (נסה [1,3,4] עם 6).", "dp[x] = min(dp[x - c] + 1) לכל מטבע c."],
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[1, 3, 4], 6], expected: 2 },
    ],
    solution: {
      js: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let x = 1; x <= amount; x++)
    for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
      py: `def coinChange(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x:
                dp[x] = min(dp[x], dp[x - c] + 1)
    return -1 if dp[amount] == INF else dp[amount]`,
    },
    complexity: "O(amount · coins)",
  },
  {
    id: "flatten",
    title: "Flatten Nested Array",
    level: "easy",
    tags: ["Recursion"],
    fn: "flatten",
    params: ["arr"],
    desc: `שטח מערך מקונן לעומק כלשהו — **בלי** \`flat(Infinity)\` / ספריות.

\`[1,[2,[3,[4]],5]]\` → \`[1,2,3,4,5]\``,
    hints: ["רקורסיה: אם האיבר הוא מערך — שטח אותו.", "גרסה איטרטיבית עם stack."],
    tests: [
      { args: [[1, [2, [3, [4]], 5]]], expected: [1, 2, 3, 4, 5] },
      { args: [[]], expected: [] },
      { args: [[[[]], [1]]], expected: [1] },
    ],
    solution: {
      js: `function flatten(arr) {
  const out = [];
  for (const x of arr) Array.isArray(x) ? out.push(...flatten(x)) : out.push(x);
  return out;
}`,
      py: `def flatten(arr):
    out = []
    for x in arr:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out`,
    },
    complexity: "O(n)",
  },
  {
    id: "rate-limiter-log",
    title: "Rate Limiter (sliding log)",
    level: "medium",
    tags: ["Backend", "Queue", "Design"],
    fn: "rateLimit",
    params: ["timestamps", "limit", "windowMs"],
    desc: `קיבלת רשימת זמני בקשות (ms, ממוינים) של משתמש אחד. החזר מערך בוליאני: האם כל בקשה מאושרת, כש**מותר לכל היותר \`limit\` בקשות מאושרות בכל חלון של \`windowMs\`** (חלון: \`(t - windowMs, t]\`). בקשה שנדחתה לא נספרת.

שאלה "בקאנדית" שמופיעה בגרסאות שונות בראיונות בישראל.`,
    hints: ["תור של זמני הבקשות שאושרו.", "לפני כל בקשה — הוצא מהתור זמנים ישנים (t - ts >= windowMs)."],
    tests: [
      { args: [[0, 100, 200, 300], 3, 1000], expected: [true, true, true, false] },
      { args: [[0, 100, 200, 1000, 1100], 2, 1000], expected: [true, true, false, true, true] },
      { args: [[0, 999, 1000, 1001], 1, 1000], expected: [true, false, true, false] },
    ],
    solution: {
      js: `function rateLimit(timestamps, limit, windowMs) {
  const q = [];
  let head = 0;
  return timestamps.map((t) => {
    while (head < q.length && t - q[head] >= windowMs) head++;
    if (q.length - head < limit) { q.push(t); return true; }
    return false;
  });
}`,
      py: `from collections import deque

def rateLimit(timestamps, limit, windowMs):
    q, out = deque(), []
    for t in timestamps:
        while q and t - q[0] >= windowMs:
            q.popleft()
        if len(q) < limit:
            q.append(t); out.append(True)
        else:
            out.append(False)
    return out`,
    },
    complexity: "O(n) amortized",
  },
  {
    id: "lru-cache",
    title: "LRU Cache (simulate operations)",
    level: "medium",
    tags: ["Design", "Hash Map", "Linked List"],
    fn: "lruSimulate",
    params: ["capacity", "ops"],
    desc: `ממש LRU cache וסמלץ רצף פעולות. כל פעולה היא \`["put", key, value]\` או \`["get", key]\`. החזר מערך עם תוצאות ה-\`get\` בלבד (\`-1\` אם לא קיים). ב-put כשהמטמון מלא — מוציאים את הפריט שלא נעשה בו שימוש הכי הרבה זמן (get ו-put שניהם "שימוש").`,
    hints: ["JS: Map שומר סדר הכנסה — delete + set מעביר לסוף.", "Python: OrderedDict עם move_to_end."],
    tests: [
      {
        args: [2, [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2], ["put", 4, 4], ["get", 1], ["get", 3], ["get", 4]]],
        expected: [1, -1, -1, 3, 4],
      },
      { args: [1, [["put", 1, 10], ["put", 1, 20], ["get", 1]]], expected: [20] },
    ],
    solution: {
      js: `function lruSimulate(capacity, ops) {
  const m = new Map(), out = [];
  for (const [op, k, v] of ops) {
    if (op === "get") {
      if (!m.has(k)) { out.push(-1); continue; }
      const val = m.get(k); m.delete(k); m.set(k, val); out.push(val);
    } else {
      m.delete(k); m.set(k, v);
      if (m.size > capacity) m.delete(m.keys().next().value);
    }
  }
  return out;
}`,
      py: `from collections import OrderedDict

def lruSimulate(capacity, ops):
    m, out = OrderedDict(), []
    for op in ops:
        if op[0] == "get":
            k = op[1]
            if k in m:
                m.move_to_end(k); out.append(m[k])
            else:
                out.append(-1)
        else:
            _, k, v = op
            m[k] = v
            m.move_to_end(k)
            if len(m) > capacity:
                m.popitem(last=False)
    return out`,
    },
    complexity: "O(1) לפעולה",
  },
  {
    id: "kth-largest",
    title: "Kth Largest Element",
    level: "medium",
    tags: ["Heap", "Quickselect"],
    fn: "findKthLargest",
    params: ["nums", "k"],
    desc: `מצא את האיבר ה-k הגדול ביותר במערך (לפי סדר ממוין, לא ייחודי).

\`[3,2,1,5,6,4], k=2\` → \`5\``,
    hints: ["מיון — O(n log n).", "Min-heap בגודל k — O(n log k).", "Quickselect — O(n) ממוצע."],
    tests: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
      { args: [[1], 1], expected: 1 },
    ],
    solution: {
      js: `function findKthLargest(nums, k) {
  return [...nums].sort((a, b) => b - a)[k - 1]; // O(n log n); mention heap/quickselect
}`,
      py: `import heapq

def findKthLargest(nums, k):
    return heapq.nlargest(k, nums)[-1]`,
    },
    complexity: "O(n log k) עם heap",
  },
  {
    id: "course-schedule",
    title: "Course Schedule (cycle detection)",
    level: "medium",
    tags: ["Graph", "Topological Sort"],
    fn: "canFinish",
    params: ["numCourses", "prerequisites"],
    desc: `יש \`numCourses\` קורסים. \`[a, b]\` אומר שכדי לקחת את a צריך קודם את b. האם אפשר לסיים את כל הקורסים? (= האם אין מעגל בגרף התלויות — כמו מנהל חבילות.)`,
    hints: ["Kahn: התחל מצמתים עם in-degree 0.", "אם עברת על כל הצמתים — אין מעגל."],
    tests: [
      { args: [2, [[1, 0]]], expected: true },
      { args: [2, [[1, 0], [0, 1]]], expected: false },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], expected: true },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false },
    ],
    solution: {
      js: `function canFinish(n, prereq) {
  const adj = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (const [a, b] of prereq) { adj[b].push(a); indeg[a]++; }
  const q = [];
  indeg.forEach((d, i) => d === 0 && q.push(i));
  let done = 0;
  while (q.length) {
    const v = q.shift(); done++;
    for (const u of adj[v]) if (--indeg[u] === 0) q.push(u);
  }
  return done === n;
}`,
      py: `from collections import deque

def canFinish(n, prereq):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in prereq:
        adj[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    done = 0
    while q:
        v = q.popleft(); done += 1
        for u in adj[v]:
            indeg[u] -= 1
            if indeg[u] == 0:
                q.append(u)
    return done == n`,
    },
    complexity: "O(V+E)",
  },
  {
    id: "word-frequency",
    title: "Log Analyzer — Top Endpoints",
    level: "easy",
    tags: ["Hash Map", "Sorting", "Backend"],
    fn: "topEndpoints",
    params: ["logs", "k"],
    desc: `כל שורת log בפורמט \`"<METHOD> <PATH> <STATUS> <MS>"\`, למשל \`"GET /users 200 35"\`. החזר את k ה-PATHs עם הכי הרבה **שגיאות 5xx**, ממוינים לפי כמות יורדת ואז לפי PATH בסדר אלפביתי. PATH בלי שגיאות לא נכלל.

תרגיל "יום-יומי" שמדמה עבודה אמיתית — נפוץ בסינונים טלפוניים.`,
    hints: ["split(' ') לכל שורה.", "status >= 500", "מיון עם מפתח כפול: (-count, path)."],
    tests: [
      {
        args: [["GET /users 200 35", "GET /orders 500 120", "POST /orders 503 80", "GET /users 502 40", "GET /health 200 1", "GET /orders 500 99"], 2],
        expected: ["/orders", "/users"],
      },
      { args: [["GET /a 500 1", "GET /b 500 1", "GET /c 404 1"], 5], expected: ["/a", "/b"] },
      { args: [["GET /a 200 1"], 1], expected: [] },
    ],
    solution: {
      js: `function topEndpoints(logs, k) {
  const count = new Map();
  for (const line of logs) {
    const [, path, status] = line.split(" ");
    if (Number(status) >= 500) count.set(path, (count.get(path) || 0) + 1);
  }
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, k)
    .map(([p]) => p);
}`,
      py: `from collections import Counter

def topEndpoints(logs, k):
    c = Counter()
    for line in logs:
        _, path, status, _ = line.split(" ")
        if int(status) >= 500:
            c[path] += 1
    return [p for p, _ in sorted(c.items(), key=lambda x: (-x[1], x[0]))[:k]]`,
    },
    complexity: "O(n + m log m)",
  },
  {
    id: "chunk-text",
    title: "Text Chunker for RAG",
    level: "medium",
    tags: ["AI/RAG", "String", "Two Pointers"],
    fn: "chunkText",
    params: ["words", "size", "overlap"],
    desc: `שלב בסיסי ב-RAG: פיצול טקסט ל-chunks עם חפיפה. קיבלת מערך מילים, \`size\` (מילים לכל chunk) ו-\`overlap\` (כמה מילים חוזרות מה-chunk הקודם, \`overlap < size\`). החזר מערך של chunks (כל chunk = מחרוזת של המילים מחוברות ברווח). ה-chunk האחרון יכול להיות קצר יותר, ואין לייצר chunk שכולו חפיפה (כלומר עוצרים כשה-chunk הנוכחי כבר הגיע לסוף).`,
    hints: ["step = size - overlap", "start = 0, size-overlap, ... ; עוצרים כש-start + size >= len"],
    tests: [
      { args: [["a", "b", "c", "d", "e"], 2, 0], expected: ["a b", "c d", "e"] },
      { args: [["a", "b", "c", "d", "e"], 3, 1], expected: ["a b c", "c d e"] },
      { args: [["a", "b", "c", "d", "e", "f"], 4, 2], expected: ["a b c d", "c d e f"] },
      { args: [["x"], 3, 1], expected: ["x"] },
      { args: [[], 3, 1], expected: [] },
    ],
    solution: {
      js: `function chunkText(words, size, overlap) {
  const out = [], step = size - overlap;
  for (let start = 0; start < words.length; start += step) {
    out.push(words.slice(start, start + size).join(" "));
    if (start + size >= words.length) break;
  }
  return out;
}`,
      py: `def chunkText(words, size, overlap):
    out, step, start = [], size - overlap, 0
    while start < len(words):
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
        start += step
    return out`,
    },
    complexity: "O(n·size)",
  },
  {
    id: "cosine-top-k",
    title: "Vector Search — Cosine Top-K",
    level: "medium",
    tags: ["AI/RAG", "Math", "Sorting"],
    fn: "topKSimilar",
    params: ["query", "docs", "k"],
    desc: `לב ה-retrieval: קיבלת וקטור \`query\` ומערך וקטורים \`docs\`. החזר את **האינדקסים** של k המסמכים עם ה-**cosine similarity** הגבוה ביותר, בסדר יורד (בתיקו — אינדקס קטן קודם). וקטור אפס מקבל דמיון 0.

cos(a,b) = a·b / (|a|·|b|)`,
    hints: ["dot product + נורמה.", "חשב ציון לכל מסמך, מיין, קח k."],
    tests: [
      { args: [[1, 0], [[1, 0], [0, 1], [1, 1]], 2], expected: [0, 2] },
      { args: [[1, 1], [[2, 2], [1, 0], [0, 0], [-1, -1]], 3], expected: [0, 1, 2] },
      { args: [[0, 1, 0], [[0, 5, 0], [0, 1, 1], [1, 0, 0]], 1], expected: [0] },
    ],
    solution: {
      js: `function topKSimilar(query, docs, k) {
  const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  const qn = norm(query);
  const scores = docs.map((d, i) => {
    const dn = norm(d);
    const dot = d.reduce((s, x, j) => s + x * query[j], 0);
    return [i, qn && dn ? dot / (qn * dn) : 0];
  });
  scores.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return scores.slice(0, k).map(([i]) => i);
}`,
      py: `import math

def topKSimilar(query, docs, k):
    def norm(v):
        return math.sqrt(sum(x * x for x in v))
    qn = norm(query)
    scores = []
    for i, d in enumerate(docs):
        dn = norm(d)
        dot = sum(a * b for a, b in zip(query, d))
        scores.append((i, dot / (qn * dn) if qn and dn else 0))
    scores.sort(key=lambda x: (-x[1], x[0]))
    return [i for i, _ in scores[:k]]`,
    },
    complexity: "O(n·d + n log n)",
  },
  {
    id: "json-diff",
    title: "Config Diff",
    level: "medium",
    tags: ["Hash Map", "Recursion", "Backend"],
    fn: "configDiff",
    params: ["a", "b"],
    desc: `השווה שני אובייקטי קונפיגורציה (מקוננים, ערכים פרימיטיביים או אובייקטים). החזר רשימה ממוינת אלפביתית של נתיבים (מופרדים בנקודה) שבהם יש הבדל: מפתח שנוסף, נמחק, או שערכו השתנה.

\`{"db":{"host":"a","port":5432},"debug":false}\` מול \`{"db":{"host":"b","port":5432},"cache":true}\` → \`["cache","db.host","debug"]\``,
    hints: ["איחוד המפתחות של שני האובייקטים.", "אם שני הערכים אובייקטים — רקורסיה עם prefix."],
    tests: [
      {
        args: [{ db: { host: "a", port: 5432 }, debug: false }, { db: { host: "b", port: 5432 }, cache: true }],
        expected: ["cache", "db.host", "debug"],
      },
      { args: [{ x: 1 }, { x: 1 }], expected: [] },
      { args: [{ a: { b: { c: 1 } } }, { a: { b: { c: 2, d: 3 } } }], expected: ["a.b.c", "a.b.d"] },
      { args: [{ a: 1 }, { a: { b: 1 } }], expected: ["a"] },
    ],
    solution: {
      js: `function configDiff(a, b, prefix = "") {
  const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const path = prefix ? prefix + "." + k : k;
    if (isObj(a[k]) && isObj(b[k])) out.push(...configDiff(a[k], b[k], path));
    else if (!(k in a) || !(k in b) || JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.push(path);
  }
  return out.sort();
}`,
      py: `def configDiff(a, b, prefix=""):
    out = []
    for k in set(a) | set(b):
        path = f"{prefix}.{k}" if prefix else k
        va, vb = a.get(k), b.get(k)
        if isinstance(va, dict) and isinstance(vb, dict):
            out += configDiff(va, vb, path)
        elif k not in a or k not in b or va != vb:
            out.append(path)
    return sorted(out)`,
    },
    complexity: "O(n log n) על מספר המפתחות",
  },
  {
    id: "min-meeting-rooms",
    title: "Meeting Rooms II",
    level: "medium",
    tags: ["Heap", "Intervals", "Sweep Line"],
    fn: "minMeetingRooms",
    params: ["intervals"],
    desc: `נתונים זמני פגישות \`[start, end)\`. מהו מספר החדרים המינימלי הנדרש? (פגישה שמתחילה בדיוק כשאחרת נגמרת יכולה להשתמש באותו חדר.)

\`[[0,30],[5,10],[15,20]]\` → \`2\``,
    hints: ["Sweep line: אירועי התחלה (+1) וסיום (-1).", "או: מיון לפי התחלה + min-heap של זמני סיום."],
    tests: [
      { args: [[[0, 30], [5, 10], [15, 20]]], expected: 2 },
      { args: [[[7, 10], [2, 4]]], expected: 1 },
      { args: [[[1, 5], [5, 10], [2, 7], [3, 8]]], expected: 3 },
      { args: [[]], expected: 0 },
    ],
    solution: {
      js: `function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
  let rooms = 0, best = 0, j = 0;
  for (let i = 0; i < starts.length; i++) {
    while (j < ends.length && ends[j] <= starts[i]) { j++; rooms--; }
    rooms++;
    best = Math.max(best, rooms);
  }
  return best;
}`,
      py: `import heapq

def minMeetingRooms(intervals):
    heap = []
    for s, e in sorted(intervals):
        if heap and heap[0] <= s:
            heapq.heapreplace(heap, e)
        else:
            heapq.heappush(heap, e)
    return len(heap)`,
    },
    complexity: "O(n log n)",
  },
  {
    id: "validate-bst",
    title: "Validate BST (array form)",
    level: "medium",
    tags: ["Tree", "Recursion"],
    fn: "isValidBST",
    params: ["tree"],
    desc: `עץ בינארי מיוצג כמערך ברמות (level-order) כמו ב-LeetCode, כש-\`null\` מסמן צומת חסר. האינדקסים: ילדי i הם 2i+1 ו-2i+2. בדוק אם זה BST תקין (כל ערך בתת-עץ שמאלי קטן ממש מהצומת, בימני גדול ממש).

\`[2,1,3]\` → \`true\`, \`[5,1,4,null,null,3,6]\` → \`false\``,
    hints: ["לא מספיק לבדוק רק את הילדים הישירים!", "העבר טווח (min, max) מותר ברקורסיה."],
    tests: [
      { args: [[2, 1, 3]], expected: true },
      { args: [[5, 1, 4, null, null, 3, 6]], expected: false },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
      { args: [[]], expected: true },
      { args: [[10, 5, 15, 2, 7, 12, 20]], expected: true },
    ],
    solution: {
      js: `function isValidBST(tree) {
  const ok = (i, lo, hi) => {
    if (i >= tree.length || tree[i] === null) return true;
    const v = tree[i];
    if (v <= lo || v >= hi) return false;
    return ok(2 * i + 1, lo, v) && ok(2 * i + 2, v, hi);
  };
  return ok(0, -Infinity, Infinity);
}`,
      py: `def isValidBST(tree):
    def ok(i, lo, hi):
        if i >= len(tree) or tree[i] is None:
            return True
        v = tree[i]
        if not (lo < v < hi):
            return False
        return ok(2 * i + 1, lo, v) and ok(2 * i + 2, v, hi)
    return ok(0, float("-inf"), float("inf"))`,
    },
    complexity: "O(n)",
  },
];

export const starter = (p, lang) =>
  lang === "py"
    ? `def ${p.fn}(${p.params.join(", ")}):\n    # write your solution here\n    pass\n`
    : `function ${p.fn}(${p.params.join(", ")}) {\n  // write your solution here\n}\n`;
