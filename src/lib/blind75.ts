import type { ProblemDifficulty } from './types'

export type Blind75Problem = {
  title: string
  problemLink: string
  difficulty: ProblemDifficulty
}

const easyProblems = new Set([
  '1. Two Sum',
  '121. Best Time to Buy and Sell Stock',
  '217. Contains Duplicate',
  '53. Maximum Subarray',
  '191. Number of 1 Bits',
  '338. Counting Bits',
  '268. Missing Number',
  '70. Climbing Stairs',
  '242. Valid Anagram',
  '20. Valid Parentheses',
  '125. Valid Palindrome',
  '104. Maximum Depth of Binary Tree',
  '100. Same Tree',
  '226. Invert Binary Tree',
  '572. Subtree of Another Tree',
  '235. Lowest Common Ancestor of a Binary Search Tree',
  '206. Reverse Linked List',
  '141. Linked List Cycle',
  '21. Merge Two Sorted Lists',
])

const hardProblems = new Set([
  '295. Find Median from Data Stream',
  '124. Binary Tree Maximum Path Sum',
  '297. Serialize and Deserialize Binary Tree',
  '212. Word Search II',
  '76. Minimum Window Substring',
  '269. Alien Dictionary',
  '23. Merge k Sorted Lists',
])

function inferDifficulty(title: string): ProblemDifficulty {
  if (easyProblems.has(title)) return 'easy'
  if (hardProblems.has(title)) return 'hard'
  return 'medium'
}

