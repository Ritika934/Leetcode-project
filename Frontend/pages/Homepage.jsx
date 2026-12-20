import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
    LogOut, User, Search, CheckCircle2,
    Code, Flame, Trophy, Swords, ChevronDown,
    Plus, Edit, Trash2, Video
} from 'lucide-react';
import { LogoutUser } from "../authslice";
import axiosclient from "../axiosclient";
import ThemeToggle from "../src/Themetoggle";
import AuthModal from "../components.js/AuthModal";

/* ─────────────────── TOPIC LIST ─────────────────── */
const ALL_TOPICS = [
    "Array", "String", "Hash Table", "Math", "Dynamic Programming",
    "Sorting", "Greedy", "Binary Search", "Depth-First Search", "Database",
    "Bit Manipulation", "Matrix", "Prefix Sum", "Tree", "Two Pointers",
    "Breadth-First Search", "Heap (Priority Queue)", "Simulation", "Counting",
    "Graph", "Stack", "Binary Tree", "Sliding Window", "Enumeration",
    "Design", "Backtracking", "Number Theory", "Union-Find", "Segment Tree",
    "Linked List", "Ordered Set", "Monotonic Stack", "Divide and Conquer",
    "Combinatorics", "Trie", "Queue", "Bitmask", "Binary Indexed Tree",
    "Recursion", "Hash Function", "Geometry", "Memoization", "Shortest Path",
    "Binary Search Tree", "Topological Sort", "String Matching", "Rolling Hash",
    "Game Theory", "Monotonic Queue", "Interactive", "Data Stream", "Brainteaser",
    "Merge Sort", "Minimax", "Doubly-Linked List", "Randomized", "Counting Sort",
    "Iterator", "Concurrency", "Suffix Array", "Quickselect", "Sweep Line",
];

/* ── Smart Topic Matcher ── */
const matchesTopic = (problemTags, selectedTopic) => {
    if (!selectedTopic) return true;
    if (!problemTags) return false;
    const tags = Array.isArray(problemTags) ? problemTags : [problemTags];
    const s = selectedTopic.toLowerCase().trim();
    return tags.some(t => {
        if (!t) return false;
        const tag = t.toLowerCase().trim();
        if (tag === s) return true;
        if (s === "dynamic programming" && (tag === "dp" || tag === "dynamic programming")) return true;
        if (s === "binary search" && (tag === "binary search" || tag === "bs")) return true;
        if (s === "depth-first search" && (tag === "dfs" || tag === "depth-first search")) return true;
        if (s === "breadth-first search" && (tag === "bfs" || tag === "breadth-first search")) return true;
        if (s === "graph" && (tag === "graph" || tag === "graphs")) return true;
        if (s === "tree" && (tag === "tree" || tag === "binary tree" || tag === "trees")) return true;
        return tag.includes(s) || s.includes(tag);
    });
};

