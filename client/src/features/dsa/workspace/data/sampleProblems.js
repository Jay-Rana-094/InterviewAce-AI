const sampleProblems = {
  // ==========================================
  // ARRAYS (1 - 11)
  // ==========================================
  1: {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    topic: "Arrays",
    companies: ["Google", "Amazon", "Apple"],
    tags: ["Array", "Hash Table"],
    description: "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2,7,11,15]\ntarget = 9",
        output: "[0,1]",
        explanation: "nums[0] + nums[1] = 9",
      },
    ],
    constraints: [
      "2 ≤ nums.length ≤ 10⁴",
      "-10⁹ ≤ nums[i] ≤ 10⁹",
      "-10⁹ ≤ target ≤ 10⁹",
      "Only one valid answer exists.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}`,
      python: `class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        `,
      javascript: `var twoSum = function(nums, target) {\n    \n};`,
    },
  },
  2: {
    id: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Microsoft", "Meta"],
    tags: ["Array", "Sorting"],
    description: "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation: "Since intervals [1,3] and [2,6] overlap, merge them into [1,6].",
      },
    ],
    constraints: [
      "1 ≤ intervals.length ≤ 10⁴",
      "intervals[i].length == 2",
      "0 ≤ starti ≤ endi ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[][] merge(int[][] intervals) {\n        \n    }\n}`,
      python: `class Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        `,
      javascript: `var merge = function(intervals) {\n    \n};`,
    },
  },
  3: {
    id: "product-of-array-except-self",
    title: "Product of Array Except Self",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Amazon", "Apple"],
    tags: ["Array", "Prefix Sum"],
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. You must write an algorithm that runs in O(n) time and without using the division operation.",
    examples: [
      {
        input: "nums = [1,2,3,4]",
        output: "[24,12,8,6]",
        explanation: "The product of all elements except elements at index 0 is 2*3*4 = 24.",
      },
    ],
    constraints: [
      "2 ≤ nums.length ≤ 10⁵",
      "-30 ≤ nums[i] ≤ 30",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> productExceptSelf(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def productExceptSelf(self, nums: List[int]) -> List[int]:\n        `,
      javascript: `var productExceptSelf = function(nums) {\n    \n};`,
    },
  },
  4: {
    id: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Amazon", "Adobe"],
    tags: ["Array", "Two Pointers", "Greedy"],
    description: "You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.",
    examples: [
      {
        input: "height = [1,8,6,2,5,4,8,3,7]",
        output: "49",
        explanation: "The max area is obtained between index 1 and index 8 with max water = 7 * (8 - 1) = 49.",
      },
    ],
    constraints: [
      "n == height.length",
      "2 ≤ n ≤ 10⁵",
      "0 ≤ height[i] ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        \n    }\n};`,
      java: `class Solution {\n    public int maxArea(int[] height) {\n        \n    }\n}`,
      python: `class Solution:\n    def maxArea(self, height: List[int]) -> int:\n        `,
      javascript: `var maxArea = function(height) {\n    \n};`,
    },
  },
  5: {
    id: "3sum",
    title: "3Sum",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Meta", "Uber"],
    tags: ["Array", "Two Pointers", "Sorting"],
    description: "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0. Notice that the solution set must not contain duplicate triplets.",
    examples: [
      {
        input: "nums = [-1,0,1,2,-1,-4]",
        output: "[[-1,-1,2],[-1,0,1]]",
        explanation: "Distinct triplets summing to 0 are collected.",
      },
    ],
    constraints: [
      "3 ≤ nums.length ≤ 3000",
      "-10⁵ ≤ nums[i] ≤ 10⁵",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def threeSum(self, nums: List[int]) -> List[List[int]]:\n        `,
      javascript: `var threeSum = function(nums) {\n    \n};`,
    },
  },
  6: {
    id: "next-permutation",
    title: "Next Permutation",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Meta"],
    tags: ["Array", "Two Pointers"],
    description: "A permutation of an array of integers is an arrangement of its members into a sequence or linear order. Rearrange numbers into the lexicographically next greater permutation of numbers. If such an arrangement is not possible, the array must be rearranged as the lowest possible order.",
    examples: [
      {
        input: "nums = [1,2,3]",
        output: "[1,3,2]",
        explanation: "The next lexicographically higher configuration of numbers is [1,3,2].",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 100",
      "0 ≤ nums[i] ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    void nextPermutation(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public void nextPermutation(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def nextPermutation(self, nums: List[int]) -> None:\n        `,
      javascript: `var nextPermutation = function(nums) {\n    \n};`,
    },
  },
  7: {
    id: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    topic: "Arrays",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Array", "Dynamic Programming"],
    description: "You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve.",
    examples: [
      {
        input: "prices = [7,1,5,3,6,4]",
        output: "5",
        explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.",
      },
    ],
    constraints: [
      "1 ≤ prices.length ≤ 10⁵",
      "0 ≤ prices[i] ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        \n    }\n};`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        \n    }\n}`,
      python: `class Solution:\n    def maxProfit(self, prices: List[int]) -> int:\n        `,
      javascript: `var maxProfit = function(prices) {\n    \n};`,
    },
  },
  8: {
    id: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Meta"],
    tags: ["Array", "Hash Table", "Prefix Sum"],
    description: "Given an array of integers nums and an integer k, return the total number of subarrays whose sum equals to k. A subarray is a contiguous non-empty sequence of elements within an array.",
    examples: [
      {
        input: "nums = [1,1,1]\nk = 2",
        output: "2",
        explanation: "The subarrays [1,1] from index 0 to 1, and index 1 to 2 sum up to 2.",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 2 * 10⁴",
      "-1000 ≤ nums[i] ≤ 1000",
      "-10⁷ ≤ k ≤ 10⁷",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int subarraySum(vector<int>& nums, int k) {\n        \n    }\n};`,
      java: `class Solution {\n    public int subarraySum(int[] nums, int k) {\n        \n    }\n}`,
      python: `class Solution:\n    def subarraySum(self, nums: List[int], k: int) -> int:\n        `,
      javascript: `var subarraySum = function(nums, k) {\n    \n};`,
    },
  },
  9: {
    id: "rotate-image",
    title: "Rotate Image",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Array", "Math", "Matrix"],
    description: "You are given an n x n 2D matrix representing an image, rotate the image by 90 degrees (clockwise). You have to rotate the image in-place, which means you have to modify the input 2D matrix directly. DO NOT allocate another 2D matrix.",
    examples: [
      {
        input: "matrix = [[1,2,3],[4,5,6],[7,8,9]]",
        output: "[[7,4,1],[8,5,2],[9,6,3]]",
        explanation: "The matrix is rotated clockwise step-by-step.",
      },
    ],
    constraints: [
      "n == matrix.length == matrix[i].length",
      "1 ≤ n ≤ 20",
      "-1000 ≤ matrix[i][j] ≤ 1000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    void rotate(vector<vector<int>>& matrix) {\n        \n    }\n};`,
      java: `class Solution {\n    public void rotate(int[][] matrix) {\n        \n    }\n}`,
      python: `class Solution:\n    def rotate(self, matrix: List[List[int]]) -> None:\n        `,
      javascript: `var rotate = function(matrix) {\n    \n};`,
    },
  },
  10: {
    id: "first-missing-positive",
    title: "First Missing Positive",
    difficulty: "Hard",
    topic: "Arrays",
    companies: ["Google", "Microsoft"],
    tags: ["Array", "Hash Table"],
    description: "Given an unsorted integer array nums. Return the smallest positive integer that is not present in nums. You must implement an algorithm that runs in O(n) time and uses O(1) auxiliary space.",
    examples: [
      {
        input: "nums = [1,2,0]",
        output: "3",
        explanation: "1 and 2 are present, making 3 the smallest positive missing number.",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 10⁵",
      "-2³¹ ≤ nums[i] ≤ 2³¹ - 1",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int firstMissingPositive(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public int firstMissingPositive(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def firstMissingPositive(self, nums: List[int]) -> int:\n        `,
      javascript: `var firstMissingPositive = function(nums) {\n    \n};`,
    },
  },
  11: {
    id: "find-minimum-in-rotated-sorted-array",
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium",
    topic: "Arrays",
    companies: ["Google", "Amazon"],
    tags: ["Array", "Binary Search"],
    description: "Suppose an array of length n sorted in ascending order is rotated between 1 and n times. Given the sorted rotated array nums of unique elements, return the minimum element of this array. You must write an algorithm that runs in O(log n) time.",
    examples: [
      {
        input: "nums = [3,4,5,1,2]",
        output: "1",
        explanation: "The original array was [1,2,3,4,5] rotated 3 times.",
      },
    ],
    constraints: [
      "n == nums.length",
      "1 ≤ n ≤ 5000",
      "-5000 ≤ nums[i] ≤ 5000",
      "All the integers of nums are unique.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int findMin(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public int findMin(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def findMin(self, nums: List[int]) -> int:\n        `,
      javascript: `var findMin = function(nums) {\n    \n};`,
    },
  },

  // ==========================================
  // STRINGS (12 - 20)
  // ==========================================
  12: {
    id: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Amazon", "Bloomberg"],
    tags: ["Hash Table", "String", "Sliding Window"],
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.',
      },
    ],
    constraints: [
      "0 ≤ s.length ≤ 5 * 10⁴",
      "s consists of English letters, digits, symbols and spaces.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        `,
      javascript: `var lengthOfLongestSubstring = function(s) {\n    \n};`,
    },
  },
  13: {
    id: "minimum-window-substring",
    title: "Minimum Window Substring",
    difficulty: "Hard",
    topic: "Strings",
    companies: ["Google", "Airbnb", "Meta"],
    tags: ["Hash Table", "String", "Sliding Window"],
    description: "Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string.",
    examples: [
      {
        input: 's = "ADOBECODEBANC", t = "ABC"',
        output: '"BANC"',
        explanation: 'The minimum window substring "BANC" includes \'A\', \'B\', and \'C\' from string t.',
      },
    ],
    constraints: [
      "m == s.length, n == t.length",
      "1 ≤ m, n ≤ 10⁵",
      "s and t consist of uppercase and lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string minWindow(string s, string t) {\n        \n    }\n};`,
      java: `class Solution {\n    public String minWindow(String s, String t) {\n        \n    }\n}`,
      python: `class Solution:\n    def minWindow(self, s: str, t: str) -> str:\n        `,
      javascript: `var minWindow = function(s, t) {\n    \n};`,
    },
  },
  14: {
    id: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Amazon", "Salesforce"],
    tags: ["Array", "Hash Table", "String", "Sorting"],
    description: "Given an array of strings strs, group the anagrams together. You can return the answer in any order. An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase.",
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
        explanation: "Words with exactly identical character compositions are aggregated together.",
      },
    ],
    constraints: [
      "1 ≤ strs.length ≤ 10⁴",
      "0 ≤ strs[i].length ≤ 100",
      "strs[i] consists of lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        \n    }\n};`,
      java: `class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        \n    }\n}`,
      python: `class Solution:\n    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:\n        `,
      javascript: `var groupAnagrams = function(strs) {\n    \n};`,
    },
  },
  15: {
    id: "longest-palindromic-substring",
    title: "Longest Palindromic Substring",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["String", "Dynamic Programming"],
    description: "Given a string s, return the longest palindromic substring in s.",
    examples: [
      {
        input: 's = "babad"',
        output: '"bab"',
        explanation: '"aba" is also a valid answer.',
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 1000",
      "s consists of only digits and English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string longestPalindrome(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public String longestPalindrome(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def longestPalindrome(self, s: str) -> str:\n        `,
      javascript: `var longestPalindrome = function(s) {\n    \n};`,
    },
  },
  16: {
    id: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "Easy",
    topic: "Strings",
    companies: ["Google", "Meta", "Microsoft"],
    tags: ["Two Pointers", "String"],
    description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.",
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: "true",
        explanation: '"amanaplanacanalpanama" is a palindrome.',
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 2 * 10⁵",
      "s consists only of printable ASCII characters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool isPalindrome(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isPalindrome(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def isPalindrome(self, s: str) -> bool:\n        `,
      javascript: `var isPalindrome = function(s) {\n    \n};`,
    },
  },
  17: {
    id: "string-to-integer-atoi",
    title: "String to Integer (atoi)",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Amazon", "Bloomberg"],
    tags: ["String"],
    description: "Implement the myAtoi(string s) function, which converts a string to a 32-bit signed integer. Whitespace is skipped, an optional sign prefix is checked, and digits are converted while handling overflow constraints.",
    examples: [
      {
        input: 's = "   -42"',
        output: "-42",
        explanation: "The first non-whitespace character is '-', which is the minus sign. Then digits are read.",
      },
    ],
    constraints: [
      "0 ≤ s.length ≤ 200",
      "s consists of English letters, digits, ' ', '+', '-', and '.'.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int myAtoi(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public int myAtoi(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def myAtoi(self, s: str) -> int:\n        `,
      javascript: `var myAtoi = function(s) {\n    \n};`,
    },
  },
  18: {
    id: "find-all-anagrams-in-a-string",
    title: "Find All Anagrams in a String",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Amazon"],
    tags: ["Hash Table", "String", "Sliding Window"],
    description: "Given two strings s and p, return an array of all the start indices of p's anagrams in s. You may return the answer in any order.",
    examples: [
      {
        input: 's = "cbaebabacd", p = "abc"',
        output: "[0,6]",
        explanation: "The substring with start index = 0 is 'cba', which is an anagram of 'abc'. The substring with start index = 6 is 'bac', which is also an anagram.",
      },
    ],
    constraints: [
      "1 ≤ s.length, p.length ≤ 3 * 10⁴",
      "s and p consist of lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> findAnagrams(string s, string p) {\n        \n    }\n};`,
      java: `class Solution {\n    public List<Integer> findAnagrams(String s, String p) {\n        \n    }\n}`,
      python: `class Solution:\n    def findAnagrams(self, s: str, p: str) -> List[int]:\n        `,
      javascript: `var findAnagrams = function(s, p) {\n    \n};`,
    },
  },
  19: {
    id: "decode-string",
    title: "Decode String",
    difficulty: "Medium",
    topic: "Strings",
    companies: ["Google", "Bloomberg", "Netflix"],
    tags: ["String", "Stack", "Recursion"],
    description: "Given an encoded string, return its decoded string. The encoding rule is: k[encoded_string], where the encoded_string inside the square brackets is being repeated exactly k times. You may assume that the input string is always valid.",
    examples: [
      {
        input: 's = "3[a]2[bc]"',
        output: '"aaabcbc"',
        explanation: "3 'a's followed by 2 'bc' strings.",
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 30",
      "s consists of lowercase English letters, digits, and square brackets '[]'.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string decodeString(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public String decodeString(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def decodeString(self, s: str) -> str:\n        `,
      javascript: `var decodeString = function(s) {\n    \n};`,
    },
  },
  20: {
    id: "longest-common-prefix",
    title: "Longest Common Prefix",
    difficulty: "Easy",
    topic: "Strings",
    companies: ["Google", "Amazon"],
    tags: ["String", "Trie"],
    description: "Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string.",
    examples: [
      {
        input: 'strs = ["flower","flow","flight"]',
        output: '"fl"',
        explanation: "The characters 'f' and 'l' are prefixed uniformly across all items.",
      },
    ],
    constraints: [
      "1 ≤ strs.length ≤ 200",
      "0 ≤ strs[i].length ≤ 200",
      "strs[i] consists of only lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string longestCommonPrefix(vector<string>& strs) {\n        \n    }\n};`,
      java: `class Solution {\n    public String longestCommonPrefix(String[] strs) {\n        \n    }\n}`,
      python: `class Solution:\n    def longestCommonPrefix(self, strs: List[str]) -> str:\n        `,
      javascript: `var longestCommonPrefix = function(strs) {\n    \n};`,
    },
  },

  // ==========================================
  // LINKED LIST (21 - 29)
  // ==========================================
  21: {
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    difficulty: "Easy",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Adobe"],
    tags: ["Linked List", "Recursion"],
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
    examples: [
      {
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]",
        explanation: "The pointers are flipped completely.",
      },
    ],
    constraints: [
      "The number of nodes in the list is the range [0, 5000].",
      "-5000 ≤ Node.val ≤ 5000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        \n    }\n};`,
      java: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        \n    }\n}`,
      python: `class Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        `,
      javascript: `var reverseList = function(head) {\n    \n};`,
    },
  },
  22: {
    id: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Linked List", "Recursion"],
    description: "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.",
    examples: [
      {
        input: "list1 = [1,2,4], list2 = [1,3,4]",
        output: "[1,1,2,3,4,4]",
        explanation: "Nodes are sequentially merged.",
      },
    ],
    constraints: [
      "The number of nodes in both lists is in the range [0, 50].",
      "-100 ≤ Node.val ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        \n    }\n};`,
      java: `class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        \n    }\n}`,
      python: `class Solution:\n    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:\n        `,
      javascript: `var mergeTwoLists = function(list1, list2) {\n    \n};`,
    },
  },
  23: {
    id: "linked-list-cycle",
    title: "Linked List Cycle",
    difficulty: "Easy",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Linked List", "Hash Table", "Two Pointers"],
    description: "Given head, the head of a linked list, determine if the linked list has a cycle in it. There is a cycle in a linked list if there is some node in the list that can be reached again by continuously following the next pointer.",
    examples: [
      {
        input: "head = [3,2,0,-4], pos = 1",
        output: "true",
        explanation: "There is a cycle in the linked list, where the tail connects to the 1st node (0-indexed).",
      },
    ],
    constraints: [
      "The number of nodes in the list is in the range [0, 10⁴].",
      "-10⁵ ≤ Node.val ≤ 10⁵",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool hasCycle(ListNode *head) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean hasCycle(ListNode head) {\n        \n    }\n}`,
      python: `class Solution:\n    def hasCycle(self, head: Optional[ListNode]) -> bool:\n        `,
      javascript: `var hasCycle = function(head) {\n    \n};`,
    },
  },
  24: {
    id: "merge-k-sorted-lists",
    title: "Merge k Sorted Lists",
    difficulty: "Hard",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["Linked List", "Divide and Conquer", "Heap (Priority Queue)", "Merge Sort"],
    description: "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.",
    examples: [
      {
        input: "lists = [[1,4,5],[1,3,4],[2,6]]",
        output: "[1,1,2,3,4,4,5,6]",
        explanation: "The lists are integrated efficiently using a priority queue.",
      },
    ],
    constraints: [
      "k == lists.length",
      "0 ≤ k ≤ 10⁴",
      "0 ≤ lists[i].length ≤ 500",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        \n    }\n};`,
      java: `class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        \n    }\n}`,
      python: `class Solution:\n    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:\n        `,
      javascript: `var mergeKLists = function(lists) {\n    \n};`,
    },
  },
  25: {
    id: "remove-nth-node-from-end-of-list",
    title: "Remove Nth Node From End of List",
    difficulty: "Medium",
    topic: "Linked List",
    companies: ["Google", "Amazon"],
    tags: ["Linked List", "Two Pointers"],
    description: "Given the head of a linked list, remove the nth node from the end of the list and return its head.",
    examples: [
      {
        input: "head = [1,2,3,4,5], n = 2",
        output: "[1,2,3,5]",
        explanation: "The second node from the end (4) is excised.",
      },
    ],
    constraints: [
      "The number of nodes in the list is sz.",
      "1 ≤ sz ≤ 30",
      "0 ≤ Node.val ≤ 100",
      "1 ≤ n ≤ sz",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    ListNode* removeNthFromEnd(ListNode* head, int n) {\n        \n    }\n};`,
      java: `class Solution {\n    public ListNode removeNthFromEnd(ListNode head, int n) {\n        \n    }\n}`,
      python: `class Solution:\n    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:\n        `,
      javascript: `var removeNthFromEnd = function(head, n) {\n    \n};`,
    },
  },
  26: {
    id: "copy-list-with-random-pointer",
    title: "Copy List with Random Pointer",
    difficulty: "Medium",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Hash Table", "Linked List"],
    description: "A linked list of length n is given such that each node contains an additional random pointer, which could point to any node in the list, or null. Construct a deep copy of the list.",
    examples: [
      {
        input: "head = [[7,null],[13,0],[11,4],[10,2],[1,0]]",
        output: "[[7,null],[13,0],[11,4],[10,2],[1,0]]",
        explanation: "Deep copy mimics all values and correct random connections.",
      },
    ],
    constraints: [
      "0 ≤ n ≤ 1000",
      "-10⁴ ≤ Node.val ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    Node* copyRandomList(Node* head) {\n        \n    }\n};`,
      java: `class Solution {\n    public Node copyRandomList(Node head) {\n        \n    }\n}`,
      python: `class Solution:\n    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':\n        `,
      javascript: `var copyRandomList = function(head) {\n    \n};`,
    },
  },
  27: {
    id: "add-two-numbers",
    title: "Add Two Numbers",
    difficulty: "Medium",
    topic: "Linked List",
    companies: ["Google", "Amazon", "Bloomberg"],
    tags: ["Linked List", "Math"],
    description: "You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.",
    examples: [
      {
        input: "l1 = [2,4,3], l2 = [5,6,4]",
        output: "[7,0,8]",
        explanation: "342 + 465 = 807.",
      },
    ],
    constraints: [
      "The number of nodes in each linked list is in the range [1, 100].",
      "0 ≤ Node.val ≤ 9",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {\n        \n    }\n};`,
      java: `class Solution {\n    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {\n        \n    }\n}`,
      python: `class Solution:\n    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:\n        `,
      javascript: `var addTwoNumbers = function(l1, l2) {\n    \n};`,
    },
  },
  28: {
    id: "palindrome-linked-list",
    title: "Palindrome Linked List",
    difficulty: "Easy",
    topic: "Linked List",
    companies: ["Google", "Amazon"],
    tags: ["Linked List", "Two Pointers", "Stack", "Recursion"],
    description: "Given the head of a singly linked list, return true if it is a palindrome or false otherwise.",
    examples: [
      {
        input: "head = [1,2,2,1]",
        output: "true",
        explanation: "Reading left to right or right to left outputs the identical structure.",
      },
    ],
    constraints: [
      "The number of nodes in the list is in the range [1, 10⁵].",
      "0 ≤ Node.val ≤ 9",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool isPalindrome(ListNode* head) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isPalindrome(ListNode head) {\n        \n    }\n}`,
      python: `class Solution:\n    def isPalindrome(self, head: Optional[ListNode]) -> bool:\n        `,
      javascript: `var isPalindrome = function(head) {\n    \n};`,
    },
  },
  29: {
    id: "reorder-list",
    title: "Reorder List",
    difficulty: "Medium",
    topic: "Linked List",
    companies: ["Google", "Amazon"],
    tags: ["Linked List", "Two Pointers", "Stack", "Recursion"],
    description: "You are given the head of a singly linked list. Reorder the list to follow the pattern: L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → ...",
    examples: [
      {
        input: "head = [1,2,3,4]",
        output: "[1,4,2,3]",
        explanation: "The list nodes are interleaved from the start and end alternatively.",
      },
    ],
    constraints: [
      "The number of nodes in the list is in the range [1, 5 * 10⁴].",
      "1 ≤ Node.val ≤ 1000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    void reorderList(ListNode* head) {\n        \n    }\n};`,
      java: `class Solution {\n    public void reorderList(ListNode head) {\n        \n    }\n}`,
      python: `class Solution:\n    def reorderList(self, head: Optional[ListNode]) -> None:\n        `,
      javascript: `var reorderList = function(head) {\n    \n};`,
    },
  },

  // ==========================================
  // STACK (30 - 37)
  // ==========================================
  30: {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "Stack",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["String", "Stack"],
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    examples: [
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation: "Brackets close sequentially in matching pairs.",
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 10⁴",
      "s consists of parentheses only.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isValid(String s) {\n        \n    }\n}`,
      python: `class Solution:\n    def isValid(self, s: str) -> bool:\n        `,
      javascript: `var isValid = function(s) {\n    \n};`,
    },
  },
  31: {
    id: "min-stack",
    title: "Min Stack",
    difficulty: "Easy",
    topic: "Stack",
    companies: ["Google", "Amazon", "Bloomberg"],
    tags: ["Stack", "Design"],
    description: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.",
    examples: [
      {
        input: '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]',
        output: "[null,null,null,null,-3,null,0,-2]",
        explanation: "getMin retrieves the lowest stacked value at that state in O(1).",
      },
    ],
    constraints: [
      "-2³¹ ≤ val ≤ 2³¹ - 1",
      "Methods pop, top and getMin will always be called on non-empty stacks.",
    ],
    starterCode: {
      cpp: `class MinStack {\npublic:\n    MinStack() {}\n    void push(int val) {}\n    void pop() {}\n    int top() {}\n    int getMin() {}\n};`,
      java: `class MinStack {\n    public MinStack() {}\n    public void push(int val) {}\n    public void pop() {}\n    public int top() {}\n    public int getMin() {}\n}`,
      python: `class MinStack:\n    def __init__(self):\n        \n    def push(self, val: int) -> None:\n        \n    def pop(self) -> None:\n        \n    def top(self) -> int:\n        \n    def getMin(self) -> int:\n        `,
      javascript: `var MinStack = function() {};\nMinStack.prototype.push = function(val) {};\nMinStack.prototype.pop = function() {};\nMinStack.prototype.top = function() {};\nMinStack.prototype.getMin = function() {};`,
    },
  },
  32: {
    id: "evaluate-reverse-polish-notation",
    title: "Evaluate Reverse Polish Notation",
    difficulty: "Medium",
    topic: "Stack",
    companies: ["Google", "LinkedIn"],
    tags: ["Array", "String", "Stack"],
    description: "Evaluate the value of an arithmetic expression in Reverse Polish Notation. Valid operators are +, -, *, and /. Each operand may be an integer or another expression.",
    examples: [
      {
        input: 'tokens = ["2","1","+","3","*"]',
        output: "9",
        explanation: "((2 + 1) * 3) = 9",
      },
    ],
    constraints: [
      "1 ≤ tokens.length ≤ 10⁴",
      "tokens[i] is either an operator or an integer in the range [-200, 200].",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int evalRPN(vector<string>& tokens) {\n        \n    }\n};`,
      java: `class Solution {\n    public int evalRPN(String[] tokens) {\n        \n    }\n}`,
      python: `class Solution:\n    def evalRPN(self, tokens: List[str]) -> int:\n        `,
      javascript: `var evalRPN = function(tokens) {\n    \n};`,
    },
  },
  33: {
    id: "daily-temperatures",
    title: "Daily Temperatures",
    difficulty: "Medium",
    topic: "Stack",
    companies: ["Google", "Amazon"],
    tags: ["Array", "Stack", "Monotonic Stack"],
    description: "Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature.",
    examples: [
      {
        input: "temperatures = [73,74,75,71,69,72,76,73]",
        output: "[1,1,4,2,1,1,0,0]",
        explanation: "For index 2 (75), the next warmer temperature is index 6 (76), which is 4 days away.",
      },
    ],
    constraints: [
      "1 ≤ temperatures.length ≤ 10⁵",
      "30 ≤ temperatures[i] ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n        \n    }\n}`,
      python: `class Solution:\n    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:\n        `,
      javascript: `var dailyTemperatures = function(temperatures) {\n    \n};`,
    },
  },
  34: {
    id: "largest-rectangle-in-histogram",
    title: "Largest Rectangle in Histogram",
    difficulty: "Hard",
    topic: "Stack",
    companies: ["Google", "Amazon"],
    tags: ["Array", "Stack", "Monotonic Stack"],
    description: "Given an array of integers heights representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.",
    examples: [
      {
        input: "heights = [2,1,5,6,2,3]",
        output: "10",
        explanation: "The largest rectangle is formed by bars 5 and 6 with an area = 5 * 2 = 10.",
      },
    ],
    constraints: [
      "1 ≤ heights.length ≤ 10⁵",
      "0 ≤ heights[i] ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int largestRectangleArea(vector<int>& heights) {\n        \n    }\n};`,
      java: `class Solution {\n    public int largestRectangleArea(int[] heights) {\n        \n    }\n}`,
      python: `class Solution:\n    def largestRectangleArea(self, heights: List[int]) -> int:\n        `,
      javascript: `var largestRectangleArea = function(heights) {\n    \n};`,
    },
  },
  35: {
    id: "implement-queue-using-stacks",
    title: "Implement Queue using Stacks",
    difficulty: "Easy",
    topic: "Stack",
    companies: ["Google", "Microsoft"],
    tags: ["Stack", "Design", "Queue"],
    description: "Implement a first in first out (FIFO) queue using only two stacks. The implemented queue should support all the functions of a normal queue (push, peek, pop, and empty).",
    examples: [
      {
        input: '["MyQueue","push","push","peek","pop","empty"]\n[[],[1],[2],[],[],[]]',
        output: "[null,null,null,1,1,false]",
        explanation: "Amortized FIFO operation using double stacking structures.",
      },
    ],
    constraints: [
      "1 ≤ x ≤ 9",
      "At most 100 calls will be made to push, pop, peek, and empty.",
    ],
    starterCode: {
      cpp: `class MyQueue {\npublic:\n    MyQueue() {}\n    void push(int x) {}\n    int pop() {}\n    int peek() {}\n    bool empty() {}\n};`,
      java: `class MyQueue {\n    public MyQueue() {}\n    public void push(int x) {}\n    public int pop() {}\n    public int peek() {}\n    public boolean empty() {}\n}`,
      python: `class MyQueue:\n    def __init__(self):\n        \n    def push(self, x: int) -> None:\n        \n    def pop(self) -> int:\n        \n    def peek(self) -> int:\n        \n    def empty(self) -> bool:\n        `,
      javascript: `var MyQueue = function() {};\nMyQueue.prototype.push = function(x) {};\nMyQueue.prototype.pop = function() {};\nMyQueue.prototype.peek = function() {};\nMyQueue.prototype.empty = function() {};`,
    },
  },
  36: {
    id: "remove-all-adjacent-duplicates-in-string-ii",
    title: "Remove All Adjacent Duplicates in String II",
    difficulty: "Medium",
    topic: "Stack",
    companies: ["Google", "Bloomberg"],
    tags: ["String", "Stack"],
    description: "You are given a string s and an integer k, a k duplicate removal consists of choosing k adjacent and equal characters from s and removing them, causing the left and the right side of the deleted substring to concatenate together.",
    examples: [
      {
        input: 's = "deeedbbcccbdaa", k = 3',
        output: '"aa"',
        explanation: "First delete 'eee' -> 'ddbbcccbdaa', then delete 'ccc' -> 'ddbbbdaa', then delete 'bbb' -> 'dddaa', then 'ddd' -> 'aa'.",
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 10⁵",
      "2 ≤ k ≤ 10⁴",
      "s consists of lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string removeDuplicates(string s, int k) {\n        \n    }\n};`,
      java: `class Solution {\n    public String removeDuplicates(String s, int k) {\n        \n    }\n}`,
      python: `class Solution:\n    def removeDuplicates(self, s: str, k: int) -> str:\n        `,
      javascript: `var removeDuplicates = function(s, k) {\n    \n};`,
    },
  },
  37: {
    id: "online-stock-span",
    title: "Online Stock Span",
    difficulty: "Medium",
    topic: "Stack",
    companies: ["Google", "Amazon"],
    tags: ["Stack", "Design", "Monotonic Stack", "Data Stream"],
    description: "Design an algorithm that collects daily price quotes for some stock and returns the span of that stock's price for the current day. The span of the stock's price in one day is the maximum number of consecutive days for which the stock price was less than or equal to the price of that day.",
    examples: [
      {
        input: '["StockSpanner","next","next","next","next","next"]\n[[],[100],[80],[60],[70],[75]]',
        output: "[null,1,1,1,2,4]",
        explanation: "For the price 75, the span is 4 because there were 4 consecutive days with price ≤ 75.",
      },
    ],
    constraints: [
      "1 ≤ price ≤ 10⁵",
      "At most 10⁴ calls will be made to next.",
    ],
    starterCode: {
      cpp: `class StockSpanner {\npublic:\n    StockSpanner() {}\n    int next(int price) {}\n};`,
      java: `class StockSpanner {\n    public StockSpanner() {}\n    public int next(int price) {}\n}`,
      python: `class StockSpanner:\n    def __init__(self):\n        \n    def next(self, price: int) -> int:\n        `,
      javascript: `var StockSpanner = function() {};\nStockSpanner.prototype.next = function(price) {};`,
    },
  },

  // ==========================================
  // QUEUE (38 - 44)
  // ==========================================
  38: {
    id: "implement-stack-using-queues",
    title: "Implement Stack using Queues",
    difficulty: "Easy",
    topic: "Queue",
    companies: ["Google", "Amazon"],
    tags: ["Stack", "Design", "Queue"],
    description: "Implement a last-in-first-out (LIFO) stack using only two queues. The implemented stack should support all the functions of a normal stack (push, top, pop, and empty).",
    examples: [
      {
        input: '["MyStack","push","push","top","pop","empty"]\n[[],[1],[2],[],[],[]]',
        output: "[null,null,null,2,2,false]",
        explanation: "Element order is manipulated linearly to match LIFO retrieval via a cyclic queue approach.",
      },
    ],
    constraints: [
      "1 ≤ x ≤ 9",
      "At most 100 calls will be made to push, pop, top, and empty.",
    ],
    starterCode: {
      cpp: `class MyStack {\npublic:\n    MyStack() {}\n    void push(int x) {}\n    int pop() {}\n    int top() {}\n    bool empty() {}\n};`,
      java: `class MyStack {\n    public MyStack() {}\n    public void push(int x) {}\n    public int pop() {}\n    public int top() {}\n    public boolean empty() {}\n}`,
      python: `class MyStack:\n    def __init__(self):\n        \n    def push(self, x: int) -> None:\n        \n    def pop(self) -> int:\n        \n    def top(self) -> int:\n        \n    def empty(self) -> bool:\n        `,
      javascript: `var MyStack = function() {};\nMyStack.prototype.push = function(x) {};\nMyStack.prototype.pop = function() {};\nMyStack.prototype.top = function() {};\nMyStack.prototype.empty = function() {};`,
    },
  },
  39: {
    id: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    difficulty: "Hard",
    topic: "Queue",
    companies: ["Google", "Amazon", "Uber"],
    tags: ["Array", "Queue", "Sliding Window", "Monotonic Queue", "Heap (Priority Queue)"],
    description: "You are given an array of integers nums, there is a sliding window of size k which is moving from the very left of the array to the very right. Return the max sliding window values.",
    examples: [
      {
        input: "nums = [1,3,-1,-3,5,3,6,7], k = 3",
        output: "[3,3,5,5,6,7]",
        explanation: "The maximum elements inside the shifting window are traced consecutively.",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 10⁵",
      "-10⁴ ≤ nums[i] ≤ 10⁴",
      "1 ≤ k ≤ nums.length",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> maxSlidingWindow(vector<int>& nums, int k) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[] maxSlidingWindow(int[] nums, int k) {\n        \n    }\n}`,
      python: `class Solution:\n    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:\n        `,
      javascript: `var maxSlidingWindow = function(nums, k) {\n    \n};`,
    },
  },
  40: {
    id: "design-circular-queue",
    title: "Design Circular Queue",
    difficulty: "Medium",
    topic: "Queue",
    companies: ["Google", "Amazon"],
    tags: ["Array", "Linked List", "Design", "Queue"],
    description: "Design your implementation of the circular queue. The circular queue is a linear data structure in which the operations are performed based on FIFO principle and the last position is connected back to the first position to make a circle.",
    examples: [
      {
        input: '["MyCircularQueue","enQueue","enQueue","deQueue","Front"]\n[[3],[1],[2],[],[]]',
        output: "[null,true,true,true,2]",
        explanation: "Fills slots ring-style preventing allocation overhead.",
      },
    ],
    constraints: [
      "1 ≤ k ≤ 1000",
      "0 ≤ value ≤ 1000",
      "At most 3000 calls will be made to enQueue, deQueue, Front, Rear, isEmpty, and isFull.",
    ],
    starterCode: {
      cpp: `class MyCircularQueue {\npublic:\n    MyCircularQueue(int k) {}\n    bool enQueue(int value) {}\n    bool deQueue() {}\n    int Front() {}\n    int Rear() {}\n    bool isEmpty() {}\n    bool isFull() {}\n};`,
      java: `class MyCircularQueue {\n    public MyCircularQueue(int k) {}\n    public boolean enQueue(int value) {}\n    public boolean deQueue() {}\n    public int Front() {}\n    public int Rear() {}\n    public boolean isEmpty() {}\n    public boolean isFull() {}\n}`,
      python: `class MyCircularQueue:\n    def __init__(self, k: int):\n        \n    def enQueue(self, value: int) -> bool:\n        \n    def deQueue(self) -> bool:\n        \n    def Front(self) -> int:\n        \n    def Rear(self) -> int:\n        \n    def isEmpty(self) -> bool:\n        \n    def isFull(self) -> bool:\n        `,
      javascript: `var MyCircularQueue = function(k) {};\nMyCircularQueue.prototype.enQueue = function(value) {};\nMyCircularQueue.prototype.deQueue = function() {};\nMyCircularQueue.prototype.Front = function() {};\nMyCircularQueue.prototype.Rear = function() {};\nMyCircularQueue.prototype.isEmpty = function() {};\nMyCircularQueue.prototype.isFull = function() {};`,
    },
  },
  41: {
    id: "design-hit-counter",
    title: "Design Hit Counter",
    difficulty: "Medium",
    topic: "Queue",
    companies: ["Google", "Dropbox"],
    tags: ["Array", "Hash Table", "Design", "Queue"],
    description: "Design a hit counter which counts the number of hits received in the past 5 minutes (i.e., the past 300 seconds).",
    examples: [
      {
        input: '["HitCounter","hit","hit","hit","getHits"]\n[[],[1],[2],[3],[300]]',
        output: "[null,null,null,null,3]",
        explanation: "Hits at seconds 1, 2, 3 are counted since they lie within time window.",
      },
    ],
    constraints: [
      "1 ≤ timestamp ≤ 2 * 10⁹",
      "All calls are made chronologically.",
    ],
    starterCode: {
      cpp: `class HitCounter {\npublic:\n    HitCounter() {}\n    void hit(int timestamp) {}\n    int getHits(int timestamp) {}\n};`,
      java: `class HitCounter {\n    public HitCounter() {}\n    public void hit(int timestamp) {}\n    public int getHits(int timestamp) {}\n}`,
      python: `class HitCounter:\n    def __init__(self):\n        \n    def hit(self, timestamp: int) -> None:\n        \n    def getHits(self, timestamp: int) -> int:\n        `,
      javascript: `var HitCounter = function() {};\nHitCounter.prototype.hit = function(timestamp) {};\nHitCounter.prototype.getHits = function(timestamp) {};`,
    },
  },
  42: {
    id: "task-scheduler",
    title: "Task Scheduler",
    difficulty: "Medium",
    topic: "Queue",
    companies: ["Google", "Meta"],
    tags: ["Array", "Hash Table", "Greedy", "Sorting", "Heap (Priority Queue)"],
    description: "Given a characters array tasks, representing the tasks a CPU needs to do, where each letter represents a different task. Tasks could be done in any order. Each task is done in one unit of time. For each unit of time, the CPU could complete either one task or just be idle. However, there is a non-negative integer n that represents the cooldown period between two same tasks.",
    examples: [
      {
        input: 'tasks = ["A","A","A","B","B","B"], n = 2',
        output: "8",
        explanation: "A -> B -> idle -> A -> B -> idle -> A -> B.",
      },
    ],
    constraints: [
      "1 ≤ tasks.length ≤ 10⁴",
      "tasks[i] is upper-case English letter.",
      "0 ≤ n ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int leastInterval(vector<char>& tasks, int n) {\n        \n    }\n};`,
      java: `class Solution {\n    public int leastInterval(char[] tasks, int n) {\n        \n    }\n}`,
      python: `class Solution:\n    def leastInterval(self, tasks: List[str], n: int) -> int:\n        `,
      javascript: `var leastInterval = function(tasks, n) {\n    \n};`,
    },
  },
  43: {
    id: "number-of-recent-calls",
    title: "Number of Recent Calls",
    difficulty: "Easy",
    topic: "Queue",
    companies: ["Google", "Amazon"],
    tags: ["Design", "Queue", "Data Stream"],
    description: "You have a RecentCounter class which counts the number of recent requests within a certain time frame. Implement the RecentCounter class to log timestamps and return requests count in last 3000ms.",
    examples: [
      {
        input: '["RecentCounter","ping","ping","ping"]\n[[],[1],[100],[3001]]',
        output: "[null,1,2,3]",
        explanation: "Requests outside the window [t - 3000, t] are dropped sequentially.",
      },
    ],
    constraints: [
      "1 ≤ t ≤ 10⁹",
      "Each test case will call ping with strictly increasing values of t.",
    ],
    starterCode: {
      cpp: `class RecentCounter {\npublic:\n    RecentCounter() {}\n    int ping(int t) {}\n};`,
      java: `class RecentCounter {\n    public RecentCounter() {}\n    public int ping(int t) {}\n}`,
      python: `class RecentCounter:\n    def __init__(self):\n        \n    def ping(self, t: int) -> int:\n        `,
      javascript: `var RecentCounter = function() {};\nRecentCounter.prototype.ping = function(t) {};`,
    },
  },
  44: {
    id: "dota2-senate",
    title: "Dota2 Senate",
    difficulty: "Medium",
    topic: "Queue",
    companies: ["Google", "Valve"],
    tags: ["String", "Greedy", "Queue"],
    description: "In the world of Dota2, there are two senates, the Radiant and the Dire. The senate consists of senators who vote dynamically. Predict which party will finally announce the victory and change the Dota2 world.",
    examples: [
      {
        input: 'senate = "RD"',
        output: '"Radiant"',
        explanation: "The first senator 'R' bans the next senator's right, ensuring radiant victory.",
      },
    ],
    constraints: [
      "n == senate.length",
      "1 ≤ n ≤ 10⁴",
      "senate[i] is either 'R' or 'D'.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string predictPartyVictory(string senate) {\n        \n    }\n};`,
      java: `class Solution {\n    public String predictPartyVictory(String senate) {\n        \n    }\n}`,
      python: `class Solution:\n    def predictPartyVictory(self, senate: str) -> str:\n        `,
      javascript: `var predictPartyVictory = function(senate) {\n    \n};`,
    },
  },

  // ==========================================
  // TREES (45 - 54)
  // ==========================================
  45: {
    id: "binary-tree-maximum-path-sum",
    title: "Binary Tree Maximum Path Sum",
    difficulty: "Hard",
    topic: "Trees",
    companies: ["Google", "Meta", "Microsoft"],
    tags: ["Dynamic Programming", "Tree", "Depth-First Search", "Binary Tree"],
    description: "Given the root of a binary tree, return the maximum path sum of any non-empty path. The path may start and end at any node.",
    examples: [
      {
        input: "root = [-10,9,20,null,null,15,7]",
        output: "42",
        explanation: "The optimal path is 15 -> 20 -> 7 with a path sum of 15 + 20 + 7 = 42.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [1, 3 * 10⁴].",
      "-1000 ≤ Node.val ≤ 1000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int maxPathSum(TreeNode* root) {\n        \n    }\n};`,
      java: `class Solution {\n    public int maxPathSum(TreeNode root) {\n        \n    }\n}`,
      python: `class Solution:\n    def maxPathSum(self, root: Optional[TreeNode]) -> int:\n        `,
      javascript: `var maxPathSum = function(root) {\n    \n};`,
    },
  },
  46: {
    id: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    topic: "Trees",
    companies: ["Google", "Amazon", "Spotify"],
    tags: ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"],
    description: "Given the root of a binary tree, return its maximum depth. A binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    examples: [
      {
        input: "root = [3,9,20,null,null,15,7]",
        output: "3",
        explanation: "The maximum depth path runs root 3 -> 20 -> 15.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 10⁴].",
      "-100 ≤ Node.val ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int maxDepth(TreeNode* root) {\n        \n    }\n};`,
      java: `class Solution {\n    public int maxDepth(TreeNode root) {\n        \n    }\n}`,
      python: `class Solution:\n    def maxDepth(self, root: Optional[TreeNode]) -> int:\n        `,
      javascript: `var maxDepth = function(root) {\n    \n};`,
    },
  },
  47: {
    id: "invert-binary-tree",
    title: "Invert Binary Tree",
    difficulty: "Easy",
    topic: "Trees",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"],
    description: "Given the root of a binary tree, invert the tree, and return its root.",
    examples: [
      {
        input: "root = [4,2,7,1,3,6,9]",
        output: "[4,7,2,9,6,3,1]",
        explanation: "The left and right child relationships are inverted at every node level.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 100].",
      "-100 ≤ Node.val ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    TreeNode* invertTree(TreeNode* root) {\n        \n    }\n};`,
      java: `class Solution {\n    public TreeNode invertTree(TreeNode root) {\n        \n    }\n}`,
      python: `class Solution:\n    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:\n        `,
      javascript: `var invertTree = function(root) {\n    \n};`,
    },
  },
  48: {
    id: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Tree", "Breadth-First Search", "Binary Tree"],
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).",
    examples: [
      {
        input: "root = [3,9,20,null,null,15,7]",
        output: "[[3],[9,20],[15,7]]",
        explanation: "The rows of values are isolated by horizontal depths.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 2000].",
      "-1000 ≤ Node.val ≤ 1000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        \n    }\n};`,
      java: `class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        \n    }\n}`,
      python: `class Solution:\n    def levelOrder(self, root: Optional[TreeNode]) -> List<List<int>>:\n        `,
      javascript: `var levelOrder = function(root) {\n    \n};`,
    },
  },
  49: {
    id: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Tree", "Depth-First Search", "Binary Search Tree", "Binary Tree"],
    description: "Given the root of a binary tree, determine if it is a valid binary search tree (BST). Constraints involve checking left nodes < current < right nodes uniformly.",
    examples: [
      {
        input: "root = [2,1,3]",
        output: "true",
        explanation: "Root value 2 is greater than left value 1 and lower than right value 3.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [1, 10⁴].",
      "-2³¹ ≤ Node.val ≤ 2³¹ - 1",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool isValidBST(TreeNode* root) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isValidBST(TreeNode root) {\n        \n    }\n}`,
      python: `class Solution:\n    def isValidBST(self, root: Optional[TreeNode]) -> bool:\n        `,
      javascript: `var isValidBST = function(root) {\n    \n};`,
    },
  },
  50: {
    id: "serialize-and-deserialize-binary-tree",
    title: "Serialize and Deserialize Binary Tree",
    difficulty: "Hard",
    topic: "Trees",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["String", "Tree", "Depth-First Search", "Breadth-First Search", "Design", "Binary Tree"],
    description: "Serialization is the process of converting a data structure or object into a sequence of bits so that it can be stored or transmitted. Design an algorithm to serialize and deserialize a binary tree.",
    examples: [
      {
        input: "root = [1,2,3,null,null,4,5]",
        output: "[1,2,3,null,null,4,5]",
        explanation: "String format retains structural context through missing child tokens.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 10⁴].",
      "-1000 ≤ Node.val ≤ 1000",
    ],
    starterCode: {
      cpp: `class Codec {\npublic:\n    string serialize(TreeNode* root) {}\n    TreeNode* deserialize(string data) {}\n};`,
      java: `public class Codec {\n    public String serialize(TreeNode root) {}\n    public TreeNode deserialize(String data) {}\n}`,
      python: `class Codec:\n    def serialize(self, root):\n        \n    def deserialize(self, data):\n        `,
      javascript: `var serialize = function(root) {};\nvar deserialize = function(data) {};`,
    },
  },
  51: {
    id: "lowest-common-ancestor-of-a-binary-tree",
    title: "Lowest Common Ancestor of a Binary Tree",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["Tree", "Depth-First Search", "Binary Tree"],
    description: "Given a binary tree, find the lowest common ancestor (LCA) of two given nodes in the tree.",
    examples: [
      {
        input: "root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1",
        output: "3",
        explanation: "The LCA of nodes 5 and 1 is 3.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [2, 10⁵].",
      "-10⁹ ≤ Node.val ≤ 10⁹",
      "All Node.val are unique.",
      "p and q will exist in the tree.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        \n    }\n};`,
      java: `class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        \n    }\n}`,
      python: `class Solution:\n    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':\n        `,
      javascript: `var lowestCommonAncestor = function(root, p, q) {\n    \n};`,
    },
  },
  52: {
    id: "kth-smallest-element-in-a-bst",
    title: "Kth Smallest Element in a BST",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon"],
    tags: ["Tree", "Depth-First Search", "Binary Search Tree", "Binary Tree"],
    description: "Given the root of a binary search tree, and an integer k, return the kth smallest value (1-indexed) of all the values of the nodes in the tree.",
    examples: [
      {
        input: "root = [3,1,4,null,2], k = 1",
        output: "1",
        explanation: "An inorder parse outputs values sorted, picking the first element.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is n.",
      "1 ≤ k ≤ n ≤ 10⁴",
      "0 ≤ Node.val ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int kthSmallest(TreeNode* root, int k) {\n        \n    }\n};`,
      java: `class Solution {\n    public int kthSmallest(TreeNode root, int k) {\n        \n    }\n}`,
      python: `class Solution:\n    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:\n        `,
      javascript: `var kthSmallest = function(root, k) {\n    \n};`,
    },
  },
  53: {
    id: "construct-binary-tree-from-preorder-and-inorder-traversal",
    title: "Construct Binary Tree from Preorder and Inorder Traversal",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Array", "Hash Table", "Divide and Conquer", "Tree", "Binary Tree"],
    description: "Given two integer arrays preorder and inorder where preorder is the preorder traversal of a binary tree and inorder is the inorder traversal of the same tree, construct and return the binary tree.",
    examples: [
      {
        input: "preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]",
        output: "[3,9,20,null,null,15,7]",
        explanation: "Matches layout by tracking root indicators inside structural subsets.",
      },
    ],
    constraints: [
      "1 ≤ preorder.length ≤ 3000",
      "inorder.length == preorder.length",
      "-3000 ≤ preorder[i], inorder[i] ≤ 3000",
      "preorder and inorder consist of unique values.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {\n        \n    }\n};`,
      java: `class Solution {\n    public TreeNode buildTree(int[] preorder, int[] inorder) {\n        \n    }\n}`,
      python: `class Solution:\n    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:\n        `,
      javascript: `var buildTree = function(preorder, inorder) {\n    \n};`,
    },
  },
  54: {
    id: "path-sum-iii",
    title: "Path Sum III",
    difficulty: "Medium",
    topic: "Trees",
    companies: ["Google", "Amazon"],
    tags: ["Tree", "Depth-First Search", "Binary Tree"],
    description: "Given the root of a binary tree and an integer targetSum, return the number of paths where the sum of the values along the path equals targetSum. The path does not need to start or end at the root or a leaf.",
    examples: [
      {
        input: "root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8",
        output: "3",
        explanation: "There are 3 unique paths that sum up to 8.",
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 1000].",
      "-10⁹ ≤ Node.val ≤ 10⁹",
      "-1000 ≤ targetSum ≤ 1000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int pathSum(TreeNode* root, int targetSum) {\n        \n    }\n};`,
      java: `class Solution {\n    public int pathSum(TreeNode root, int targetSum) {\n        \n    }\n}`,
      python: `class Solution:\n    def pathSum(self, root: Optional[TreeNode], targetSum: int) -> int:\n        `,
      javascript: `var pathSum = function(root, targetSum) {\n    \n};`,
    },
  },

  // ==========================================
  // GRAPHS (55 - 62)
  // ==========================================
  55: {
    id: "word-ladder",
    title: "Word Ladder",
    difficulty: "Hard",
    topic: "Graphs",
    companies: ["Google", "Amazon", "Snap"],
    tags: ["Hash Table", "String", "Breadth-First Search"],
    description: "A transformation sequence from word beginWord to word endWord using a dictionary wordList is a sequence of words such that each adjacent pair differs by exactly one letter. Return the number of words in the shortest transformation sequence.",
    examples: [
      {
        input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]',
        output: "5",
        explanation: 'As one shortest transformation is "hit" -> "hot" -> "dot" -> "dog" -> "cog", return its length 5.',
      },
    ],
    constraints: [
      "1 ≤ beginWord.length ≤ 10",
      "endWord.length == beginWord.length",
      "1 ≤ wordList.length ≤ 5000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        \n    }\n};`,
      java: `class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        \n    }\n}`,
      python: `class Solution:\n    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:\n        `,
      javascript: `var ladderLength = function(beginWord, endWord, wordList) {\n    \n};`,
    },
  },
  56: {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Union Find", "Matrix"],
    description: "Given an m x n 2D binary grid grid which represents a map of '1's (land) and '0's (water), return the number of islands.",
    examples: [
      {
        input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]',
        output: "2",
        explanation: "Two insulated groupings of land mass are discovered.",
      },
    ],
    constraints: [
      "m == grid.length",
      "n == grid[i].length",
      "1 ≤ m, n ≤ 300",
      "grid[i][j] is '0' or '1'.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        \n    }\n};`,
      java: `class Solution {\n    public int numIslands(char[][] grid) {\n        \n    }\n}`,
      python: `class Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        `,
      javascript: `var numIslands = function(grid) {\n    \n};`,
    },
  },
  57: {
    id: "course-schedule",
    title: "Course Schedule",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Amazon", "Twitter"],
    tags: ["Depth-First Search", "Breadth-First Search", "Graph", "Topological Sort"],
    description: "There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai. Determine if you can finish all courses.",
    examples: [
      {
        input: "numCourses = 2, prerequisites = [[1,0]]",
        output: "true",
        explanation: "There are a total of 2 courses to take. To take course 1 you should have finished course 0. So it is possible.",
      },
    ],
    constraints: [
      "1 ≤ numCourses ≤ 2000",
      "0 ≤ prerequisites.length ≤ 5000",
      "prerequisites[i].length == 2",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        \n    }\n}`,
      python: `class Solution:\n    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:\n        `,
      javascript: `var canFinish = function(numCourses, prerequisites) {\n    \n};`,
    },
  },
  58: {
    id: "course-schedule-ii",
    title: "Course Schedule II",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Amazon"],
    tags: ["Depth-First Search", "Breadth-First Search", "Graph", "Topological Sort"],
    description: "Return the ordering of courses you should take to finish all courses if possible. If it is impossible to finish all courses, return an empty array.",
    examples: [
      {
        input: "numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]",
        output: "[0,2,1,3]",
        explanation: "Course order complies step by step with dependencies.",
      },
    ],
    constraints: [
      "1 ≤ numCourses ≤ 2000",
      "0 ≤ prerequisites.length ≤ 5000",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {\n        \n    }\n};`,
      java: `class Solution {\n    public int[] findOrder(int numCourses, int[][] prerequisites) {\n        \n    }\n}`,
      python: `class Solution:\n    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:\n        `,
      javascript: `var findOrder = function(numCourses, prerequisites) {\n    \n};`,
    },
  },
  59: {
    id: "clone-graph",
    title: "Clone Graph",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Meta"],
    tags: ["Hash Table", "Depth-First Search", "Breadth-First Search", "Graph"],
    description: "Given a reference of a node in a connected undirected graph. Return a deep copy (clone) of the graph. Each node in the graph contains a value (int) and a list (List[Node]) of its neighbors.",
    examples: [
      {
        input: "adjList = [[2,4],[1,3],[2,4],[1,3]]",
        output: "[[2,4],[1,3],[2,4],[1,3]]",
        explanation: "Deep cloned nodes capture references completely separate from the original layout.",
      },
    ],
    constraints: [
      "The number of nodes in the graph is in the range [0, 100].",
      "1 ≤ Node.val ≤ 100",
      "Node.val is unique for each node.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    Node* cloneGraph(Node* node) {\n        \n    }\n};`,
      java: `class Solution {\n    public Node cloneGraph(Node node) {\n        \n    }\n}`,
      python: `class Solution:\n    def cloneGraph(self, node: 'Node') -> 'Node':\n        `,
      javascript: `var cloneGraph = function(node) {\n    \n};`,
    },
  },
  60: {
    id: "pacific-atlantic-water-flow",
    title: "Pacific Atlantic Water Flow",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Amazon"],
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Matrix"],
    description: "There is an m x n rectangular island that borders both the Pacific Ocean and Atlantic Ocean. Find all grid coordinates from which water can flow to both oceans.",
    examples: [
      {
        input: "heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]",
        output: "[[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]",
        explanation: "Coordinates propagate streams to both borders successfully.",
      },
    ],
    constraints: [
      "m == heights.length",
      "n == heights[r].length",
      "1 ≤ m, n ≤ 200",
      "0 ≤ heights[r][c] ≤ 10⁵",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {\n        \n    }\n};`,
      java: `class Solution {\n    public List<List<Integer>> pacificAtlantic(int[][] heights) {\n        \n    }\n}`,
      python: `class Solution:\n    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:\n        `,
      javascript: `var pacificAtlantic = function(heights) {\n    \n};`,
    },
  },
  61: {
    id: "network-delay-time",
    title: "Network Delay Time",
    difficulty: "Medium",
    topic: "Graphs",
    companies: ["Google", "Amazon"],
    tags: ["Depth-First Search", "Breadth-First Search", "Graph", "Heap (Priority Queue)", "Shortest Path"],
    description: "You are given a network of n nodes, labeled from 1 to n. You are also given times, a list of travel times as directed edges times[i] = [ui, vi, wi]. Return the minimum time it takes for all the n nodes to receive the signal.",
    examples: [
      {
        input: "times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2",
        output: "2",
        explanation: "Signal hits node 4 at time 2 optimally.",
      },
    ],
    constraints: [
      "1 ≤ n ≤ 100",
      "1 ≤ times.length ≤ 6000",
      "times[i].length == 3",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int networkDelayTime(vector<vector<int>>& times, int n, int k) {\n        \n    }\n};`,
      java: `class Solution {\n    public int networkDelayTime(int[][] times, int n, int k) {\n        \n    }\n}`,
      python: `class Solution:\n    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:\n        `,
      javascript: `var networkDelayTime = function(times, n, k) {\n    \n};`,
    },
  },
  62: {
    id: "alien-dictionary",
    title: "Alien Dictionary",
    difficulty: "Hard",
    topic: "Graphs",
    companies: ["Google", "Airbnb", "Twitter"],
    tags: ["Array", "String", "Graph", "Topological Sort"],
    description: "There is a new alien language that uses the English alphabet. However, the order of the letters is unknown to you. Given a list of strings words from the alien language's dictionary, sorted lexicographically, return the order of letters.",
    examples: [
      {
        input: 'words = ["wrt","wrf","er","ett","rftt"]',
        output: '"wertf"',
        explanation: "Ordering is derived via topological dependencies between strings.",
      },
    ],
    constraints: [
      "1 ≤ words.length ≤ 100",
      "1 ≤ words[i].length ≤ 10",
      "words[i] consists of only lowercase English letters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    string alienOrder(vector<string>& words) {\n        \n    }\n};`,
      java: `class Solution {\n    public String alienOrder(String[] words) {\n        \n    }\n}`,
      python: `class Solution:\n    def alienOrder(self, words: List[str]) -> str:\n        `,
      javascript: `var alienOrder = function(words) {\n    \n};`,
    },
  },

  // ==========================================
  // DYNAMIC PROGRAMMING (63 - 70)
  // ==========================================
  63: {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "Easy",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Apple"],
    tags: ["Math", "Dynamic Programming", "Memoization"],
    description: "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    examples: [
      {
        input: "n = 3",
        output: "3",
        explanation: "Ways: 1+1+1, 1+2, 2+1.",
      },
    ],
    constraints: [
      "1 ≤ n ≤ 45",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int climbStairs(int n) {\n        \n    }\n};`,
      java: `class Solution {\n    public int climbStairs(int n) {\n        \n    }\n}`,
      python: `class Solution:\n    def climbStairs(self, n: int) -> int:\n        `,
      javascript: `var climbStairs = function(n) {\n    \n};`,
    },
  },
  64: {
    id: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Array", "Binary Search", "Dynamic Programming"],
    description: "Given an integer array nums, return the length of the longest strictly increasing subsequence.",
    examples: [
      {
        input: "nums = [10,9,2b,3,7,101,18]",
        output: "4",
        explanation: "The longest increasing subsequence is [2,3,7,101], therefore the length is 4.",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 2500",
      "-10⁴ ≤ nums[i] ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int lengthOfLIS(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public int lengthOfLIS(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def lengthOfLIS(self, nums: List[int]) -> int:\n        `,
      javascript: `var lengthOfLIS = function(nums) {\n    \n};`,
    },
  },
  65: {
    id: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["String", "Dynamic Programming"],
    description: "Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.",
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: "3",
        explanation: "The longest common subsequence is 'ace' and its length is 3.",
      },
    ],
    constraints: [
      "1 ≤ text1.length, text2.length ≤ 1000",
      "text1 and text2 consist of only lowercase English characters.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int longestCommonSubsequence(string text1, string text2) {\n        \n    }\n};`,
      java: `class Solution {\n    public int longestCommonSubsequence(String text1, String text2) {\n        \n    }\n}`,
      python: `class Solution:\n    def longestCommonSubsequence(self, text1: str, text2: str) -> int:\n        `,
      javascript: `var longestCommonSubsequence = function(text1, text2) {\n    \n};`,
    },
  },
  66: {
    id: "coin-change",
    title: "Coin Change",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Goldman Sachs"],
    tags: ["Array", "Dynamic Programming"],
    description: "You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount.",
    examples: [
      {
        input: "coins = [1,2,5], amount = 11",
        output: "3",
        explanation: "11 = 5 + 5 + 1",
      },
    ],
    constraints: [
      "1 ≤ coins.length ≤ 12",
      "1 ≤ coins[i] ≤ 2³¹ - 1",
      "0 ≤ amount ≤ 10⁴",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        \n    }\n};`,
      java: `class Solution {\n    public int coinChange(int[] coins, int amount) {\n        \n    }\n}`,
      python: `class Solution:\n    def coinChange(self, coins: List[int], amount: int) -> int:\n        `,
      javascript: `var coinChange = function(coins, amount) {\n    \n};`,
    },
  },
  67: {
    id: "word-break",
    title: "Word Break",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Meta"],
    tags: ["Array", "Hash Table", "String", "Dynamic Programming", "Trie", "Memoization"],
    description: "Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.",
    examples: [
      {
        input: 's = "leetcode", wordDict = ["leet","code"]',
        output: "true",
        explanation: "Return true because 'leetcode' can be segmented as 'leet code'.",
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 300",
      "1 ≤ wordDict.length ≤ 1000",
      "1 ≤ wordDict[i].length ≤ 20",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool wordBreak(string s, vector<string>& wordDict) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean wordBreak(String s, List<String> wordDict) {\n        \n    }\n}`,
      python: `class Solution:\n    def wordBreak(self, s: str, wordDict: List[str]) -> bool:\n        `,
      javascript: `var wordBreak = function(s, wordDict) {\n    \n};`,
    },
  },
  68: {
    id: "house-robber",
    title: "House Robber",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["Array", "Dynamic Programming"],
    description: "You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected. Return the maximum cash accumulated.",
    examples: [
      {
        input: "nums = [1,2,3,1]",
        output: "4",
        explanation: "Rob house 1 (money = 1) and then rob house 3 (money = 3). Total amount = 1 + 3 = 4.",
      },
    ],
    constraints: [
      "1 ≤ nums.length ≤ 100",
      "0 ≤ nums[i] ≤ 400",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int rob(vector<int>& nums) {\n        \n    }\n};`,
      java: `class Solution {\n    public int rob(int[] nums) {\n        \n    }\n}`,
      python: `class Solution:\n    def rob(self, nums: List[int]) -> int:\n        `,
      javascript: `var rob = function(nums) {\n    \n};`,
    },
  },
  69: {
    id: "unique-paths",
    title: "Unique Paths",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    companies: ["Google", "Amazon", "Netflix"],
    tags: ["Math", "Dynamic Programming", "Combinatorics"],
    description: "There is a robot on an m x n grid. The robot is initially located at the top-left corner. The robot tries to move to the bottom-right corner. The robot can only move either down or right at any point in time. Return the total count of distinct safe pathways.",
    examples: [
      {
        input: "m = 3, n = 7",
        output: "28",
        explanation: "Dynamic grid propagation isolates exactly 28 unique trails.",
      },
    ],
    constraints: [
      "1 ≤ m, n ≤ 100",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int uniquePaths(int m, int n) {\n        \n    }\n};`,
      java: `class Solution {\n    public int uniquePaths(int m, int n) {\n        \n    }\n}`,
      python: `class Solution:\n    def uniquePaths(self, m: int, n: int) -> int:\n        `,
      javascript: `var uniquePaths = function(m, n) {\n    \n};`,
    },
  },
  70: {
    id: "regular-expression-matching",
    title: "Regular Expression Matching",
    difficulty: "Hard",
    topic: "Dynamic Programming",
    companies: ["Google", "Meta", "Twitter"],
    tags: ["String", "Dynamic Programming", "Recursion"],
    description: "Given an input string s and a pattern p, implement regular expression matching with support for '.' and '*' where '.' matches any single character and '*' matches zero or more of the preceding element.",
    examples: [
      {
        input: 's = "aa", p = "a*"',
        output: "true",
        explanation: "'*' means zero or more of the preceding element, 'a'. Therefore, by repeating 'a' once it becomes 'aa'.",
      },
    ],
    constraints: [
      "1 ≤ s.length ≤ 20",
      "1 ≤ p.length ≤ 20",
      "s contains only lowercase English letters.",
      "p contains only lowercase English letters, '.', and '*'.",
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    bool isMatch(string s, string p) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isMatch(String s, String p) {\n        \n    }\n}`,
      python: `class Solution:\n    def isMatch(self, s: str, p: str) -> bool:\n        `,
      javascript: `var isMatch = function(s, p) {\n    \n};`,
    },
  },
};

export default sampleProblems;