const blind75Raw: Array<{ title: string; problemLink: string }> = [
  { title: '1. Two Sum', problemLink: 'https://leetcode.com/problems/two-sum/' },
  {
    title: '121. Best Time to Buy and Sell Stock',
    problemLink: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
  },
  { title: '217. Contains Duplicate', problemLink: 'https://leetcode.com/problems/contains-duplicate/' },
  {
    title: '238. Product of Array Except Self',
    problemLink: 'https://leetcode.com/problems/product-of-array-except-self/',
  },
  { title: '53. Maximum Subarray', problemLink: 'https://leetcode.com/problems/maximum-subarray/' },
  {
    title: '152. Maximum Product Subarray',
    problemLink: 'https://leetcode.com/problems/maximum-product-subarray/',
  },
  {
    title: '153. Find Minimum in Rotated Sorted Array',
    problemLink: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
  },
  {
    title: '33. Search in Rotated Sorted Array',
    problemLink: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
  },
  { title: '15. 3Sum', problemLink: 'https://leetcode.com/problems/3sum/' },
  {
    title: '11. Container With Most Water',
    problemLink: 'https://leetcode.com/problems/container-with-most-water/',
  },
  { title: '371. Sum of Two Integers', problemLink: 'https://leetcode.com/problems/sum-of-two-integers/' },
  { title: '191. Number of 1 Bits', problemLink: 'https://leetcode.com/problems/number-of-1-bits/' },
  { title: '338. Counting Bits', problemLink: 'https://leetcode.com/problems/counting-bits/' },
  { title: '268. Missing Number', problemLink: 'https://leetcode.com/problems/missing-number/' },
  { title: '190. Reverse Bits', problemLink: 'https://leetcode.com/problems/reverse-bits/' },
  { title: '70. Climbing Stairs', problemLink: 'https://leetcode.com/problems/climbing-stairs/' },
  { title: '322. Coin Change', problemLink: 'https://leetcode.com/problems/coin-change/' },
  {
    title: '300. Longest Increasing Subsequence',
    problemLink: 'https://leetcode.com/problems/longest-increasing-subsequence/',
  },
  {
    title: '1143. Longest Common Subsequence',
    problemLink: 'https://leetcode.com/problems/longest-common-subsequence/',
  },
  { title: '139. Word Break', problemLink: 'https://leetcode.com/problems/word-break/' },
  { title: '39. Combination Sum', problemLink: 'https://leetcode.com/problems/combination-sum/' },
  { title: '198. House Robber', problemLink: 'https://leetcode.com/problems/house-robber/' },
  { title: '213. House Robber II', problemLink: 'https://leetcode.com/problems/house-robber-ii/' },
  { title: '91. Decode Ways', problemLink: 'https://leetcode.com/problems/decode-ways/' },
  { title: '62. Unique Paths', problemLink: 'https://leetcode.com/problems/unique-paths/' },
  { title: '55. Jump Game', problemLink: 'https://leetcode.com/problems/jump-game/' },
  { title: '133. Clone Graph', problemLink: 'https://leetcode.com/problems/clone-graph/' },
  { title: '207. Course Schedule', problemLink: 'https://leetcode.com/problems/course-schedule/' },
  {
    title: '417. Pacific Atlantic Water Flow',
    problemLink: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
  },
  { title: '200. Number of Islands', problemLink: 'https://leetcode.com/problems/number-of-islands/' },
  {
    title: '128. Longest Consecutive Sequence',
    problemLink: 'https://leetcode.com/problems/longest-consecutive-sequence/',
  },
  { title: '269. Alien Dictionary', problemLink: 'https://leetcode.com/problems/alien-dictionary/' },
  { title: '261. Graph Valid Tree', problemLink: 'https://leetcode.com/problems/graph-valid-tree/' },
  {
    title: '323. Number of Connected Components in an Undirected Graph',
    problemLink:
      'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/',
  },
  { title: '57. Insert Interval', problemLink: 'https://leetcode.com/problems/insert-interval/' },
  { title: '56. Merge Intervals', problemLink: 'https://leetcode.com/problems/merge-intervals/' },
  {
    title: '435. Non-overlapping Intervals',
    problemLink: 'https://leetcode.com/problems/non-overlapping-intervals/',
  },
  { title: '252. Meeting Rooms', problemLink: 'https://leetcode.com/problems/meeting-rooms/' },
  { title: '253. Meeting Rooms II', problemLink: 'https://leetcode.com/problems/meeting-rooms-ii/' },
  { title: '48. Rotate Image', problemLink: 'https://leetcode.com/problems/rotate-image/' },
  { title: '54. Spiral Matrix', problemLink: 'https://leetcode.com/problems/spiral-matrix/' },
  { title: '73. Set Matrix Zeroes', problemLink: 'https://leetcode.com/problems/set-matrix-zeroes/' },
  { title: '79. Word Search', problemLink: 'https://leetcode.com/problems/word-search/' },
  {
    title: '3. Longest Substring Without Repeating Characters',
    problemLink: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
  },
  {
    title: '424. Longest Repeating Character Replacement',
    problemLink: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
  },
  {
    title: '76. Minimum Window Substring',
    problemLink: 'https://leetcode.com/problems/minimum-window-substring/',
  },
  { title: '242. Valid Anagram', problemLink: 'https://leetcode.com/problems/valid-anagram/' },
  { title: '49. Group Anagrams', problemLink: 'https://leetcode.com/problems/group-anagrams/' },
  { title: '20. Valid Parentheses', problemLink: 'https://leetcode.com/problems/valid-parentheses/' },
  { title: '125. Valid Palindrome', problemLink: 'https://leetcode.com/problems/valid-palindrome/' },
  {
    title: '5. Longest Palindromic Substring',
    problemLink: 'https://leetcode.com/problems/longest-palindromic-substring/',
  },
  { title: '647. Palindromic Substrings', problemLink: 'https://leetcode.com/problems/palindromic-substrings/' },
  {
    title: '271. Encode and Decode Strings',
    problemLink: 'https://leetcode.com/problems/encode-and-decode-strings/',
  },
  {
    title: '104. Maximum Depth of Binary Tree',
    problemLink: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
  },
  { title: '100. Same Tree', problemLink: 'https://leetcode.com/problems/same-tree/' },
  { title: '226. Invert Binary Tree', problemLink: 'https://leetcode.com/problems/invert-binary-tree/' },
  {
    title: '124. Binary Tree Maximum Path Sum',
    problemLink: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
  },
  {
    title: '102. Binary Tree Level Order Traversal',
    problemLink: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
  },
  {
    title: '297. Serialize and Deserialize Binary Tree',
    problemLink: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
  },
  { title: '572. Subtree of Another Tree', problemLink: 'https://leetcode.com/problems/subtree-of-another-tree/' },
  {
    title: '105. Construct Binary Tree from Preorder and Inorder Traversal',
    problemLink: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
  },
  {
    title: '98. Validate Binary Search Tree',
    problemLink: 'https://leetcode.com/problems/validate-binary-search-tree/',
  },
  {
    title: '230. Kth Smallest Element in a BST',
    problemLink: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
  },
  {
    title: '235. Lowest Common Ancestor of a Binary Search Tree',
    problemLink: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
  },
  {
    title: '208. Implement Trie (Prefix Tree)',
    problemLink: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
  },
  {
    title: '211. Design Add and Search Words Data Structure',
    problemLink: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
  },
  { title: '212. Word Search II', problemLink: 'https://leetcode.com/problems/word-search-ii/' },
  {
    title: '347. Top K Frequent Elements',
    problemLink: 'https://leetcode.com/problems/top-k-frequent-elements/',
  },
  {
    title: '295. Find Median from Data Stream',
    problemLink: 'https://leetcode.com/problems/find-median-from-data-stream/',
  },
  {
    title: '215. Kth Largest Element in an Array',
    problemLink: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
  },
  { title: '206. Reverse Linked List', problemLink: 'https://leetcode.com/problems/reverse-linked-list/' },
  { title: '141. Linked List Cycle', problemLink: 'https://leetcode.com/problems/linked-list-cycle/' },
  {
    title: '21. Merge Two Sorted Lists',
    problemLink: 'https://leetcode.com/problems/merge-two-sorted-lists/',
  },
  {
    title: '19. Remove Nth Node From End of List',
    problemLink: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
  },
  { title: '143. Reorder List', problemLink: 'https://leetcode.com/problems/reorder-list/' },
]

export const blind75Problems: Blind75Problem[] = blind75Raw.map((problem) => ({
  ...problem,
  difficulty: inferDifficulty(problem.title),
}))