/* ─────────────────── DISCUSS ITEMS (18 Comprehensive Discussions) ─────────────────── */
const DISCUSS_ITEMS = [
    {
        id: 1, title: "Best approach for Two Sum — O(n) explained", replies: 24, votes: 112, tag: "Array",
        author: "algo_master", timeAgo: "2 days ago",
        detail: `## Two Sum — O(n) Solution\n\nThe naive brute-force approach checks every pair in O(n²). The optimal solution uses a **hash map**.\n\n### Algorithm\n1. Iterate over each element \`nums[i]\`\n2. Check if \`target - nums[i]\` exists in the map\n3. If yes → return indices\n4. If no → store \`nums[i] → i\` in the map\n\n### Code (Python)\n\`\`\`python\ndef twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        diff = target - n\n        if diff in seen:\n            return [seen[diff], i]\n        seen[n] = i\n\`\`\`\n\n### Complexity\n- **Time:** O(n) — single pass\n- **Space:** O(n) — hash map stores up to n elements\n\n### Key Insight\nBy storing previously seen numbers in a hash map, each lookup is O(1), turning the O(n²) brute force into a single O(n) pass.`
    },
    {
        id: 2, title: "Dynamic Programming patterns you MUST know", replies: 41, votes: 289, tag: "DP",
        author: "dp_guru", timeAgo: "5 days ago",
        detail: `## Essential DP Patterns\n\n### 1. 0/1 Knapsack\nDecide to include or exclude each item. Classic: Subset Sum, Partition Equal Subset Sum.\n\n### 2. Unbounded Knapsack\nItems can be reused. Classic: Coin Change, Rod Cutting.\n\n### 3. Longest Common Subsequence\n2D DP table comparing two sequences. Used in: Edit Distance, Longest Palindromic Subsequence.\n\n### 4. Matrix Chain Multiplication\nOptimal interval DP. Classic: Burst Balloons, Strange Printer.\n\n### 5. DP on Trees\nCompute states from leaves up. Classic: House Robber III, Binary Tree Cameras.\n\n### Template\n\`\`\`python\n# Bottom-up 1D DP\ndp = [0] * (n + 1)\ndp[0] = base_case\nfor i in range(1, n + 1):\n    dp[i] = transition(dp[i-1], ...)\n\`\`\`\n\n### Pro Tip\nAlways define your state clearly: **dp[i] = ?** before writing any code.`
    },
    {
        id: 3, title: "Graph traversal — BFS vs DFS cheat sheet", replies: 18, votes: 97, tag: "Graph",
        author: "graphista", timeAgo: "1 week ago",
        detail: `## BFS vs DFS — When to Use Which?\n\n### BFS Template\n\`\`\`python\nfrom collections import deque\ndef bfs(graph, start):\n    q = deque([start])\n    visited = {start}\n    while q:\n        node = q.popleft()\n        for nei in graph[node]:\n            if nei not in visited:\n                visited.add(nei)\n                q.append(nei)\n\`\`\`\n\n### DFS Template\n\`\`\`python\ndef dfs(graph, node, visited=set()):\n    visited.add(node)\n    for nei in graph[node]:\n        if nei not in visited:\n            dfs(graph, nei, visited)\n\`\`\`\n\n### Key Takeaway\nUse **BFS** for shortest path in unweighted graphs. Use **DFS** for topological sort, cycle detection, and exploring all paths.`
    },
    {
        id: 4, title: "How to approach Hard problems in contests", replies: 55, votes: 341, tag: "Strategy",
        author: "competitive_coder", timeAgo: "3 days ago",
        detail: `## Tackling Hard Problems — A Systematic Approach\n\n### Step 1: Read Carefully (5 min)\n- Identify constraints (n ≤ 10⁵ → O(n log n) or better)\n- Note edge cases in examples\n\n### Step 2: Categorize (3 min)\n- Is it a graph? DP? Greedy? Sliding window?\n\n### Step 3: Brute Force First\n- Write O(n²) or O(2ⁿ) solution mentally\n\n### Step 4: Optimize\n- What redundant work is brute force doing?\n\n### Golden Formula\n**Understand → Brute Force → Optimize → Code → Test**`
    },
    {
        id: 5, title: "LRU Cache — cleanest O(1) implementation", replies: 30, votes: 176, tag: "Design",
        author: "sys_designer", timeAgo: "4 days ago",
        detail: `## LRU Cache in O(1)\n\n### Code\n\`\`\`python\nfrom collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.cap = capacity\n        self.cache = OrderedDict()\n\n    def get(self, key):\n        if key not in self.cache:\n            return -1\n        self.cache.move_to_end(key)\n        return self.cache[key]\n\n    def put(self, key, value):\n        if key in self.cache:\n            self.cache.move_to_end(key)\n        self.cache[key] = value\n        if len(self.cache) > self.cap:\n            self.cache.popitem(last=False)\n\`\`\``
    },
    {
        id: 6, title: "Sliding Window — master template for all variants", replies: 36, votes: 203, tag: "Sliding Window",
        author: "window_wizard", timeAgo: "6 days ago",
        detail: `## Sliding Window Master Template\n\n### Variable Size Window\n\`\`\`python\ndef variable_window(arr, target):\n    left = 0\n    curr = 0\n    result = float('inf')\n    for right in range(len(arr)):\n        curr += arr[right]\n        while curr >= target:\n            result = min(result, right - left + 1)\n            curr -= arr[left]\n            left += 1\n    return result if result != float('inf') else 0\n\`\`\``
    },
    {
        id: 7, title: "Binary Search on answer — when and how", replies: 22, votes: 158, tag: "Binary Search",
        author: "search_sensei", timeAgo: "1 week ago",
        detail: `## Binary Search on the Answer Space\n\n### Template\n\`\`\`python\ndef binary_search_answer(lo, hi, check):\n    result = hi\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if check(mid):\n            result = mid\n            hi = mid - 1\n        else:\n            lo = mid + 1\n    return result\n\`\`\`\n\n### Classic Examples\n- Koko Eating Bananas\n- Capacity to Ship Packages\n- Split Array Largest Sum`
    },
    {
        id: 8, title: "Monotonic Stack — O(n) for Next Greater Element", replies: 19, votes: 143, tag: "Stack",
        author: "stack_master", timeAgo: "9 days ago",
        detail: `## Monotonic Stack\n\n### Next Greater Element Template\n\`\`\`python\ndef next_greater(nums):\n    n = len(nums)\n    result = [-1] * n\n    stack = []\n    \n    for i in range(n):\n        while stack and nums[stack[-1]] < nums[i]:\n            idx = stack.pop()\n            result[idx] = nums[i]\n        stack.append(i)\n    \n    return result\n\`\`\`\n\n### Applications\n- Daily Temperatures\n- Largest Rectangle in Histogram\n- Trapping Rain Water`
    },
    {
        id: 9, title: "Union-Find (DSU) — path compression explained", replies: 27, votes: 184, tag: "Union-Find",
        author: "union_find_pro", timeAgo: "2 weeks ago",
        detail: `## Union-Find with Path Compression\n\n\`\`\`python\nclass UnionFind:\n    def __init__(self, n):\n        self.parent = list(range(n))\n        self.rank = [0] * n\n    \n    def find(self, x):\n        if self.parent[x] != x:\n            self.parent[x] = self.find(self.parent[x])\n        return self.parent[x]\n    \n    def union(self, x, y):\n        px, py = self.find(x), self.find(y)\n        if px == py: return False\n        if self.rank[px] < self.rank[py]: px, py = py, px\n        self.parent[py] = px\n        if self.rank[px] == self.rank[py]: self.rank[px] += 1\n        return True\n\`\`\``
    },
    {
        id: 10, title: "Trie data structure — build, insert, search", replies: 15, votes: 99, tag: "Trie",
        author: "trie_builder", timeAgo: "10 days ago",
        detail: `## Trie Implementation\n\n\`\`\`python\nclass TrieNode:\n    def __init__(self):\n        self.children = {}\n        self.is_end = False\n\nclass Trie:\n    def __init__(self):\n        self.root = TrieNode()\n    \n    def insert(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.children:\n                node.children[ch] = TrieNode()\n            node = node.children[ch]\n        node.is_end = True\n    \n    def search(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.children: return False\n            node = node.children[ch]\n        return node.is_end\n\`\`\``
    },
    {
        id: 11, title: "Backtracking template — permutations, subsets", replies: 33, votes: 221, tag: "Backtracking",
        author: "backtrack_boss", timeAgo: "5 days ago",
        detail: `## Backtracking — Universal Template\n\n\`\`\`python\ndef backtrack(state, choices):\n    if is_solution(state):\n        result.append(state[:])\n        return\n    for choice in choices:\n        if is_valid(state, choice):\n            state.append(choice)\n            backtrack(state, next_choices)\n            state.pop()\n\`\`\`\n\n### Subsets\n\`\`\`python\ndef subsets(nums):\n    result = []\n    def bt(start, path):\n        result.append(path[:])\n        for i in range(start, len(nums)):\n            path.append(nums[i])\n            bt(i + 1, path)\n            path.pop()\n    bt(0, [])\n    return result\n\`\`\``
    },
    {
        id: 12, title: "Heap / Priority Queue — top-K problems mastery", replies: 28, votes: 196, tag: "Heap",
        author: "heap_hero", timeAgo: "1 week ago",
        detail: `## Heap for Top-K Problems\n\n### Top-K Largest Elements\n\`\`\`python\nimport heapq\n\ndef top_k_largest(nums, k):\n    heap = nums[:k]\n    heapq.heapify(heap)\n    for n in nums[k:]:\n        if n > heap[0]:\n            heapq.heapreplace(heap, n)\n    return heap\n\`\`\`\n\n### Running Median — Two Heaps\nUse a max-heap for lower half and min-heap for upper half.`
    },
    {
        id: 13, title: "Two Pointers — left+right, slow+fast patterns", replies: 21, votes: 167, tag: "Two Pointers",
        author: "pointer_pro", timeAgo: "8 days ago",
        detail: `## Two Pointers\n\n### Floyd's Cycle Detection\n\`\`\`python\ndef has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow == fast: return True\n    return False\n\`\`\`\n\n### Remove Duplicates\n\`\`\`python\ndef remove_dupes(nums):\n    slow = 0\n    for fast in range(1, len(nums)):\n        if nums[fast] != nums[slow]:\n            slow += 1\n            nums[slow] = nums[fast]\n    return slow + 1\n\`\`\``
    },
    {
        id: 14, title: "Dijkstra's algorithm — step by step with code", replies: 17, votes: 134, tag: "Graph",
        author: "shortest_path", timeAgo: "12 days ago",
        detail: `## Dijkstra's Shortest Path\n\n\`\`\`python\nimport heapq\n\ndef dijkstra(graph, src, n):\n    dist = [float('inf')] * n\n    dist[src] = 0\n    heap = [(0, src)]\n    \n    while heap:\n        cost, u = heapq.heappop(heap)\n        if cost > dist[u]: continue\n        \n        for v, weight in graph[u]:\n            new_dist = dist[u] + weight\n            if new_dist < dist[v]:\n                dist[v] = new_dist\n                heapq.heappush(heap, (new_dist, v))\n    \n    return dist\n\`\`\`\n\n### Complexity: O((V + E) log V)\n### Does NOT work with negative weights!`
    },
    {
        id: 15, title: "Interval problems — merge, insert, overlap", replies: 23, votes: 152, tag: "Intervals",
        author: "interval_king", timeAgo: "1 week ago",
        detail: `## Interval Problems\n\n### Merge Overlapping Intervals\n\`\`\`python\ndef merge(intervals):\n    intervals.sort(key=lambda x: x[0])\n    merged = [intervals[0]]\n    for start, end in intervals[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged\n\`\`\`\n\n### Key Overlap Check\nTwo intervals [a,b] and [c,d] overlap if **a ≤ d AND c ≤ b**.`
    },
    {
        id: 16, title: "String hashing — Rabin-Karp for substring search", replies: 12, votes: 78, tag: "String",
        author: "hash_expert", timeAgo: "2 weeks ago",
        detail: `## Rabin-Karp Rolling Hash\n\nInstead of recomputing hash for every window (O(n·m)), subtract old char and add new char in O(1).\n\n### Key Idea\n- Hash pattern of length m\n- Slide window over text, update hash in O(1)\n- On hash match, verify character by character\n\n### Complexity: O(n) average, O(nm) worst case`
    },
    {
        id: 17, title: "Bit manipulation tricks every dev must know", replies: 31, votes: 215, tag: "Bit Manipulation",
        author: "bit_sorcerer", timeAgo: "4 days ago",
        detail: `## Essential Bit Tricks\n\n\`\`\`python\nn & (n-1)    # clear lowest set bit\nn & (-n)     # isolate lowest set bit\nn ^ n        # == 0\na ^ b ^ a    # == b\n1 << k       # 2^k\n(n >> k) & 1 # k-th bit\n\`\`\`\n\n### Count Set Bits\n\`\`\`python\ndef count_bits(n):\n    count = 0\n    while n:\n        n &= n - 1\n        count += 1\n    return count\n\`\`\`\n\n### Power of Two Check\n\`\`\`python\ndef is_power_of_two(n):\n    return n > 0 and (n & (n-1)) == 0\n\`\`\``
    },
    {
        id: 18, title: "Top interview mistakes and how to avoid them", replies: 48, votes: 376, tag: "Strategy",
        author: "interview_coach", timeAgo: "1 day ago",
        detail: `## Top Interview Mistakes\n\n### 1. Jumping to Code Immediately\nSpend 5 min understanding, 3 min planning, then code.\n\n### 2. Not Handling Edge Cases\nAlways check: empty input, single element, negative numbers, integer overflow.\n\n### 3. Poor Variable Naming\nUse \`left/right\` not \`i/j\`, \`currentSum\` not \`cs\`.\n\n### 4. Not Communicating\nNarrate your approach. Say why you're choosing BFS vs DFS.\n\n### 5. Not Testing Your Code\nTrace through 1–2 examples manually after writing.\n\n### Golden Formula\n**Understand → Brute Force → Optimize → Code → Test**`
    },
];

