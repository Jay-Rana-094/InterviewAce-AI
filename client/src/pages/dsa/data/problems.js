const problems = {
  Arrays: [
    { id: 1, title: "Two Sum", difficulty: "Easy", companies: ["Google", "Amazon", "Apple"], solved: false },
    { id: 2, title: "Merge Intervals", difficulty: "Medium", companies: ["Google", "Microsoft", "Meta"], solved: false },
    { id: 3, title: "Product of Array Except Self", difficulty: "Medium", companies: ["Google", "Amazon", "Apple"], solved: false },
    { id: 4, title: "Container With Most Water", difficulty: "Medium", companies: ["Google", "Amazon", "Adobe"], solved: false },
    { id: 5, title: "3Sum", difficulty: "Medium", companies: ["Google", "Meta", "Uber"], solved: false },
    { id: 6, title: "Next Permutation", difficulty: "Medium", companies: ["Google", "Meta"], solved: false },
    { id: 7, title: "Best Time to Buy and Sell Stock", difficulty: "Easy", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 8, title: "Subarray Sum Equals K", difficulty: "Medium", companies: ["Google", "Meta"], solved: false },
    { id: 9, title: "Rotate Image", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 10, title: "First Missing Positive", difficulty: "Hard", companies: ["Google", "Microsoft"], solved: false },
    { id: 11, title: "Find Minimum in Rotated Sorted Array", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false }
  ],

  Strings: [
    { id: 12, title: "Longest Substring Without Repeating Characters", difficulty: "Medium", companies: ["Google", "Amazon", "Bloomberg"], solved: false },
    { id: 13, title: "Minimum Window Substring", difficulty: "Hard", companies: ["Google", "Airbnb", "Meta"], solved: false },
    { id: 14, title: "Group Anagrams", difficulty: "Medium", companies: ["Google", "Amazon", "Salesforce"], solved: false },
    { id: 15, title: "Longest Palindromic Substring", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 16, title: "Valid Palindrome", difficulty: "Easy", companies: ["Google", "Meta", "Microsoft"], solved: false },
    { id: 17, title: "String to Integer (atoi)", difficulty: "Medium", companies: ["Google", "Amazon", "Bloomberg"], solved: false },
    { id: 18, title: "Find All Anagrams in a String", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 19, title: "Decode String", difficulty: "Medium", companies: ["Google", "Bloomberg", "Netflix"], solved: false },
    { id: 20, title: "Longest Common Prefix", difficulty: "Easy", companies: ["Google", "Amazon"], solved: false }
  ],

  "Linked List": [
    { id: 21, title: "Reverse Linked List", difficulty: "Easy", companies: ["Google", "Amazon", "Adobe"], solved: false },
    { id: 22, title: "Merge Two Sorted Lists", difficulty: "Easy", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 23, title: "Linked List Cycle", difficulty: "Easy", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 24, title: "Merge k Sorted Lists", difficulty: "Hard", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 25, title: "Remove Nth Node From End of List", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 26, title: "Copy List with Random Pointer", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 27, title: "Add Two Numbers", difficulty: "Medium", companies: ["Google", "Amazon", "Bloomberg"], solved: false },
    { id: 28, title: "Palindrome Linked List", difficulty: "Easy", companies: ["Google", "Amazon"], solved: false },
    { id: 29, title: "Reorder List", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false }
  ],

  Stack: [
    { id: 30, title: "Valid Parentheses", difficulty: "Easy", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 31, title: "Min Stack", difficulty: "Easy", companies: ["Google", "Amazon", "Bloomberg"], solved: false },
    { id: 32, title: "Evaluate Reverse Polish Notation", difficulty: "Medium", companies: ["Google", "LinkedIn"], solved: false },
    { id: 33, title: "Daily Temperatures", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 34, title: "Largest Rectangle in Histogram", difficulty: "Hard", companies: ["Google", "Amazon"], solved: false },
    { id: 35, title: "Implement Queue using Stacks", difficulty: "Easy", companies: ["Google", "Microsoft"], solved: false },
    { id: 36, title: "Remove All Adjacent Duplicates in String II", difficulty: "Medium", companies: ["Google", "Bloomberg"], solved: false },
    { id: 37, title: "Online Stock Span", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false }
  ],

  Queue: [
    { id: 38, title: "Implement Stack using Queues", difficulty: "Easy", companies: ["Google", "Amazon"], solved: false },
    { id: 39, title: "Sliding Window Maximum", difficulty: "Hard", companies: ["Google", "Amazon", "Uber"], solved: false },
    { id: 40, title: "Design Circular Queue", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 41, title: "Design Hit Counter", difficulty: "Medium", companies: ["Google", "Dropbox"], solved: false },
    { id: 42, title: "Task Scheduler", difficulty: "Medium", companies: ["Google", "Meta"], solved: false },
    { id: 43, title: "Number of Recent Calls", difficulty: "Easy", companies: ["Google", "Amazon"], solved: false },
    { id: 44, title: "Dota2 Senate", difficulty: "Medium", companies: ["Google", "Valve"], solved: false }
  ],

  Trees: [
    { id: 45, title: "Binary Tree Maximum Path Sum", difficulty: "Hard", companies: ["Google", "Meta", "Microsoft"], solved: false },
    { id: 46, title: "Maximum Depth of Binary Tree", difficulty: "Easy", companies: ["Google", "Amazon", "Spotify"], solved: false },
    { id: 47, title: "Invert Binary Tree", difficulty: "Easy", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 48, title: "Binary Tree Level Order Traversal", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 49, title: "Validate Binary Search Tree", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 50, title: "Serialize and Deserialize Binary Tree", difficulty: "Hard", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 51, title: "Lowest Common Ancestor of a Binary Tree", difficulty: "Medium", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 52, title: "Kth Smallest Element in a BST", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 53, title: "Construct Binary Tree from Preorder and Inorder Traversal", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 54, title: "Path Sum III", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false }
  ],

  Graphs: [
    { id: 55, title: "Word Ladder", difficulty: "Hard", companies: ["Google", "Amazon", "Snap"], solved: false },
    { id: 56, title: "Number of Islands", difficulty: "Medium", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 57, title: "Course Schedule", difficulty: "Medium", companies: ["Google", "Amazon", "Twitter"], solved: false },
    { id: 58, title: "Course Schedule II", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 59, title: "Clone Graph", difficulty: "Medium", companies: ["Google", "Meta"], solved: false },
    { id: 60, title: "Pacific Atlantic Water Flow", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 61, title: "Network Delay Time", difficulty: "Medium", companies: ["Google", "Amazon"], solved: false },
    { id: 62, title: "Alien Dictionary", difficulty: "Hard", companies: ["Google", "Airbnb", "Twitter"], solved: false }
  ],

  "Dynamic Programming": [
    { id: 63, title: "Climbing Stairs", difficulty: "Easy", companies: ["Google", "Amazon", "Apple"], solved: false },
    { id: 64, title: "Longest Increasing Subsequence", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 65, title: "Longest Common Subsequence", difficulty: "Medium", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 66, title: "Coin Change", difficulty: "Medium", companies: ["Google", "Amazon", "Goldman Sachs"], solved: false },
    { id: 67, title: "Word Break", difficulty: "Medium", companies: ["Google", "Amazon", "Meta"], solved: false },
    { id: 68, title: "House Robber", difficulty: "Medium", companies: ["Google", "Amazon", "Microsoft"], solved: false },
    { id: 69, title: "Unique Paths", difficulty: "Medium", companies: ["Google", "Amazon", "Netflix"], solved: false },
    { id: 70, title: "Regular Expression Matching", difficulty: "Hard", companies: ["Google", "Meta", "Twitter"], solved: false }
  ]
};

export default problems;
