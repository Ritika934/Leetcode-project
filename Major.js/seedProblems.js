/**
 * seedProblems.js
 * Run: node seedProblems.js <adminToken>
 * Seeds 15 classic algorithm problems into FangCode via the backend API.
 * 
 * Usage:
 *   1. Start the backend: node index.js
 *   2. Log in as admin and grab your JWT from browser DevTools → Application → Cookies → "token"
 *   3. node seedProblems.js <your_jwt_token>
 */

const axios = require("axios");

const BASE_URL = "http://localhost:3000";
const TOKEN = process.argv[2];

if (!TOKEN) {
    console.error("❌ Usage: node seedProblems.js <adminJWTtoken>");
    process.exit(1);
}

const headers = { Cookie: `token=${TOKEN}` };

const problems = [
    {
        title: "Two Sum",
        description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

**Example 1:**
Input: nums = [2,7,11,15], target = 9
Output: [0,1]

**Example 2:**
Input: nums = [3,2,4], target = 6
Output: [1,2]

**Constraints:**
- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9`,
        difficulty: "easy",
        tags: ["array", "hash table"],
        visibletestCases: [
            { input: "nums = [2,7,11,15], target = 9", Output: "[0,1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
            { input: "nums = [3,2,4], target = 6", Output: "[1,2]", explanation: "nums[1] + nums[2] = 2 + 4 = 6" },
        ],
        hiddentestCases: [
            { input: "nums = [3,3], target = 6", Output: "[0,1]", explanation: "Same value different indices" },
            { input: "nums = [1,5,8,2], target = 7", Output: "[0,2]", explanation: "1 + 8 = 9? No. 5+2=7 → [1,3]" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function twoSum(nums, target) {\n    // your code here\n};" },
            { language: "python", initialcode: "def two_sum(nums, target):\n    # your code here\n    pass" },
            { language: "java", initialcode: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // your code here\n    }\n}" },
            { language: "c++", initialcode: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // your code here\n    }\n};" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) return [map.get(complement), i];\n        map.set(nums[i], i);\n    }\n};" },
        ],
    },
    {
        title: "Valid Parentheses",
        description: `Given a string \`s\` containing just the characters \`(\`, \`)\`, \`{\`, \`}\`, \`[\` and \`]\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.

**Example 1:** Input: s = "()" Output: true
**Example 2:** Input: s = "()[]{}" Output: true
**Example 3:** Input: s = "(]" Output: false`,
        difficulty: "easy",
        tags: ["stack", "string"],
        visibletestCases: [
            { input: "s = \"()\"", Output: "true", explanation: "Single matching pair" },
            { input: "s = \"()[]{}\"", Output: "true", explanation: "Three matching pairs" },
            { input: "s = \"(]\"", Output: "false", explanation: "Mismatched brackets" },
        ],
        hiddentestCases: [
            { input: "s = \"([])\"", Output: "true", explanation: "Nested brackets" },
            { input: "s = \"{[]}\"", Output: "true", explanation: "Nested different brackets" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function isValid(s) {\n    // your code here\n};" },
            { language: "python", initialcode: "def is_valid(s):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function isValid(s) {\n    const stack = [];\n    const map = { ')': '(', '}': '{', ']': '[' };\n    for (const c of s) {\n        if ('({['.includes(c)) stack.push(c);\n        else if (stack.pop() !== map[c]) return false;\n    }\n    return stack.length === 0;\n};" },
        ],
    },
    {
        title: "Reverse Linked List",
        description: `Given the head of a singly linked list, reverse the list, and return the reversed list.

**Example 1:** Input: head = [1,2,3,4,5] Output: [5,4,3,2,1]
**Example 2:** Input: head = [1,2] Output: [2,1]
**Example 3:** Input: head = [] Output: []

**Constraints:**
- The number of nodes in the list is in the range [0, 5000].`,
        difficulty: "easy",
        tags: ["linked list", "recursion"],
        visibletestCases: [
            { input: "head = [1,2,3,4,5]", Output: "[5,4,3,2,1]", explanation: "Full 5-node reversal" },
            { input: "head = [1,2]", Output: "[2,1]", explanation: "Two-node reversal" },
        ],
        hiddentestCases: [
            { input: "head = []", Output: "[]", explanation: "Empty list" },
            { input: "head = [1]", Output: "[1]", explanation: "Single node" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function reverseList(head) {\n    // your code here\n};" },
            { language: "python", initialcode: "def reverse_list(head):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function reverseList(head) {\n    let prev = null, curr = head;\n    while (curr) {\n        const next = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = next;\n    }\n    return prev;\n};" },
        ],
    },
    {
        title: "Maximum Subarray",
        description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.

**Example 1:** Input: nums = [-2,1,-3,4,-1,2,1,-5,4] Output: 6 (subarray [4,-1,2,1])
**Example 2:** Input: nums = [1] Output: 1
**Example 3:** Input: nums = [5,4,-1,7,8] Output: 23

**Constraints:** 1 <= nums.length <= 10^5`,
        difficulty: "medium",
        tags: ["array", "dynamic programming", "divide and conquer"],
        visibletestCases: [
            { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", Output: "6", explanation: "[4,-1,2,1] has the largest sum = 6" },
            { input: "nums = [1]", Output: "1", explanation: "Single element" },
        ],
        hiddentestCases: [
            { input: "nums = [5,4,-1,7,8]", Output: "23", explanation: "Full array sum" },
            { input: "nums = [-1,-2,-3]", Output: "-1", explanation: "All negatives" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function maxSubArray(nums) {\n    // your code here\n};" },
            { language: "python", initialcode: "def max_sub_array(nums):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function maxSubArray(nums) {\n    let maxSum = nums[0], curr = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        curr = Math.max(nums[i], curr + nums[i]);\n        maxSum = Math.max(maxSum, curr);\n    }\n    return maxSum;\n};" },
        ],
    },
    {
        title: "Climbing Stairs",
        description: `You are climbing a staircase. It takes \`n\` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?

**Example 1:** Input: n = 2 Output: 2 (1+1 or 2)
**Example 2:** Input: n = 3 Output: 3 (1+1+1, 1+2, 2+1)

**Constraints:** 1 <= n <= 45`,
        difficulty: "easy",
        tags: ["dynamic programming", "memoization", "math"],
        visibletestCases: [
            { input: "n = 2", Output: "2", explanation: "Two ways: 1+1 or 2" },
            { input: "n = 3", Output: "3", explanation: "Three ways: 1+1+1, 1+2, 2+1" },
        ],
        hiddentestCases: [
            { input: "n = 5", Output: "8", explanation: "Fibonacci sequence" },
            { input: "n = 10", Output: "89", explanation: "10th Fibonacci step" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function climbStairs(n) {\n    // your code here\n};" },
            { language: "python", initialcode: "def climb_stairs(n):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function climbStairs(n) {\n    let a = 1, b = 1;\n    for (let i = 2; i <= n; i++) [a, b] = [b, a + b];\n    return b;\n};" },
        ],
    },
    {
        title: "Binary Search",
        description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search target in nums. If target exists, return its index. Otherwise return -1.

You must write an algorithm with O(log n) runtime complexity.

**Example 1:** Input: nums = [-1,0,3,5,9,12], target = 9 Output: 4
**Example 2:** Input: nums = [-1,0,3,5,9,12], target = 2 Output: -1`,
        difficulty: "easy",
        tags: ["array", "binary search"],
        visibletestCases: [
            { input: "nums = [-1,0,3,5,9,12], target = 9", Output: "4", explanation: "9 exists at index 4" },
            { input: "nums = [-1,0,3,5,9,12], target = 2", Output: "-1", explanation: "2 does not exist" },
        ],
        hiddentestCases: [
            { input: "nums = [5], target = 5", Output: "0", explanation: "Single element found" },
            { input: "nums = [1,3,5,7,9], target = 7", Output: "3", explanation: "Found at index 3" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function search(nums, target) {\n    // your code here\n};" },
            { language: "python", initialcode: "def search(nums, target):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function search(nums, target) {\n    let lo = 0, hi = nums.length - 1;\n    while (lo <= hi) {\n        const mid = (lo + hi) >> 1;\n        if (nums[mid] === target) return mid;\n        else if (nums[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    return -1;\n};" },
        ],
    },
    {
        title: "Merge Two Sorted Lists",
        description: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`. Merge the two lists into one sorted list. Return the head of the merged linked list.

**Example 1:** Input: list1 = [1,2,4], list2 = [1,3,4] Output: [1,1,2,3,4,4]
**Example 2:** Input: list1 = [], list2 = [] Output: []`,
        difficulty: "easy",
        tags: ["linked list", "recursion"],
        visibletestCases: [
            { input: "list1 = [1,2,4], list2 = [1,3,4]", Output: "[1,1,2,3,4,4]", explanation: "Merged in order" },
            { input: "list1 = [], list2 = []", Output: "[]", explanation: "Both empty" },
        ],
        hiddentestCases: [
            { input: "list1 = [], list2 = [0]", Output: "[0]", explanation: "One empty" },
            { input: "list1 = [1,3,5], list2 = [2,4,6]", Output: "[1,2,3,4,5,6]", explanation: "Alternating merge" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function mergeTwoLists(list1, list2) {\n    // your code here\n};" },
            { language: "python", initialcode: "def merge_two_lists(list1, list2):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function mergeTwoLists(l1, l2) {\n    if (!l1) return l2;\n    if (!l2) return l1;\n    if (l1.val <= l2.val) { l1.next = mergeTwoLists(l1.next, l2); return l1; }\n    else { l2.next = mergeTwoLists(l1, l2.next); return l2; }\n};" },
        ],
    },
    {
        title: "Best Time to Buy and Sell Stock",
        description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the i-th day. You want to maximize your profit by choosing a single day to buy and a different day in the future to sell. Return the maximum profit. If no profit is possible, return 0.

**Example 1:** Input: prices = [7,1,5,3,6,4] Output: 5 (buy at 1, sell at 6)
**Example 2:** Input: prices = [7,6,4,3,1] Output: 0`,
        difficulty: "easy",
        tags: ["array", "dynamic programming"],
        visibletestCases: [
            { input: "prices = [7,1,5,3,6,4]", Output: "5", explanation: "Buy at day 2 (price 1), sell at day 5 (price 6)" },
            { input: "prices = [7,6,4,3,1]", Output: "0", explanation: "No profit possible" },
        ],
        hiddentestCases: [
            { input: "prices = [2,4,1]", Output: "2", explanation: "Buy at 2, sell at 4" },
            { input: "prices = [1,2,3,4,5]", Output: "4", explanation: "Buy at 1, sell at 5" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function maxProfit(prices) {\n    // your code here\n};" },
            { language: "python", initialcode: "def max_profit(prices):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function maxProfit(prices) {\n    let minPrice = Infinity, maxProfit = 0;\n    for (const p of prices) {\n        minPrice = Math.min(minPrice, p);\n        maxProfit = Math.max(maxProfit, p - minPrice);\n    }\n    return maxProfit;\n};" },
        ],
    },
    {
        title: "Longest Common Prefix",
        description: `Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string "".

**Example 1:** Input: strs = ["flower","flow","flight"] Output: "fl"
**Example 2:** Input: strs = ["dog","racecar","car"] Output: ""`,
        difficulty: "easy",
        tags: ["string", "trie"],
        visibletestCases: [
            { input: 'strs = ["flower","flow","flight"]', Output: '"fl"', explanation: '"fl" is the common prefix' },
            { input: 'strs = ["dog","racecar","car"]', Output: '""', explanation: 'No common prefix' },
        ],
        hiddentestCases: [
            { input: 'strs = ["a"]', Output: '"a"', explanation: 'Single string' },
            { input: 'strs = ["ab","a"]', Output: '"a"', explanation: 'Short common prefix' },
        ],
        startcode: [
            { language: "javascript", initialcode: "function longestCommonPrefix(strs) {\n    // your code here\n};" },
            { language: "python", initialcode: "def longest_common_prefix(strs):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function longestCommonPrefix(strs) {\n    if (!strs.length) return '';\n    let prefix = strs[0];\n    for (let i = 1; i < strs.length; i++) {\n        while (strs[i].indexOf(prefix) !== 0) prefix = prefix.slice(0, -1);\n    }\n    return prefix;\n};" },
        ],
    },
    {
        title: "Number of Islands",
        description: `Given an m x n 2D binary grid \`grid\` which represents a map of '1's (land) and '0's (water), return the number of islands.

An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.

**Example 1:**
Input: grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]
Output: 1

**Example 2:**
Input: grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]
Output: 3`,
        difficulty: "medium",
        tags: ["array", "depth-first search", "breadth-first search", "union-find", "matrix"],
        visibletestCases: [
            { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', Output: "1", explanation: "One large island" },
            { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', Output: "3", explanation: "Three separate islands" },
        ],
        hiddentestCases: [
            { input: 'grid = [["1"]]', Output: "1", explanation: "Single land cell" },
            { input: 'grid = [["0"]]', Output: "0", explanation: "No land" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function numIslands(grid) {\n    // your code here\n};" },
            { language: "python", initialcode: "def num_islands(grid):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function numIslands(grid) {\n    let count = 0;\n    function dfs(r, c) {\n        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] === '0') return;\n        grid[r][c] = '0';\n        dfs(r+1,c); dfs(r-1,c); dfs(r,c+1); dfs(r,c-1);\n    }\n    for (let r = 0; r < grid.length; r++)\n        for (let c = 0; c < grid[0].length; c++)\n            if (grid[r][c] === '1') { count++; dfs(r, c); }\n    return count;\n};" },
        ],
    },
    {
        title: "Coin Change",
        description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money. Return the fewest number of coins needed to make up that amount. If that amount cannot be made, return -1.

**Example 1:** Input: coins = [1,5,11,15,20,25], amount = 11 Output: 1
**Example 2:** Input: coins = [2], amount = 3 Output: -1
**Example 3:** Input: coins = [1], amount = 0 Output: 0`,
        difficulty: "medium",
        tags: ["array", "dynamic programming", "breadth-first search"],
        visibletestCases: [
            { input: "coins = [1,5,10,25], amount = 11", Output: "2", explanation: "Use 10 + 1 = 2 coins" },
            { input: "coins = [2], amount = 3", Output: "-1", explanation: "Cannot make 3 with only 2s" },
        ],
        hiddentestCases: [
            { input: "coins = [1], amount = 0", Output: "0", explanation: "Zero amount needs zero coins" },
            { input: "coins = [1,2,5], amount = 11", Output: "3", explanation: "5+5+1 = 3 coins" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function coinChange(coins, amount) {\n    // your code here\n};" },
            { language: "python", initialcode: "def coin_change(coins, amount):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function coinChange(coins, amount) {\n    const dp = new Array(amount + 1).fill(Infinity);\n    dp[0] = 0;\n    for (let i = 1; i <= amount; i++)\n        for (const coin of coins)\n            if (coin <= i) dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n    return dp[amount] === Infinity ? -1 : dp[amount];\n};" },
        ],
    },
    {
        title: "Longest Substring Without Repeating Characters",
        description: `Given a string \`s\`, find the length of the longest substring without repeating characters.

**Example 1:** Input: s = "abcabcbb" Output: 3 (the answer is "abc")
**Example 2:** Input: s = "bbbbb" Output: 1 (the answer is "b")
**Example 3:** Input: s = "pwwkew" Output: 3 (the answer is "wke")`,
        difficulty: "medium",
        tags: ["hash table", "string", "sliding window"],
        visibletestCases: [
            { input: 's = "abcabcbb"', Output: "3", explanation: '"abc" is the longest substring' },
            { input: 's = "bbbbb"', Output: "1", explanation: '"b" is the only non-repeating substring' },
        ],
        hiddentestCases: [
            { input: 's = "pwwkew"', Output: "3", explanation: '"wke" is the longest' },
            { input: 's = ""', Output: "0", explanation: "Empty string" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function lengthOfLongestSubstring(s) {\n    // your code here\n};" },
            { language: "python", initialcode: "def length_of_longest_substring(s):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function lengthOfLongestSubstring(s) {\n    const map = new Map();\n    let left = 0, max = 0;\n    for (let right = 0; right < s.length; right++) {\n        if (map.has(s[right])) left = Math.max(left, map.get(s[right]) + 1);\n        map.set(s[right], right);\n        max = Math.max(max, right - left + 1);\n    }\n    return max;\n};" },
        ],
    },
    {
        title: "Word Search",
        description: `Given an m x n grid of characters \`board\` and a string \`word\`, return true if the word exists in the grid.

The word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.

**Example 1:** Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED" Output: true
**Example 2:** Input: board = same, word = "SEE" Output: true
**Example 3:** Input: board = same, word = "ABCB" Output: false`,
        difficulty: "medium",
        tags: ["array", "backtracking", "matrix", "depth-first search"],
        visibletestCases: [
            { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', Output: "true", explanation: "Path A→B→C→C→E→D exists" },
            { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"', Output: "false", explanation: "Cannot revisit B" },
        ],
        hiddentestCases: [
            { input: 'board = [["a"]], word = "a"', Output: "true", explanation: "Single matching cell" },
            { input: 'board = [["a","b"],["c","d"]], word = "abdc"', Output: "true", explanation: "Valid winding path" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function exist(board, word) {\n    // your code here\n};" },
            { language: "python", initialcode: "def exist(board, word):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function exist(board, word) {\n    const rows = board.length, cols = board[0].length;\n    function dfs(r, c, i) {\n        if (i === word.length) return true;\n        if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;\n        const tmp = board[r][c]; board[r][c] = '#';\n        const found = dfs(r+1,c,i+1)||dfs(r-1,c,i+1)||dfs(r,c+1,i+1)||dfs(r,c-1,i+1);\n        board[r][c] = tmp;\n        return found;\n    }\n    for (let r = 0; r < rows; r++)\n        for (let c = 0; c < cols; c++)\n            if (dfs(r, c, 0)) return true;\n    return false;\n};" },
        ],
    },
    {
        title: "Trapping Rain Water",
        description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.

**Example 1:** Input: height = [0,1,0,2,1,0,1,3,2,1,2,1] Output: 6
**Example 2:** Input: height = [4,2,0,3,2,5] Output: 9

**Constraints:** n == height.length, 1 <= n <= 2 * 10^4`,
        difficulty: "hard",
        tags: ["array", "two pointers", "dynamic programming", "stack", "monotonic stack"],
        visibletestCases: [
            { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", Output: "6", explanation: "6 units of rain water are trapped" },
            { input: "height = [4,2,0,3,2,5]", Output: "9", explanation: "9 units trapped" },
        ],
        hiddentestCases: [
            { input: "height = [3,0,0,2,0,4]", Output: "10", explanation: "Water trapped in valleys" },
            { input: "height = [1,2]", Output: "0", explanation: "Monotone increasing, no trap" },
        ],
        startcode: [
            { language: "javascript", initialcode: "function trap(height) {\n    // your code here\n};" },
            { language: "python", initialcode: "def trap(height):\n    # your code here\n    pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "function trap(height) {\n    let left = 0, right = height.length - 1;\n    let leftMax = 0, rightMax = 0, water = 0;\n    while (left < right) {\n        if (height[left] < height[right]) {\n            height[left] >= leftMax ? (leftMax = height[left]) : (water += leftMax - height[left]);\n            left++;\n        } else {\n            height[right] >= rightMax ? (rightMax = height[right]) : (water += rightMax - height[right]);\n            right--;\n        }\n    }\n    return water;\n};" },
        ],
    },
    {
        title: "LRU Cache",
        description: `Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.

Implement the \`LRUCache\` class:
- \`LRUCache(int capacity)\` Initialize the LRU cache with positive size capacity.
- \`int get(int key)\` Return the value if the key exists, otherwise return -1.
- \`void put(int key, int value)\` Update the value if key exists. Otherwise, add the key-value pair. If the number of keys exceeds the capacity, evict the least recently used key.

Both operations must run in O(1) average time complexity.

**Example:**
Input: ["LRUCache","put","put","get","put","get","put","get","get","get"] [[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]
Output: [null,null,null,1,null,-1,null,-1,3,4]`,
        difficulty: "hard",
        tags: ["hash table", "linked list", "design"],
        visibletestCases: [
            { input: 'capacity = 2, ops = ["put","put","get","put","get","put","get","get","get"], args = [[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', Output: "[null,null,1,null,-1,null,-1,3,4]", explanation: "LRU eviction order: 1 → 2 → 3" },
        ],
        hiddentestCases: [
            { input: 'capacity = 1, ops = ["put","put","get"], args = [[1,1],[2,2],[1]]', Output: "[null,null,-1]", explanation: "Cap 1 means only last inserted stays" },
        ],
        startcode: [
            { language: "javascript", initialcode: "class LRUCache {\n    constructor(capacity) {\n        // your code here\n    }\n    get(key) {\n        // your code here\n    }\n    put(key, value) {\n        // your code here\n    }\n};" },
            { language: "python", initialcode: "class LRUCache:\n    def __init__(self, capacity):\n        # your code here\n        pass\n    def get(self, key):\n        # your code here\n        pass\n    def put(self, key, value):\n        # your code here\n        pass" },
        ],
        referencesolution: [
            { language: "javascript", completeCode: "class LRUCache {\n    constructor(capacity) {\n        this.cap = capacity;\n        this.map = new Map();\n    }\n    get(key) {\n        if (!this.map.has(key)) return -1;\n        const val = this.map.get(key);\n        this.map.delete(key);\n        this.map.set(key, val);\n        return val;\n    }\n    put(key, value) {\n        this.map.delete(key);\n        this.map.set(key, value);\n        if (this.map.size > this.cap) this.map.delete(this.map.keys().next().value);\n    }\n};" },
        ],
    },
];

async function seed() {
    console.log(`\n🚀 Seeding ${problems.length} problems to ${BASE_URL}...\n`);
    let success = 0, failed = 0;

    for (const problem of problems) {
        try {
            const { data } = await axios.post(`${BASE_URL}/problem/create`, problem, { headers });
            console.log(`✅ Created: "${problem.title}" (id: ${data._id || data.id || 'ok'})`);
            success++;
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data || err.message;
            console.error(`❌ Failed:  "${problem.title}" — ${JSON.stringify(msg)}`);
            failed++;
        }
        // small delay to not overwhelm the server
        await new Promise(r => setTimeout(r, 300));
    }

    console.log(`\n── Summary ──`);
    console.log(`✅ Success: ${success}`);
    console.log(`❌ Failed:  ${failed}`);
    console.log(`Total:      ${problems.length}\n`);
}

seed();