/* ─────────────────── STREAK CALENDAR ─────────────────── */
function buildCalendarWeeks() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const weeks = [];
    let week = new Array(7).fill(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
        const dow = new Date(year, month, d).getDay();
        week[dow] = d;
        if (dow === 6 || d === lastDay.getDate()) {
            weeks.push([...week]);
            week = new Array(7).fill(null);
        }
    }
    return { weeks, today: today.getDate(), month, year };
}
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ─────────────────── WEEKLY CONTEST ─────────────────── */
function getWeekNumber(d) {
    const date = new Date(d);
    date.setHours(0,0,0,0);
    date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
    const week1 = new Date(date.getFullYear(), 0, 4);
    return 1 + Math.round(((date - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}
const currentWeek = getWeekNumber(new Date());
const weekBoxes = [-2, -1, 0, 1, 2].map(offset => currentWeek + offset);

/* ════════════════════════════════════════════════════
   DISCUSSION DETAIL RENDERER
════════════════════════════════════════════════════ */
function DiscussDetail({ item, onBack }) {
    const lines = item.detail.split('\n');
    const codeBlocks = item.detail.split('```');

    return (
        <div>
            <button
                onClick={onBack}
                className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 text-black hover:bg-yellow-300 rounded-none border border-yellow-400 font-black text-xs uppercase tracking-wider transition-all mb-6 cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.3)] active:scale-95"
            >
                <span className="text-base leading-none">←</span>
                <span>Back to Discussions</span>
            </button>

            <div className="rounded-2xl border border-yellow-400/30 bg-black p-6 md:p-8">
                <div className="mb-6">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-black bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 mb-3">
                        {item.tag}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">{item.title}</h2>
                    <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                        <span className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-yellow-400/20 border border-yellow-400/30 flex items-center justify-center text-yellow-400 font-black text-[10px]">
                                {item.author[0].toUpperCase()}
                            </span>
                            {item.author}
                        </span>
                        <span>{item.timeAgo}</span>
                        <span>💬 {item.replies}</span>
                        <span>▲ {item.votes}</span>
                    </div>
                </div>

                <div className="space-y-1">
                    {lines.map((line, i) => {
                        if (line.startsWith('```')) return null;
                        if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-black text-yellow-400 mt-6 mb-3 border-b border-yellow-400/20 pb-2">{line.slice(3)}</h2>;
                        if (line.startsWith('### ')) return <h3 key={i} className="text-base font-black text-zinc-200 mt-5 mb-2">{line.slice(4)}</h3>;
                        if (line.startsWith('- ') || line.startsWith('* ')) return <div key={i} className="text-zinc-300 text-sm ml-4 mb-1 flex gap-2"><span className="text-yellow-400 shrink-0">•</span><span>{line.slice(2)}</span></div>;
                        if (/^\d+\. /.test(line)) return <div key={i} className="text-zinc-300 text-sm ml-4 mb-1">{line}</div>;
                        if (line === '') return <div key={i} className="h-2" />;
                        const parts = line.split(/(`[^`]+`)/g);
                        return (
                            <p key={i} className="text-zinc-300 text-sm mb-1 leading-relaxed">
                                {parts.map((part, j) =>
                                    part.startsWith('`') && part.endsWith('`') && part.length > 2
                                        ? <code key={j} className="bg-zinc-900 border border-zinc-700 text-yellow-300 px-1.5 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>
                                        : <span key={j}>{part}</span>
                                )}
                            </p>
                        );
                    })}
                </div>

                {codeBlocks.map((block, i) => {
                    if (i % 2 === 0) return null;
                    const blockLines = block.split('\n');
                    const lang = blockLines[0];
                    const code = blockLines.slice(1).join('\n');
                    return (
                        <div key={i} className="rounded-xl border border-yellow-400/20 bg-zinc-950 overflow-hidden mt-3 mb-3">
                            {lang && <div className="px-4 py-1.5 bg-zinc-900 border-b border-zinc-800 text-xs font-mono text-yellow-400 font-bold">{lang}</div>}
                            <pre className="p-4 text-sm text-zinc-200 overflow-x-auto font-mono leading-relaxed">{code}</pre>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ════════════════════════════════════════════════════
   HOMEPAGE COMPONENT
════════════════════════════════════════════════════ */
function Homepage({ initialAuthMode = null }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useSelector((state) => state.slice1);

    /* ── data ── */
    const [problems, setProblems] = useState([]);
    const [solvedProblems, setSolvedProblems] = useState([]);
    const [loading, setLoading] = useState(true);

    /* ── ui state ── */
    const [activeTab, setActiveTab] = useState("Problems");
    const [showWelcome, setShowWelcome] = useState(true);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [diffFilter, setDiffFilter] = useState("all");
    const [isDiffDropdownOpen, setIsDiffDropdownOpen] = useState(false);
    const diffDropdownRef = useRef(null);
    const [showAuthModal, setShowAuthModal] = useState(Boolean(initialAuthMode));
    const [authMode, setAuthMode] = useState(initialAuthMode || "login");
    const [selectedProblem, setSelectedProblem] = useState(null);

    /* ── pagination ── */
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 15;

    /* ── discussion ── */
    const [selectedDiscussion, setSelectedDiscussion] = useState(null);

    /* ── contest 1v1 state ── */
    const [joinRoomCode, setJoinRoomCode] = useState("");
    const [creatingRoom, setCreatingRoom] = useState(false);
    const [joiningRoom, setJoiningRoom] = useState(false);
    const [roomError, setRoomError] = useState("");

    const handleCreateDuelRoom = async () => {
        if (!isAuthenticated) { setShowAuthModal(true); return; }
        setCreatingRoom(true); setRoomError("");
        try {
            const { data } = await axiosclient.post("/contest/1v1/create");
            if (data.roomId) navigate(`/contest/1v1/${data.roomId}`);
        } catch (err) {
            setRoomError(err.response?.data?.error || "Failed to create duel room.");
        } finally { setCreatingRoom(false); }
    };

    const handleJoinDuelRoom = async (e) => {
        e?.preventDefault();
        if (!isAuthenticated) { setShowAuthModal(true); return; }
        if (!joinRoomCode.trim()) return;
        setJoiningRoom(true); setRoomError("");
        try {
            const { data } = await axiosclient.post("/contest/1v1/join", { roomId: joinRoomCode.trim() });
            if (data.room?.roomId) navigate(`/contest/1v1/${data.room.roomId}`);
        } catch (err) {
            setRoomError(err.response?.data?.error || "Invalid room code. Please check and retry.");
        } finally { setJoiningRoom(false); }
    };

    const handleEnterWorldContest = () => {
        if (!isAuthenticated) { setShowAuthModal(true); return; }
        navigate("/contest/world");
    };

    const problemSectionRef = useRef(null);
    const { weeks, today: todayDate, month, year } = buildCalendarWeeks();

    /* ── click outside difficulty dropdown ── */
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (diffDropdownRef.current && !diffDropdownRef.current.contains(e.target)) {
                setIsDiffDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* ── welcome fade ── */
    useEffect(() => {
        const t = setTimeout(() => setShowWelcome(false), 3200);
        return () => clearTimeout(t);
    }, []);

    /* ── fetch data ── */
    useEffect(() => {
        const fetchProblems = async () => {
            try {
                const { data } = await axiosclient.get("/problem/getallproblems");
                setProblems(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Fetch problems error:", err);
            } finally {
                setTimeout(() => setLoading(false), 300);
            }
        };
        const fetchSolved = async () => {
            if (user) {
                try {
                    const { data } = await axiosclient.get("/problem/solvedproblems");
                    setSolvedProblems(Array.isArray(data) ? data : []);
                } catch (err) {
                    console.error("Fetch solved error:", err);
                }
            }
        };
        fetchProblems();
        fetchSolved();
    }, [user]);

    /* ── reset page on filter change ── */
    useEffect(() => { setCurrentPage(1); }, [diffFilter, searchQuery, selectedTopic]);

    /* ── handlers ── */
    const openAuthModal = (mode = "login") => {
        setAuthMode(mode);
        setShowAuthModal(true);
    };

    const handleLogout = () => {
        dispatch(LogoutUser());
        setSolvedProblems([]);
        navigate('/');
    };

    const handleProblemClick = (problem) => {
        navigate(`/problem/${problem._id}`);
    };

    /* ── topic count helper ── */
    const topicCount = (topic) =>
        problems.filter(p => matchesTopic(p.tags, topic)).length;

    /* ── filtered & paginated problems ── */
    const filteredProblems = problems.filter(p => {
        const diffOk = diffFilter === "all" || p.difficulty?.trim().toLowerCase() === diffFilter.toLowerCase();
        const topicOk = matchesTopic(p.tags, selectedTopic);
        const searchOk = !searchQuery || p.title?.toLowerCase().includes(searchQuery.toLowerCase().trim());
        return diffOk && topicOk && searchOk;
    });

    const totalPages = Math.max(1, Math.ceil(filteredProblems.length / ITEMS_PER_PAGE));
    const pagedProblems = filteredProblems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    /* ── mock streak data ── */
    const streakDays = new Set([
        todayDate, todayDate - 1, todayDate - 2, todayDate - 4, todayDate - 5,
        todayDate - 7, todayDate - 8, todayDate - 10,
    ].filter(d => d > 0));

    /* ════════════════════════════════════════════════════
       RENDER
    ════════════════════════════════════════════════════ */
    return (
        <div className="min-h-screen bg-base-100 text-base-content selection:bg-yellow-400 selection:text-black"
             style={{ fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif' }}>

            {/* ══════════════ NAVBAR ══════════════ */}
            <header className="sticky top-0 z-50 backdrop-blur-md bg-base-100/90 border-b border-base-300/70 transition-colors">
                <div className="container mx-auto px-4 md:px-8 h-16 flex justify-between items-center">
                    {/* Brand */}
                    <NavLink to="/" className="flex items-center gap-2 group">
                        <span className="font-black text-2xl md:text-3xl tracking-tight">
                            APEX<span className="text-yellow-400 italic">CODE</span>
                        </span>
                        <span className="w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_8px_#facc15] animate-pulse" />
                    </NavLink>

                    {/* Auth */}
                    <div className="flex items-center gap-3">
                        <ThemeToggle />

                        {/* Daily Streak Fire Button (next to profile icon) */}
                        {problems.length > 0 && (
                            <button
                                onClick={() => {
                                    const today = new Date();
                                    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
                                    const dailyProb = problems[seed % problems.length];
                                    if (dailyProb) navigate(`/problem/${dailyProb._id}`);
                                }}
                                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-400/40 bg-black text-amber-400 hover:border-amber-400 hover:bg-amber-400/10 transition-all cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                                title="Daily Challenge Streak"
                            >
                                <Flame size={18} className="text-amber-400 fill-amber-400/30 group-hover:scale-110 transition-transform animate-pulse" />
                                <span className="text-xs font-black tracking-wider">DAILY</span>
                            </button>
                        )}

                        {user ? (
                            <div className="dropdown dropdown-end">
                                <div tabIndex={0} role="button"
                                     className="btn btn-ghost btn-circle avatar ring-2 ring-yellow-400/60 ring-offset-2 ring-offset-base-100 hover:scale-105 transition-all">
                                    <div className="w-9 rounded-full flex items-center justify-center overflow-hidden">
                                        {user.photoURL
                                            ? <img src={user.photoURL} alt="avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                            : <span className="text-base font-bold text-yellow-400">{user.FirstName?.charAt(0).toUpperCase() || 'U'}</span>
                                        }
                                    </div>
                                </div>
                                <ul tabIndex={0} className="mt-4 z-[10] p-2 shadow-2xl menu menu-sm dropdown-content bg-base-200 border border-base-300 rounded-xl w-56">
                                    <li className="p-2.5 border-b border-base-300/60">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">{user.FirstName || 'Engineer'}</span>
                                            <span className="text-xs text-base-content/50 truncate">{user.emailID}</span>
                                        </div>
                                    </li>
                                    <li><button onClick={() => navigate(`/Profile/${user.id}`)} className="justify-between py-2 text-sm"><span>Profile</span><User size={14}/></button></li>
                                    <div className="divider my-1" />
                                    <li><button onClick={handleLogout} className="text-error font-semibold py-2 text-sm"><span>Sign Out</span><LogOut size={14}/></button></li>
                                </ul>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={() => openAuthModal("login")} className="btn btn-ghost btn-sm text-sm font-medium hover:text-yellow-400 cursor-pointer">Log In</button>
                                <button type="button" onClick={() => openAuthModal("signup")} className="btn btn-sm bg-yellow-400 hover:bg-yellow-300 text-black border-none font-bold px-4 shadow-[0_0_15px_rgba(250,204,21,0.25)] hover:scale-105 transition-all cursor-pointer">Sign Up</button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* ══════════════ WELCOME BANNER ══════════════ */}
            <AnimatePresence>
                {showWelcome && (
                    <motion.div
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="w-full bg-yellow-400 text-black text-center py-3 px-4 text-sm font-bold tracking-wide shadow-md z-40 relative"
                    >
                        <Flame size={16} className="inline mr-2 mb-0.5" />
                        {user
                            ? `Welcome back, ${user.FirstName || 'Engineer'}! Ready to grind today?`
                            : "Welcome to ApexCode — Master Algorithms & Technical Interviews!"}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ══════════════ MAIN LAYOUT ══════════════ */}
            <div className="container mx-auto px-4 md:px-8 py-8 flex gap-8">

                {/* ─── LEFT TAB SIDEBAR ─── */}
                <nav className="hidden md:flex flex-col gap-12 w-56 shrink-0 pt-6">
                    {["Problems", "Contest", "Discuss", "Admin"].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`text-left font-black tracking-tight transition-all duration-200 cursor-pointer select-none
                                ${activeTab === tab
                                    ? "text-5xl text-yellow-400 drop-shadow-[0_2px_12px_rgba(250,204,21,0.25)] scale-105 origin-left"
                                    : "text-3xl text-base-content/40 hover:text-base-content/85 hover:translate-x-2"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>

                {/* Mobile tab strip */}
                <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t border-base-300/60 bg-base-100">
                    {["Problems", "Contest", "Discuss", "Admin"].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === tab
                                ? "text-yellow-400 border-t-2 border-yellow-400"
                                : "text-base-content/50"}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* ─── MAIN CONTENT ─── */}
                <main className="flex-1 min-w-0">

                    {/* ── PROBLEMS TAB ── */}
                    {activeTab === "Problems" && (
                        <div>
                            {/* Topic Tag Grid */}
                            <div className="mb-8">
                                <div className="flex flex-wrap gap-2.5">
                                    <button
                                        onClick={() => setSelectedTopic(null)}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm border
                                            transition-all duration-150 cursor-pointer select-none font-semibold
                                            ${!selectedTopic
                                                ? "bg-yellow-400 text-black border-yellow-400 shadow-[0_4px_15px_rgba(250,204,21,0.3)]"
                                                : "bg-base-200 border-base-300 hover:-translate-y-1 hover:scale-105 hover:bg-black hover:border-yellow-400 hover:text-yellow-400 hover:shadow-[0_4px_15px_rgba(250,204,21,0.25)]"
                                            }`}
                                    >
                                        All
                                        <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold
                                            ${!selectedTopic ? "bg-black/20 text-black" : "bg-base-300 text-base-content/70"}`}>
                                            {problems.length}
                                        </span>
                                    </button>

                                    {ALL_TOPICS.map(topic => {
                                        const count = topicCount(topic);
                                        const isActive = selectedTopic === topic;
                                        return (
                                            <button
                                                key={topic}
                                                onClick={() => setSelectedTopic(isActive ? null : topic)}
                                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm border
                                                    transition-all duration-150 cursor-pointer select-none
                                                    ${isActive
                                                        ? "bg-yellow-400 text-black border-yellow-400 font-bold shadow-[0_4px_15px_rgba(250,204,21,0.3)] -translate-y-0.5 scale-105"
                                                        : "bg-base-200 border-base-300 text-base-content/80 hover:-translate-y-1 hover:scale-105 hover:bg-black hover:border-yellow-400 hover:text-yellow-400 hover:shadow-[0_4px_15px_rgba(250,204,21,0.25)]"
                                                    }`}
                                            >
                                                {topic}
                                                <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold
                                                    ${isActive ? "bg-black/20 text-black" : "bg-base-300 text-base-content/60"}`}>
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Filter Bar: ONLY Search and Difficulty Level */}
                            <div ref={problemSectionRef} className="sticky top-16 z-30 mb-6 p-3.5 rounded-2xl bg-base-200/80 backdrop-blur-md border border-base-300/70 shadow-md flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                                    <input
                                        type="text"
                                        placeholder="Search problems..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="input input-bordered w-full pl-9 bg-base-100/90 border-base-300 text-sm focus:border-yellow-400 focus:outline-none"
                                        style={{ fontFamily: 'inherit' }}
                                    />
                                </div>
                                <div className="relative" ref={diffDropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => setIsDiffDropdownOpen(!isDiffDropdownOpen)}
                                        className="h-full min-h-[44px] px-3.5 py-2 rounded-xl border border-yellow-400/60 bg-black text-white hover:border-yellow-400 text-xs font-mono font-bold flex items-center justify-between gap-3 cursor-pointer transition-all shadow-[0_0_10px_rgba(250,204,21,0.12)] min-w-[140px]"
                                    >
                                        <span>
                                            {diffFilter === "all" ? "All Difficulty" : diffFilter.charAt(0).toUpperCase() + diffFilter.slice(1)}
                                        </span>
                                        <ChevronDown size={14} className={`text-yellow-400 transition-transform ${isDiffDropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isDiffDropdownOpen && (
                                        <div className="absolute right-0 sm:left-0 top-full mt-2 w-44 bg-black border border-yellow-400/70 rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.9)] p-1.5 z-50 font-mono text-xs">
                                            {[
                                                { value: "all", label: "All Difficulty" },
                                                { value: "easy", label: "Easy" },
                                                { value: "medium", label: "Medium" },
                                                { value: "hard", label: "Hard" }
                                            ].map(opt => {
                                                const isSelected = diffFilter === opt.value;
                                                return (
                                                    <div
                                                        key={opt.value}
                                                        onClick={() => {
                                                            setDiffFilter(opt.value);
                                                            setIsDiffDropdownOpen(false);
                                                        }}
                                                        className={`px-3 py-2 rounded-lg cursor-pointer transition-colors select-none ${
                                                            isSelected
                                                                ? "text-yellow-400 font-bold bg-yellow-400/10"
                                                                : "text-zinc-300 hover:text-yellow-400 hover:bg-zinc-900"
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                                {selectedTopic && (
                                    <button
                                        onClick={() => setSelectedTopic(null)}
                                        className="btn btn-sm border border-yellow-400/50 text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400 hover:text-black transition-all cursor-pointer"
                                    >
                                        ✕ {selectedTopic}
                                    </button>
                                )}
                            </div>

                            {/* Problem List: Completely Black, Yellow-tinted Outline, Yellow Index, No Tags/Difficulty */}
                            {loading ? (
                                <div className="flex flex-col items-center justify-center h-64 gap-3">
                                    <span className="loading loading-spinner loading-lg text-yellow-400" />
                                    <p className="text-sm text-base-content/60">Loading problems…</p>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-3">
                                        {filteredProblems.length > 0 ? (
                                            pagedProblems.map((problem, idx) => {
                                                const globalIdx = (currentPage - 1) * ITEMS_PER_PAGE + idx;
                                                const solvedInfo = solvedProblems.find(sp => sp._id === problem._id);
                                                const isSolved = Boolean(solvedInfo);
                                                const lastDateStr = solvedInfo?.lastSolvedAt
                                                    ? new Date(solvedInfo.lastSolvedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                                                    : 'Recently';

                                                return (
                                                    <div
                                                        key={problem._id}
                                                        onClick={() => handleProblemClick(problem)}
                                                        style={{ backgroundColor: '#000000' }}
                                                        className="group relative cursor-pointer rounded-xl border border-yellow-400/25 bg-black
                                                                    hover:border-yellow-400 hover:-translate-y-0.5 hover:scale-[1.008]
                                                                    hover:shadow-[0_0_24px_rgba(250,204,21,0.18)]
                                                                    active:border-yellow-400
                                                                    transition-all duration-150 p-4 md:p-5 overflow-hidden"
                                                    >
                                                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-transparent group-hover:bg-yellow-400 transition-colors rounded-l-xl" />
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            {/* Index in Yellow + Problem Title Only (No topic/diff) */}
                                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                <span className="text-sm text-yellow-400 font-extrabold w-7 text-right shrink-0">
                                                                    {(globalIdx + 1).toString().padStart(2, '0')}.
                                                                </span>
                                                                <h3 className="font-bold text-lg md:text-xl text-zinc-100 group-hover:text-yellow-400 transition-colors truncate">
                                                                    {problem.title}
                                                                </h3>
                                                            </div>
                                                            {/* Right: Solved Green Tick with Last Submission Date Hover */}
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                {isSolved && (
                                                                    <div className="relative group/tick flex items-center cursor-help shrink-0" title={`Solved on: ${lastDateStr}`}>
                                                                        <CheckCircle2 size={20} className="text-emerald-500 hover:text-emerald-400 stroke-[2.5] drop-shadow-[0_0_6px_rgba(16,185,129,0.35)]" />
                                                                        <div className="absolute bottom-full right-0 mb-2 hidden group-hover/tick:flex flex-col items-center z-30 pointer-events-none">
                                                                            <div className="bg-zinc-950 border border-emerald-500/50 text-emerald-300 text-[11px] font-mono px-2.5 py-1 rounded shadow-xl whitespace-nowrap">
                                                                                Solved: {lastDateStr}
                                                                            </div>
                                                                            <div className="w-2 h-2 bg-zinc-950 border-b border-r border-emerald-500/50 rotate-45 -mt-1" />
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="text-center py-20 border border-dashed border-base-300 rounded-2xl">
                                                <Code size={36} className="mx-auto mb-3 text-base-content/30" />
                                                <h3 className="text-2xl font-bold text-base-content/70">No problems found</h3>
                                                <p className="text-sm text-base-content/50 mt-1">Try a different topic or search term.</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* ── Pagination Controls ── */}
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-center gap-2 mt-8 flex-wrap select-none">
                                            <button
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                                className="h-9 px-4 rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 text-sm font-bold
                                                           hover:border-yellow-400 hover:text-yellow-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                                            >← Prev</button>

                                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                                                .reduce((acc, p, i, arr) => {
                                                    if (i > 0 && p - arr[i - 1] > 1) acc.push('...');
                                                    acc.push(p);
                                                    return acc;
                                                }, [])
                                                .map((item, i) =>
                                                    item === '...' ? (
                                                        <span key={`dots-${i}`} className="text-zinc-500 px-1 text-sm font-bold">…</span>
                                                    ) : (
                                                        <button
                                                            key={item}
                                                            onClick={() => setCurrentPage(item)}
                                                            className={`w-9 h-9 rounded-lg border text-sm font-black transition-all cursor-pointer
                                                                ${currentPage === item
                                                                    ? 'bg-yellow-400 text-black border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.4)]'
                                                                    : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-yellow-400 hover:text-yellow-400'
                                                                }`}
                                                        >{item}</button>
                                                    )
                                                )
                                            }

                                            <button
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                                className="h-9 px-4 rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 text-sm font-bold
                                                           hover:border-yellow-400 hover:text-yellow-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                                            >Next →</button>

                                            <span className="text-xs text-zinc-500 font-mono ml-2">
                                                {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredProblems.length)} of {filteredProblems.length}
                                            </span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {/* ── CONTEST TAB ── */}
                    {activeTab === "Contest" && (
                        <div className="space-y-8">
                            {/* Mode 1: World Arena Championship */}
                            <div className="bg-black border border-zinc-900 rounded-2xl p-6 md:p-8 transition-all duration-200 hover:scale-[1.01] active:scale-[1.02]">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="space-y-3 max-w-xl">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-none text-xs md:text-sm font-black uppercase tracking-wider bg-black border border-yellow-400 text-yellow-400 select-none">
                                            <Trophy size={15} />
                                            <span>GLOBAL WEEKEND CHAMPIONSHIP</span>
                                        </div>
                                        <h3 className="text-2xl md:text-3xl font-black text-white">
                                            World Arena Championship
                                        </h3>
                                        <p className="text-sm text-zinc-300 leading-relaxed">
                                            Compete every Saturday & Sunday. Solve 4 algorithm problems under a 1.5-hour timer. Earn official ratings up to 5 stars!
                                        </p>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                                            {[
                                                { label: "Time Limit", val: "90 Minutes", color: "text-yellow-400" },
                                                { label: "1 Easy", val: "2 Points", color: "text-emerald-400" },
                                                { label: "2 Medium", val: "3 Pts Each", color: "text-yellow-400" },
                                                { label: "1 Hard", val: "5 Points", color: "text-rose-400" },
                                            ].map(s => (
                                                <div key={s.label} className="p-3 bg-zinc-950 border border-zinc-900 text-center">
                                                    <div className="text-[11px] text-zinc-400 uppercase font-bold">{s.label}</div>
                                                    <div className={`text-sm font-black mt-0.5 ${s.color}`}>{s.val}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center md:items-end gap-4 shrink-0">
                                        <div className="text-center md:text-right">
                                            <div className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Maximum Score</div>
                                            <div className="text-3xl font-black text-yellow-400">13 Pts</div>
                                            <div className="text-xs text-amber-400 font-bold mt-0.5">Rating: 0 - 5.0 ★</div>
                                        </div>
                                        <button
                                            onClick={handleEnterWorldContest}
                                            className="h-12 px-8 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black active:bg-yellow-400 active:text-black font-black text-sm uppercase tracking-wider transition-all duration-150 flex items-center gap-2 shadow-[0_0_15px_rgba(250,204,21,0.15)] active:scale-105 cursor-pointer select-none"
                                        >
                                            <Trophy size={16} />
                                            <span>Enter World Arena</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Mode 2: 1v1 Duel */}
                            <div className="bg-black border border-zinc-900 rounded-2xl p-6 md:p-8 transition-all duration-200 hover:scale-[1.01] active:scale-[1.02]">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                                    <div className="space-y-3 max-w-xl">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-none text-xs md:text-sm font-black uppercase tracking-wider bg-black border border-yellow-400 text-yellow-400 select-none">
                                            <Swords size={15} />
                                            <span>PEER-TO-PEER CLASH</span>
                                        </div>
                                        <h3 className="text-2xl md:text-3xl font-black text-white">
                                            1-on-1 Duel Clash (30 Minutes)
                                        </h3>
                                        <p className="text-sm text-zinc-300 leading-relaxed">
                                            Step into the ultimate live coding battleground. Lock into a high-stakes, 30-minute head-to-head showdown on identical algorithmic gauntlets where every second counts. Outthink, outcode, and outpace your rival to claim victory!
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleCreateDuelRoom}
                                        disabled={creatingRoom}
                                        className="h-12 px-6 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black active:bg-yellow-400 active:text-black font-black text-sm uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-2 shrink-0 active:scale-105 cursor-pointer select-none shadow-[0_0_15px_rgba(250,204,21,0.15)]"
                                    >
                                        {creatingRoom ? <span className="loading loading-spinner loading-xs" /> : <Swords size={16} />}
                                        <span>Create Battle Room</span>
                                    </button>
                                </div>
                                <div className="border-t border-zinc-900 pt-6">
                                    <form onSubmit={handleJoinDuelRoom} className="flex flex-col sm:flex-row items-center gap-3 max-w-lg">
                                        <div className="relative flex-1 w-full">
                                            <input
                                                type="text"
                                                placeholder="ENTER 6-DIGIT ROOM CODE"
                                                value={joinRoomCode}
                                                onChange={(e) => setJoinRoomCode(e.target.value.toUpperCase())}
                                                maxLength={8}
                                                className="h-12 w-full font-mono tracking-widest text-center uppercase bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-sm focus:border-yellow-400 focus:outline-none rounded-none px-4"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={joiningRoom || !joinRoomCode.trim()}
                                            className="h-12 px-8 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-black text-sm uppercase tracking-wider transition-all duration-150 w-full sm:w-auto shrink-0 cursor-pointer select-none"
                                        >
                                            {joiningRoom ? <span className="loading loading-spinner loading-xs" /> : "Join Duel"}
                                        </button>
                                    </form>
                                    {roomError && (
                                        <p className="text-xs text-rose-400 mt-2 font-mono">{roomError}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── DISCUSS TAB ── */}
                    {activeTab === "Discuss" && (
                        selectedDiscussion
                            ? <DiscussDetail item={selectedDiscussion} onBack={() => setSelectedDiscussion(null)} />
                            : (
                                <div>
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-3xl font-black">Discussions</h2>
                                        <span className="text-xs text-zinc-500 font-mono">{DISCUSS_ITEMS.length} threads</span>
                                    </div>
                                    <div className="space-y-3">
                                        {DISCUSS_ITEMS.map((d) => (
                                            <div
                                                key={d.id}
                                                onClick={() => setSelectedDiscussion(d)}
                                                className="rounded-xl border border-zinc-800 bg-black p-4 md:p-5 cursor-pointer
                                                           hover:border-yellow-400/50 hover:-translate-y-0.5
                                                           hover:shadow-[0_4px_20px_rgba(250,204,21,0.12)]
                                                           active:bg-yellow-400/5 transition-all duration-150"
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1.5">
                                                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-yellow-400/10 border border-yellow-400/20 text-yellow-400">
                                                                {d.tag}
                                                            </span>
                                                            <span className="text-[10px] text-zinc-600 font-mono">{d.timeAgo}</span>
                                                        </div>
                                                        <h3 className="font-bold text-base text-zinc-200 hover:text-yellow-400 transition-colors leading-snug">
                                                            {d.title}
                                                        </h3>
                                                        <div className="flex items-center gap-1.5 mt-2">
                                                            <span className="w-4 h-4 rounded-full bg-yellow-400/20 border border-yellow-400/30 flex items-center justify-center text-yellow-400 font-black text-[9px]">
                                                                {d.author[0].toUpperCase()}
                                                            </span>
                                                            <span className="text-[11px] text-zinc-500">{d.author}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2 shrink-0 text-xs text-zinc-500">
                                                        <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1 font-mono">
                                                            💬 <span className="font-bold text-zinc-300">{d.replies}</span>
                                                        </span>
                                                        <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1 font-mono">
                                                            ▲ <span className="font-bold text-zinc-300">{d.votes}</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )
                    )}

                    {/* ── ADMIN TAB ── */}
                    {activeTab === "Admin" && (
                        <div className="space-y-8">
                            <div>
                                <h2 className="text-4xl font-black mb-2 text-white hover:text-yellow-400 transition-colors">
                                    Admin <span className="text-yellow-400">Control Center</span>
                                </h2>
                                <p className="text-sm text-base-content/60">
                                    Create problems, edit test cases, manage deletions, and upload editorial video walkthroughs.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                                    {
                                        id: "create",
                                        title: "Create new problem",
                                        description: "Add new coding problem to your platform with test cases and starter templates",
                                        icon: Plus,
                                        route: "/Admincreate"
                                    },
                                    {
                                        id: "update",
                                        title: "Update problem",
                                        description: "Edit title, test cases, code templates or solutions for existing problems",
                                        icon: Edit,
                                        route: "/Adminupdate"
                                    },
                                    {
                                        id: "delete",
                                        title: "Delete problem",
                                        description: "Permanently remove existing coding problems from the database",
                                        icon: Trash2,
                                        route: "/Admindelete"
                                    },
                                    {
                                        id: "video",
                                        title: "Video Solutions",
                                        description: "Upload and delete video tutorials and walkthroughs for problems",
                                        icon: Video,
                                        route: "/admin/video"
                                    }
                                ].map((option) => {
                                    const Iconcomponent = option.icon;
                                    return (
                                        <NavLink
                                            key={option.id}
                                            to={option.route}
                                            className="group relative rounded-2xl border border-yellow-400/30 bg-black p-7 hover:border-yellow-400 hover:shadow-[0_0_30px_rgba(250,204,21,0.22)] transition-all duration-200 flex flex-col justify-between cursor-pointer"
                                        >
                                            <div>
                                                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-yellow-400/30 text-white group-hover:text-yellow-400 group-hover:border-yellow-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-all">
                                                    <Iconcomponent size={24} />
                                                </div>
                                                <h3 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors mb-2">
                                                    {option.title}
                                                </h3>
                                                <p className="text-sm text-zinc-300 group-hover:text-yellow-100/90 transition-colors mb-6 leading-relaxed">
                                                    {option.description}
                                                </p>
                                            </div>
                                            <div className="w-full py-3 px-4 rounded-xl font-bold text-sm text-center transition-all duration-150 bg-black border border-yellow-400/50 text-white group-hover:bg-yellow-400 group-hover:text-black group-hover:border-yellow-400">
                                                {option.title}
                                            </div>
                                        </NavLink>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </main>

                {/* ─── RIGHT SIDEBAR ─── */}
                <aside className="hidden lg:flex flex-col gap-6 w-72 shrink-0">

                    {/* ── Streak Calendar ── */}
                    <div className="rounded-2xl border border-base-300/80 bg-base-200/50 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-black text-lg">{MONTH_NAMES[month]} {year}</h3>
                            {isAuthenticated && (
                                <span className="flex items-center gap-1 text-orange-400 text-sm font-bold">
                                    <Flame size={16} /> Streak
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-7 mb-2">
                            {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => (
                                <div key={d} className="text-center text-xs text-base-content/40 font-bold py-1">{d}</div>
                            ))}
                        </div>
                        <div className="space-y-1">
                            {weeks.map((week, wi) => (
                                <div key={wi} className="grid grid-cols-7">
                                    {week.map((day, di) => {
                                        if (day === null) return <div key={di} />;
                                        const isToday = day === todayDate;
                                        const isStreak = streakDays.has(day) && isAuthenticated;
                                        return (
                                            <div key={di} className="flex flex-col items-center justify-center py-0.5">
                                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                                                    ${isToday
                                                        ? "bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]"
                                                        : "text-base-content/70 hover:bg-base-300/60"
                                                    }`}>
                                                    {day}
                                                </div>
                                                {isStreak && <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-0.5 shadow-[0_0_4px_rgba(239,68,68,0.7)]" />}
                                                {!isStreak && <div className="w-1.5 h-1.5 mt-0.5" />}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                        {!isAuthenticated && (
                            <p className="text-xs text-base-content/50 text-center mt-3 italic">Sign in to track your streak</p>
                        )}
                    </div>

                    {/* ── Weekly Contests ── */}
                    <div className="rounded-2xl border border-base-300/80 bg-base-200/50 p-5">
                        <h3 className="font-black text-base mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
                            Weekly Contests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {weekBoxes.map(w => {
                                const isCurrent = w === currentWeek;
                                return (
                                    <button
                                        key={w}
                                        onClick={() => !isAuthenticated && setShowAuthModal(true)}
                                        className={`px-3 py-1.5 rounded-full text-sm font-bold border transition-all duration-150 cursor-pointer
                                            hover:-translate-y-1 hover:scale-105 hover:shadow-[0_4px_15px_rgba(250,204,21,0.25)]
                                            ${isCurrent
                                                ? "bg-yellow-400 text-black border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.4)]"
                                                : "bg-base-200 text-base-content/70 border-base-300 hover:border-yellow-400 hover:text-yellow-400 hover:bg-black"
                                            }`}
                                    >
                                        W{w}
                                    </button>
                                );
                            })}
                        </div>
                        <p className="text-xs text-base-content/50 mt-3">W{currentWeek} is the current week</p>
                    </div>

                    {/* ── Stats Summary ── */}
                    <div className="rounded-2xl border border-base-300/80 bg-base-200/50 p-5">
                        <h3 className="font-black text-base mb-4">Problem Stats</h3>
                        <div className="space-y-3">
                            {[
                                { label: "Total", count: problems.length, color: "text-yellow-400" },
                                { label: "Easy", count: problems.filter(p => p.difficulty?.toLowerCase() === 'easy').length, color: "text-emerald-400" },
                                { label: "Medium", count: problems.filter(p => p.difficulty?.toLowerCase() === 'medium').length, color: "text-yellow-500" },
                                { label: "Hard", count: problems.filter(p => p.difficulty?.toLowerCase() === 'hard').length, color: "text-rose-400" },
                                ...(isAuthenticated ? [{ label: "Solved", count: solvedProblems.length, color: "text-emerald-400" }] : []),
                            ].map(s => (
                                <div key={s.label} className="flex items-center justify-between text-sm">
                                    <span className="text-base-content/70 font-semibold">{s.label}</span>
                                    <span className={`font-black text-lg ${s.color}`}>{s.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            {/* ══════════════ AUTH MODAL (RECTANGULAR CARD WITH BLURRED BACKDROP) ══════════════ */}
            <AuthModal
                isOpen={showAuthModal}
                initialMode={authMode}
                subtitle={selectedProblem ? `Sign in to continue: ${selectedProblem.title}` : undefined}
                onClose={() => {
                    setShowAuthModal(false);
                    setSelectedProblem(null);
                }}
            />
        </div>
    );
}

export default Homepage;
