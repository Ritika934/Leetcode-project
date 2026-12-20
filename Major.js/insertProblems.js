require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('./Problem.js/problemSchema');

const CREATOR_ID = "687218fb2806a2d58def7937";

const newProblems = [
    {
        title: "Two Sum",
        description: "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`.\n\nInput format:\nLine 1: Space-separated integers for `nums`\nLine 2: Single integer for `target`\n\nOutput format:\nSpace-separated indices in ascending order.",
        difficulty: "easy",
        tags: ["array", "hash table"],
        visibletestCases: [
            {
                input: "2 7 11 15\n9",
                Output: "0 1",
                explanation: "nums[0] + nums[1] = 2 + 7 = 9"
            },
            {
                input: "3 2 4\n6",
                Output: "1 2",
                explanation: "nums[1] + nums[2] = 2 + 4 = 6"
            }
        ],
        hiddentestCases: [
            {
                input: "3 3\n6",
                Output: "0 1",
                explanation: "Same values at index 0 and 1 add up to 6."
            },
            {
                input: "1 5 8 2\n7",
                Output: "1 3",
                explanation: "5 + 2 = 7 at indices 1 and 3."
            },
            {
                input: "-1 -2 -3 -4 -5\n-8",
                Output: "2 4",
                explanation: "-3 + -5 = -8 at indices 2 and 4."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    // Read space-separated numbers on line 1, target on line 2\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Read space-separated numbers on line 1, target on line 2\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\n// Solve Two Sum here\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> nums;\n    int val;\n    while (ss >> val) nums.push_back(val);\n    int target;\n    if (!(cin >> target)) return 0;\n    unordered_map<int, int> mp;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int complement = target - nums[i];\n        if (mp.count(complement)) {\n            cout << mp[complement] << \" \" << i;\n            return 0;\n        }\n        mp[nums[i]] = i;\n    }\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        if (!sc.hasNextInt()) return;\n        int target = sc.nextInt();\n        int[] nums = new int[parts.length];\n        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int comp = target - nums[i];\n            if (map.containsKey(comp)) {\n                System.out.println(map.get(comp) + \" \" + i);\n                return;\n            }\n            map.put(nums[i], i);\n        }\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nif (input.length < 2) process.exit(0);\nconst nums = input[0].trim().split(/\\s+/).map(Number);\nconst target = parseInt(input[1].trim());\nconst map = new Map();\nfor (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map.has(comp)) {\n        console.log(map.get(comp) + ' ' + i);\n        process.exit(0);\n    }\n    map.set(nums[i], i);\n}"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Binary Search",
        description: "Given a sorted array of integers `nums` in ascending order, and an integer `target`, write a function to search `target` in `nums`. If target exists, return its index. Otherwise, return -1.\n\nInput format:\nLine 1: Space-separated sorted integers\nLine 2: Target integer\n\nOutput format:\nIndex of target, or -1.",
        difficulty: "easy",
        tags: ["array", "binary search"],
        visibletestCases: [
            {
                input: "-1 0 3 5 9 12\n9",
                Output: "4",
                explanation: "9 exists in nums and its index is 4"
            },
            {
                input: "-1 0 3 5 9 12\n2",
                Output: "-1",
                explanation: "2 does not exist in nums so return -1"
            }
        ],
        hiddentestCases: [
            {
                input: "5\n5",
                Output: "0",
                explanation: "Single element found at index 0."
            },
            {
                input: "1 3 5 7 9 11\n7",
                Output: "3",
                explanation: "7 is found at index 3."
            },
            {
                input: "2 4 6 8 10\n1",
                Output: "-1",
                explanation: "1 is smaller than smallest element."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Implement Binary Search\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Implement Binary Search\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\n// Implement Binary Search\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> nums;\n    int val;\n    while (ss >> val) nums.push_back(val);\n    int target;\n    if (!(cin >> target)) return 0;\n    int lo = 0, hi = (int)nums.size() - 1, ans = -1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (nums[mid] == target) { ans = mid; break; }\n        else if (nums[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    cout << ans;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        if (!sc.hasNextInt()) return;\n        int target = sc.nextInt();\n        int[] nums = new int[parts.length];\n        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);\n        int lo = 0, hi = nums.length - 1, ans = -1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (nums[mid] == target) { ans = mid; break; }\n            else if (nums[mid] < target) lo = mid + 1;\n            else hi = mid - 1;\n        }\n        System.out.println(ans);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconst nums = input[0].trim().split(/\\s+/).map(Number);\nconst target = parseInt(input[1].trim());\nlet lo = 0, hi = nums.length - 1, ans = -1;\nwhile (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (nums[mid] === target) { ans = mid; break; }\n    else if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n}\nconsole.log(ans);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Maximum Subarray",
        description: "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.\n\nInput format:\nSpace-separated integers for `nums`.\n\nOutput format:\nA single integer representing the maximum subarray sum.",
        difficulty: "medium",
        tags: ["array", "dynamic programming", "divide and conquer"],
        visibletestCases: [
            {
                input: "-2 1 -3 4 -1 2 1 -5 4",
                Output: "6",
                explanation: "The subarray [4,-1,2,1] has the largest sum = 6."
            },
            {
                input: "1",
                Output: "1",
                explanation: "The subarray [1] has the largest sum 1."
            }
        ],
        hiddentestCases: [
            {
                input: "5 4 -1 7 8",
                Output: "23",
                explanation: "All positive elements summed equal 23."
            },
            {
                input: "-1 -2 -3",
                Output: "-1",
                explanation: "Largest sum from all negatives is max single element -1."
            },
            {
                input: "-5 2 3 -1 4",
                Output: "8",
                explanation: "[2, 3, -1, 4] sums to 8."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Kadane's algorithm\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Kadane's algorithm\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Kadane's algorithm\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> nums;\n    int val;\n    while (ss >> val) nums.push_back(val);\n    if (nums.empty()) { cout << 0; return 0; }\n    int maxSoFar = nums[0], currMax = nums[0];\n    for (size_t i = 1; i < nums.size(); i++) {\n        currMax = max(nums[i], currMax + nums[i]);\n        maxSoFar = max(maxSoFar, currMax);\n    }\n    cout << maxSoFar;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        int maxSoFar = Integer.parseInt(parts[0]);\n        int currMax = maxSoFar;\n        for (int i = 1; i < parts.length; i++) {\n            int x = Integer.parseInt(parts[i]);\n            currMax = Math.max(x, currMax + x);\n            maxSoFar = Math.max(maxSoFar, currMax);\n        }\n        System.out.println(maxSoFar);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nif (!input) { console.log(0); process.exit(0); }\nconst nums = input.split(/\\s+/).map(Number);\nlet maxSoFar = nums[0], currMax = nums[0];\nfor (let i = 1; i < nums.length; i++) {\n    currMax = Math.max(nums[i], currMax + nums[i]);\n    maxSoFar = Math.max(maxSoFar, currMax);\n}\nconsole.log(maxSoFar);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Best Time to Buy and Sell Stock",
        description: "You are given an array `prices` where `prices[i]` is the price of a given stock on the ith day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.\n\nInput format:\nSpace-separated integers for stock prices.\n\nOutput format:\nMaximum profit as an integer.",
        difficulty: "easy",
        tags: ["array", "dynamic programming"],
        visibletestCases: [
            {
                input: "7 1 5 3 6 4",
                Output: "5",
                explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5."
            },
            {
                input: "7 6 4 3 1",
                Output: "0",
                explanation: "In this case, no transactions are done and max profit = 0."
            }
        ],
        hiddentestCases: [
            {
                input: "2 4 1",
                Output: "2",
                explanation: "Buy at 2, sell at 4, profit = 2."
            },
            {
                input: "1 2 3 4 5",
                Output: "4",
                explanation: "Buy at 1, sell at 5, profit = 4."
            },
            {
                input: "3 3 3 3",
                Output: "0",
                explanation: "Flat prices yield 0 profit."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Find maximum stock profit\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Find maximum stock profit\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Find maximum stock profit\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> prices;\n    int val;\n    while (ss >> val) prices.push_back(val);\n    int minPrice = 1e9, maxProfit = 0;\n    for (int p : prices) {\n        minPrice = min(minPrice, p);\n        maxProfit = max(maxProfit, p - minPrice);\n    }\n    cout << maxProfit;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        int minPrice = Integer.MAX_VALUE, maxProfit = 0;\n        for (String s : parts) {\n            int p = Integer.parseInt(s);\n            minPrice = Math.min(minPrice, p);\n            maxProfit = Math.max(maxProfit, p - minPrice);\n        }\n        System.out.println(maxProfit);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nif (!input) { console.log(0); process.exit(0); }\nconst prices = input.split(/\\s+/).map(Number);\nlet minPrice = Infinity, maxProfit = 0;\nfor (const p of prices) {\n    minPrice = Math.min(minPrice, p);\n    maxProfit = Math.max(maxProfit, p - minPrice);\n}\nconsole.log(maxProfit);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Palindrome Number",
        description: "Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward.\n\nInput format:\nA single integer `x`.\n\nOutput format:\n`true` or `false`.",
        difficulty: "easy",
        tags: ["math"],
        visibletestCases: [
            {
                input: "121",
                Output: "true",
                explanation: "121 reads as 121 from left to right and from right to left."
            },
            {
                input: "-121",
                Output: "false",
                explanation: "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome."
            }
        ],
        hiddentestCases: [
            {
                input: "10",
                Output: "false",
                explanation: "Reads 01 from right to left."
            },
            {
                input: "0",
                Output: "true",
                explanation: "0 reads the same backwards."
            },
            {
                input: "12321",
                Output: "true",
                explanation: "12321 is a 5-digit palindrome."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Check if integer is palindrome\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Check if integer is palindrome\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Check if integer is palindrome\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string s;\n    if (!(cin >> s)) return 0;\n    string r = s;\n    reverse(r.begin(), r.end());\n    cout << (s == r ? \"true\" : \"false\");\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNext()) return;\n        String s = sc.next();\n        String r = new StringBuilder(s).reverse().toString();\n        System.out.println(s.equals(r) ? \"true\" : \"false\");\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf-8').trim();\nconst r = s.split('').reverse().join('');\nconsole.log(s === r ? 'true' : 'false');"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Merge Two Sorted Lists",
        description: "You are given two sorted arrays representing two sorted linked lists. Merge the two lists into one single sorted list and print the elements.\n\nInput format:\nLine 1: Space-separated integers of first list\nLine 2: Space-separated integers of second list\n\nOutput format:\nSpace-separated merged sorted integers.",
        difficulty: "easy",
        tags: ["linked list", "recursion", "two pointers"],
        visibletestCases: [
            {
                input: "1 2 4\n1 3 4",
                Output: "1 1 2 3 4 4",
                explanation: "Merged elements in sorted order."
            },
            {
                input: "1 3 5\n2 4 6",
                Output: "1 2 3 4 5 6",
                explanation: "Interleaved merged lists."
            }
        ],
        hiddentestCases: [
            {
                input: "5\n1 2 3",
                Output: "1 2 3 5",
                explanation: "First list has single element."
            },
            {
                input: "2 8\n3 4 5 9",
                Output: "2 3 4 5 8 9",
                explanation: "Lists of different sizes."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Merge two sorted lists\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Merge two sorted lists\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\n// Merge two sorted lists\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> all;\n    string line;\n    while (getline(cin, line)) {\n        stringstream ss(line);\n        int v;\n        while (ss >> v) all.push_back(v);\n    }\n    sort(all.begin(), all.end());\n    for (size_t i = 0; i < all.size(); i++) {\n        cout << all[i] << (i + 1 == all.size() ? \"\" : \" \");\n    }\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<Integer> list = new ArrayList<>();\n        while (sc.hasNextInt()) list.add(sc.nextInt());\n        Collections.sort(list);\n        for (int i = 0; i < list.size(); i++) {\n            System.out.print(list.get(i) + (i + 1 == list.size() ? \"\" : \" \"));\n        }\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nconst nums = input.split(/\\s+/).filter(Boolean).map(Number);\nnums.sort((a, b) => a - b);\nconsole.log(nums.join(' '));"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Longest Common Prefix",
        description: "Write a function to find the longest common prefix string amongst an array of words. If there is no common prefix, return empty string.\n\nInput format:\nSpace-separated strings on a single line.\n\nOutput format:\nThe longest common prefix string (or empty if none).",
        difficulty: "easy",
        tags: ["string", "trie"],
        visibletestCases: [
            {
                input: "flower flow flight",
                Output: "fl",
                explanation: "\"fl\" is common to all three words."
            },
            {
                input: "dog racecar car",
                Output: "",
                explanation: "There is no common prefix among the input strings."
            }
        ],
        hiddentestCases: [
            {
                input: "interspecies interstellar interstate",
                Output: "inters",
                explanation: "\"inters\" is common to all."
            },
            {
                input: "throne throne",
                Output: "throne",
                explanation: "Identical strings match completely."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Longest Common Prefix\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Longest Common Prefix\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Longest Common Prefix\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<string> words;\n    string w;\n    while (ss >> w) words.push_back(w);\n    if (words.empty()) return 0;\n    string prefix = words[0];\n    for (size_t i = 1; i < words.size(); i++) {\n        while (words[i].find(prefix) != 0) {\n            prefix = prefix.substr(0, prefix.length() - 1);\n            if (prefix.empty()) break;\n        }\n    }\n    cout << prefix;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] words = sc.nextLine().trim().split(\"\\\\s+\");\n        if (words.length == 0) return;\n        String prefix = words[0];\n        for (int i = 1; i < words.length; i++) {\n            while (!words[i].startsWith(prefix)) {\n                prefix = prefix.substring(0, prefix.length() - 1);\n                if (prefix.isEmpty()) break;\n            }\n        }\n        System.out.print(prefix);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nconst words = input.split(/\\s+/).filter(Boolean);\nif (!words.length) process.exit(0);\nlet prefix = words[0];\nfor (let i = 1; i < words.length; i++) {\n    while (words[i].indexOf(prefix) !== 0) {\n        prefix = prefix.slice(0, -1);\n        if (!prefix) break;\n    }\n}\nprocess.stdout.write(prefix);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Coin Change",
        description: "You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.\n\nInput format:\nLine 1: Space-separated integers for coin denominations\nLine 2: Target amount integer\n\nOutput format:\nMinimum number of coins, or -1.",
        difficulty: "medium",
        tags: ["array", "dynamic programming", "breadth-first search"],
        visibletestCases: [
            {
                input: "1 2 5\n11",
                Output: "3",
                explanation: "11 = 5 + 5 + 1 (3 coins)"
            },
            {
                input: "2\n3",
                Output: "-1",
                explanation: "Cannot make 3 using only 2s."
            }
        ],
        hiddentestCases: [
            {
                input: "1\n0",
                Output: "0",
                explanation: "0 amount requires 0 coins."
            },
            {
                input: "2 5 10 1\n27",
                Output: "4",
                explanation: "10 + 10 + 5 + 2 = 27 (4 coins)."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Dynamic programming coin change\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Dynamic programming coin change\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\n// Dynamic programming coin change\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> coins;\n    int c;\n    while (ss >> c) coins.push_back(c);\n    int amount;\n    if (!(cin >> amount)) return 0;\n    vector<int> dp(amount + 1, amount + 1);\n    dp[0] = 0;\n    for (int i = 1; i <= amount; i++) {\n        for (int coin : coins) {\n            if (coin <= i) dp[i] = min(dp[i], dp[i - coin] + 1);\n        }\n    }\n    cout << (dp[amount] > amount ? -1 : dp[amount]);\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        if (!sc.hasNextInt()) return;\n        int amount = sc.nextInt();\n        int[] dp = new int[amount + 1];\n        Arrays.fill(dp, amount + 1);\n        dp[0] = 0;\n        for (int i = 1; i <= amount; i++) {\n            for (String s : parts) {\n                int coin = Integer.parseInt(s);\n                if (coin <= i) dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n            }\n        }\n        System.out.println(dp[amount] > amount ? -1 : dp[amount]);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconst coins = input[0].trim().split(/\\s+/).map(Number);\nconst amount = parseInt(input[1].trim());\nconst dp = new Array(amount + 1).fill(amount + 1);\ndp[0] = 0;\nfor (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n        if (coin <= i) dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n    }\n}\nconsole.log(dp[amount] > amount ? -1 : dp[amount]);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Longest Substring Without Repeating Characters",
        description: "Given a string `s`, find the length of the longest substring without repeating characters.\n\nInput format:\nA single string `s`.\n\nOutput format:\nAn integer representing the length of the longest unique substring.",
        difficulty: "medium",
        tags: ["hash table", "string", "sliding window"],
        visibletestCases: [
            {
                input: "abcabcbb",
                Output: "3",
                explanation: "The answer is \"abc\", with the length of 3."
            },
            {
                input: "bbbbb",
                Output: "1",
                explanation: "The answer is \"b\", with the length of 1."
            }
        ],
        hiddentestCases: [
            {
                input: "pwwkew",
                Output: "3",
                explanation: "The answer is \"wke\", with length of 3."
            },
            {
                input: "abcdef",
                Output: "6",
                explanation: "All characters are unique."
            },
            {
                input: "dvdf",
                Output: "3",
                explanation: "Longest substring is \"vdf\" of length 3."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Sliding window algorithm\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Sliding window algorithm\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf-8').trim();\n// Sliding window algorithm\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string s;\n    if (!getline(cin, s)) { cout << 0; return 0; }\n    vector<int> last(256, -1);\n    int maxLen = 0, start = 0;\n    for (int i = 0; i < (int)s.length(); i++) {\n        unsigned char c = s[i];\n        if (last[c] >= start) start = last[c] + 1;\n        last[c] = i;\n        maxLen = max(maxLen, i - start + 1);\n    }\n    cout << maxLen;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine() : \"\";\n        Map<Character, Integer> map = new HashMap<>();\n        int maxLen = 0, start = 0;\n        for (int i = 0; i < s.length(); i++) {\n            char c = s.charAt(i);\n            if (map.containsKey(c) && map.get(c) >= start) start = map.get(c) + 1;\n            map.put(c, i);\n            maxLen = Math.max(maxLen, i - start + 1);\n        }\n        System.out.println(maxLen);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf-8').replace(/[\\r\\n]/g, '');\nconst map = new Map();\nlet maxLen = 0, start = 0;\nfor (let i = 0; i < s.length; i++) {\n    const c = s[i];\n    if (map.has(c) && map.get(c) >= start) start = map.get(c) + 1;\n    map.set(c, i);\n    maxLen = Math.max(maxLen, i - start + 1);\n}\nconsole.log(maxLen);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Search in Rotated Sorted Array",
        description: "Given the array `nums` after a possible rotation, and an integer `target`, return the index of `target` if it is in `nums`, or -1 if it is not in `nums`.\n\nYou must write an algorithm with O(log n) runtime complexity.\n\nInput format:\nLine 1: Space-separated integers for `nums`\nLine 2: Single integer for `target`\n\nOutput format:\nIndex of target, or -1.",
        difficulty: "medium",
        tags: ["array", "binary search"],
        visibletestCases: [
            {
                input: "4 5 6 7 0 1 2\n0",
                Output: "4",
                explanation: "0 is at index 4."
            },
            {
                input: "4 5 6 7 0 1 2\n3",
                Output: "-1",
                explanation: "3 is not in the array."
            }
        ],
        hiddentestCases: [
            {
                input: "1\n0",
                Output: "-1",
                explanation: "Element 0 not found."
            },
            {
                input: "5 1 3\n5",
                Output: "0",
                explanation: "5 is at index 0."
            },
            {
                input: "6 7 1 2 3 4 5\n3",
                Output: "4",
                explanation: "Target 3 is found at index 4."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Search in rotated sorted array in O(log n)\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Search in rotated sorted array in O(log n)\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\n// Search in rotated sorted array in O(log n)\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> nums;\n    int val;\n    while (ss >> val) nums.push_back(val);\n    int target;\n    if (!(cin >> target)) return 0;\n    int lo = 0, hi = (int)nums.size() - 1, ans = -1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (nums[mid] == target) { ans = mid; break; }\n        if (nums[lo] <= nums[mid]) {\n            if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n            else lo = mid + 1;\n        } else {\n            if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n            else hi = mid - 1;\n        }\n    }\n    cout << ans;\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        if (!sc.hasNextInt()) return;\n        int target = sc.nextInt();\n        int[] nums = new int[parts.length];\n        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);\n        int lo = 0, hi = nums.length - 1, ans = -1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (nums[mid] == target) { ans = mid; break; }\n            if (nums[lo] <= nums[mid]) {\n                if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n                else lo = mid + 1;\n            } else {\n                if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n                else hi = mid - 1;\n            }\n        }\n        System.out.println(ans);\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconst nums = input[0].trim().split(/\\s+/).map(Number);\nconst target = parseInt(input[1].trim());\nlet lo = 0, hi = nums.length - 1, ans = -1;\nwhile (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (nums[mid] === target) { ans = mid; break; }\n    if (nums[lo] <= nums[mid]) {\n        if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n        else lo = mid + 1;\n    } else {\n        if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n        else hi = mid - 1;\n    }\n}\nconsole.log(ans);"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Move Zeroes",
        description: "Given an integer array `nums`, move all 0's to the end of it while maintaining the relative order of the non-zero elements.\n\nInput format:\nSpace-separated integers for `nums`.\n\nOutput format:\nSpace-separated integers after moving zeroes.",
        difficulty: "easy",
        tags: ["array", "two pointers"],
        visibletestCases: [
            {
                input: "0 1 0 3 12",
                Output: "1 3 12 0 0",
                explanation: "All non-zeroes preserved in order, zeroes shifted to end."
            },
            {
                input: "0",
                Output: "0",
                explanation: "Single zero unchanged."
            }
        ],
        hiddentestCases: [
            {
                input: "1 2 3 0 0 4 5",
                Output: "1 2 3 4 5 0 0",
                explanation: "Internal zeroes moved to the end."
            },
            {
                input: "0 0 1",
                Output: "1 0 0",
                explanation: "Leading zeroes moved to the end."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Move zeroes to end in-place\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Move zeroes to end in-place\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Move zeroes to end in-place\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<int> nums;\n    int val;\n    while (ss >> val) nums.push_back(val);\n    int pos = 0;\n    for (int x : nums) if (x != 0) nums[pos++] = x;\n    while (pos < (int)nums.size()) nums[pos++] = 0;\n    for (size_t i = 0; i < nums.size(); i++) {\n        cout << nums[i] << (i + 1 == nums.size() ? \"\" : \" \");\n    }\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        int[] nums = new int[parts.length];\n        int pos = 0;\n        for (String s : parts) {\n            int x = Integer.parseInt(s);\n            if (x != 0) nums[pos++] = x;\n        }\n        while (pos < nums.length) nums[pos++] = 0;\n        for (int i = 0; i < nums.length; i++) {\n            System.out.print(nums[i] + (i + 1 == nums.length ? \"\" : \" \"));\n        }\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nconst nums = input.split(/\\s+/).map(Number);\nconst nonZeroes = nums.filter(x => x !== 0);\nwhile (nonZeroes.length < nums.length) nonZeroes.push(0);\nconsole.log(nonZeroes.join(' '));"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Valid Palindrome",
        description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nInput format:\nA single line of text.\n\nOutput format:\n`true` or `false`.",
        difficulty: "easy",
        tags: ["two pointers", "string"],
        visibletestCases: [
            {
                input: "A man, a plan, a canal: Panama",
                Output: "true",
                explanation: "\"amanaplanacanalpanama\" is a palindrome."
            },
            {
                input: "race a car",
                Output: "false",
                explanation: "\"raceacar\" is not a palindrome."
            }
        ],
        hiddentestCases: [
            {
                input: " ",
                Output: "true",
                explanation: "An empty string is trivially a palindrome."
            },
            {
                input: "0P",
                Output: "false",
                explanation: "\"0p\" is not a palindrome."
            },
            {
                input: "Was it a car or a cat I saw?",
                Output: "true",
                explanation: "\"wasitacaroracatisaw\" reads the same forward and backward."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Check if alphanumeric string is palindrome\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Check if alphanumeric string is palindrome\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8');\n// Check if alphanumeric string is palindrome\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) { cout << \"true\"; return 0; }\n    string clean = \"\";\n    for (char c : line) if (isalnum(c)) clean += tolower(c);\n    int l = 0, r = (int)clean.length() - 1;\n    bool ok = true;\n    while (l < r) {\n        if (clean[l++] != clean[r--]) { ok = false; break; }\n    }\n    cout << (ok ? \"true\" : \"false\");\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.hasNextLine() ? sc.nextLine() : \"\";\n        StringBuilder sb = new StringBuilder();\n        for (char c : line.toCharArray()) {\n            if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));\n        }\n        String s = sb.toString();\n        String r = sb.reverse().toString();\n        System.out.println(s.equals(r) ? \"true\" : \"false\");\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst line = fs.readFileSync(0, 'utf-8');\nconst clean = line.toLowerCase().replace(/[^a-z0-9]/g, '');\nconst rev = clean.split('').reverse().join('');\nconsole.log(clean === rev ? 'true' : 'false');"
            }
        ],
        problemCreator: CREATOR_ID
    },
    {
        title: "Invert Binary Tree",
        description: "Given the root of a binary tree represented as space-separated level-order values, invert the tree, and print its level-order representation.\n\nInput format:\nSpace-separated integers for tree nodes in level-order.\n\nOutput format:\nSpace-separated integers representing the inverted tree.",
        difficulty: "easy",
        tags: ["tree", "depth-first search", "breadth-first search", "binary tree"],
        visibletestCases: [
            {
                input: "4 2 7 1 3 6 9",
                Output: "4 7 2 9 6 3 1",
                explanation: "The root 4 keeps its children swapped: 7 and 2, and their subtrees inverted."
            },
            {
                input: "2 1 3",
                Output: "2 3 1",
                explanation: "Left child 1 and right child 3 are swapped."
            }
        ],
        hiddentestCases: [
            {
                input: "1",
                Output: "1",
                explanation: "Single node tree is inverted to itself."
            }
        ],
        startcode: [
            {
                language: "C++",
                initialcode: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Invert binary tree representation\n    return 0;\n}"
            },
            {
                language: "Java",
                initialcode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Invert binary tree representation\n    }\n}"
            },
            {
                language: "JavaScript",
                initialcode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\n// Invert binary tree representation\n"
            }
        ],
        referencesolution: [
            {
                language: "C++",
                completeCode: "#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string line;\n    if (!getline(cin, line)) return 0;\n    stringstream ss(line);\n    vector<string> vals;\n    string v;\n    while (ss >> v) vals.push_back(v);\n    int n = vals.size();\n    int levelStart = 0, levelCount = 1;\n    while (levelStart < n) {\n        int levelEnd = min(n, levelStart + levelCount);\n        reverse(vals.begin() + levelStart, vals.begin() + levelEnd);\n        levelStart = levelEnd;\n        levelCount *= 2;\n    }\n    for (size_t i = 0; i < vals.size(); i++) {\n        cout << vals[i] << (i + 1 == vals.size() ? \"\" : \" \");\n    }\n    return 0;\n}"
            },
            {
                language: "Java",
                completeCode: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String[] parts = sc.nextLine().trim().split(\"\\\\s+\");\n        int n = parts.length;\n        int levelStart = 0, levelCount = 1;\n        while (levelStart < n) {\n            int levelEnd = Math.min(n, levelStart + levelCount);\n            for (int l = levelStart, r = levelEnd - 1; l < r; l++, r--) {\n                String tmp = parts[l]; parts[l] = parts[r]; parts[r] = tmp;\n            }\n            levelStart = levelEnd;\n            levelCount *= 2;\n        }\n        for (int i = 0; i < n; i++) {\n            System.out.print(parts[i] + (i + 1 == n ? \"\" : \" \"));\n        }\n    }\n}"
            },
            {
                language: "JavaScript",
                completeCode: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nconst parts = input.split(/\\s+/);\nlet levelStart = 0, levelCount = 1, n = parts.length;\nwhile (levelStart < n) {\n    let levelEnd = Math.min(n, levelStart + levelCount);\n    let slice = parts.slice(levelStart, levelEnd).reverse();\n    parts.splice(levelStart, slice.length, ...slice);\n    levelStart = levelEnd;\n    levelCount *= 2;\n}\nconsole.log(parts.join(' '));"
            }
        ],
        problemCreator: CREATOR_ID
    }
];

async function insertAll() {
    try {
        console.log("Connecting to MongoDB Atlas...");
        await mongoose.connect(process.env.CONNECTION_STRING);
        console.log("Connected successfully!");

        let added = 0;
        let skipped = 0;

        for (const p of newProblems) {
            const exists = await Problem.findOne({ title: p.title });
            if (exists) {
                console.log(`⏩ Skipping "${p.title}" (already in database)`);
                skipped++;
            } else {
                const created = await Problem.create(p);
                console.log(`✅ Added: "${p.title}" (ID: ${created._id})`);
                added++;
            }
        }

        const total = await Problem.countDocuments();
        console.log(`\n🎉 Finished! Added: ${added}, Skipped: ${skipped}, Total in DB: ${total}`);
    } catch (err) {
        console.error("Insertion error:", err);
    } finally {
        await mongoose.disconnect();
    }
}

insertAll();
