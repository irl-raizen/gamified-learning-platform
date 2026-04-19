// server/scripts/seedChallenges.js
// Run from server/ root: npm run seed

import { fileURLToPath } from 'url';
import path              from 'path';
import dotenv            from 'dotenv';

// Load env before anything else
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

import mongoose    from 'mongoose';
import { Challenge } from '../src/models/Challenge.js';

const CHALLENGES = [
  {
    title:       'Sum Two Numbers',
    slug:        'sum-two-numbers',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    50,
    estimatedMinutes: 5,
    description: `Write a function \`add(a, b)\` that returns the sum of two numbers.\n\n**Example:**\n\`\`\`\nadd(2, 3)  // → 5\nadd(-1, 4) // → 3\n\`\`\``,
    starterCode: `function add(a, b) {\n  // Your code here\n}`,
    constraints: '- Both inputs are integers\n- Result fits in a 32-bit integer',
    testCases: [
      { description: 'add(2, 3) returns 5',       input: '[2, 3]',    expected: '5',   isHidden: false },
      { description: 'add(-1, 4) returns 3',      input: '[-1, 4]',   expected: '3',   isHidden: false },
      { description: 'add(0, 0) returns 0',       input: '[0, 0]',    expected: '0',   isHidden: false },
      { description: 'add(100, 200) returns 300', input: '[100, 200]', expected: '300', isHidden: true  },
      { description: 'add(-5, -3) returns -8',    input: '[-5, -3]',  expected: '-8',  isHidden: true  },
    ],
  },
  {
    title:       'Reverse a String',
    slug:        'reverse-string',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    50,
    estimatedMinutes: 5,
    description: `Write a function \`reverseString(str)\` that returns the string reversed.\n\n**Example:**\n\`\`\`\nreverseString("hello") // → "olleh"\n\`\`\``,
    starterCode: `function reverseString(str) {\n  // Your code here\n}`,
    constraints: '- Input is a non-null string\n- Preserve case',
    testCases: [
      { description: '"hello" → "olleh"',   input: '["hello"]',   expected: '"olleh"',   isHidden: false },
      { description: '"world" → "dlrow"',   input: '["world"]',   expected: '"dlrow"',   isHidden: false },
      { description: '"" → ""',             input: '[""]',        expected: '""',        isHidden: false },
      { description: '"ABC" → "CBA"',       input: '["ABC"]',     expected: '"CBA"',     isHidden: true  },
    ],
  },
  {
    title:       'FizzBuzz',
    slug:        'fizzbuzz',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    50,
    estimatedMinutes: 8,
    description: `Write a function \`fizzBuzz(n)\` that returns "Fizz" (div by 3), "Buzz" (div by 5), "FizzBuzz" (both), or the number as a string.\n\n**Example:**\n\`\`\`\nfizzBuzz(15) // → "FizzBuzz"\nfizzBuzz(7)  // → "7"\n\`\`\``,
    starterCode: `function fizzBuzz(n) {\n  // Your code here\n}`,
    constraints: '- n is a positive integer',
    testCases: [
      { description: 'fizzBuzz(3) → "Fizz"',      input: '[3]',  expected: '"Fizz"',     isHidden: false },
      { description: 'fizzBuzz(5) → "Buzz"',      input: '[5]',  expected: '"Buzz"',     isHidden: false },
      { description: 'fizzBuzz(15) → "FizzBuzz"', input: '[15]', expected: '"FizzBuzz"', isHidden: false },
      { description: 'fizzBuzz(7) → "7"',         input: '[7]',  expected: '"7"',        isHidden: false },
      { description: 'fizzBuzz(30) → "FizzBuzz"', input: '[30]', expected: '"FizzBuzz"', isHidden: true  },
    ],
  },
  {
    title:       'Find Duplicates',
    slug:        'find-duplicates',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    75,
    estimatedMinutes: 15,
    description: `Write a function \`findDuplicates(arr)\` that returns an array of values that appear more than once, in first-seen order.\n\n**Example:**\n\`\`\`\nfindDuplicates([1,2,3,1,2]) // → [1, 2]\nfindDuplicates([4,5,6])     // → []\n\`\`\``,
    starterCode: `function findDuplicates(arr) {\n  // Your code here\n}`,
    constraints: '- Array contains integers\n- Return in first-seen order\n- No duplicates in the output',
    testCases: [
      { description: '[1,2,3,1,2] → [1,2]', input: '[[1,2,3,1,2]]', expected: '[1,2]', isHidden: false },
      { description: '[4,5,6] → []',         input: '[[4,5,6]]',     expected: '[]',    isHidden: false },
      { description: '[1,1,1] → [1]',        input: '[[1,1,1]]',     expected: '[1]',   isHidden: false },
      { description: '[] → []',              input: '[[]]',           expected: '[]',    isHidden: true  },
    ],
  },
  {
    title:       'Flatten Array',
    slug:        'flatten-array',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    75,
    estimatedMinutes: 15,
    description: `Write a function \`flatten(arr)\` that flattens a nested array by one level. Do not use Array.flat().\n\n**Example:**\n\`\`\`\nflatten([1, [2, 3], [4, [5]]]) // → [1, 2, 3, 4, [5]]\n\`\`\``,
    starterCode: `function flatten(arr) {\n  // Your code here\n}`,
    constraints: '- Only flatten one level deep\n- Do not use Array.flat()',
    testCases: [
      { description: '[1,[2,3],[4,[5]]] → [1,2,3,4,[5]]', input: '[[1,[2,3],[4,[5]]]]', expected: '[1,2,3,4,[5]]', isHidden: false },
      { description: '[[1],[2],[3]] → [1,2,3]',            input: '[[[1],[2],[3]]]',      expected: '[1,2,3]',       isHidden: false },
      { description: '[] → []',                            input: '[[]]',                 expected: '[]',            isHidden: true  },
    ],
  },
  {
    title:       'Check Palindrome',
    slug:        'check-palindrome',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    50,
    estimatedMinutes: 5,
    description: `Write a function \`isPalindrome(str)\` that returns true if the string is a palindrome, false otherwise. Ignore spaces and case.\n\n**Example:**\n\`\`\`\nisPalindrome("racecar") // → true\nisPalindrome("hello")   // → false\nisPalindrome("A man a plan a canal Panama") // → true\n\`\`\``,
    starterCode: `function isPalindrome(str) {\n  // Your code here\n}`,
    constraints: '- Ignore spaces and punctuation\n- Case-insensitive',
    testCases: [
      { description: '"racecar" → true',                input: '["racecar"]',                       expected: 'true',  isHidden: false },
      { description: '"hello" → false',                 input: '["hello"]',                         expected: 'false', isHidden: false },
      { description: '"A man a plan a canal Panama" → true', input: '["A man a plan a canal Panama"]', expected: 'true', isHidden: false },
      { description: '"12321" → true',                  input: '["12321"]',                         expected: 'true',  isHidden: true  },
    ],
  },
  {
    title:       'Count Vowels',
    slug:        'count-vowels',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    40,
    estimatedMinutes: 3,
    description: `Write a function \`countVowels(str)\` that returns the count of vowels (a, e, i, o, u) in the string.\n\n**Example:**\n\`\`\`\ncountVowels("hello")      // → 2\ncountVowels("aeiou")      // → 5\ncountVowels("bcdfg")      // → 0\n\`\`\``,
    starterCode: `function countVowels(str) {\n  // Your code here\n}`,
    constraints: '- Count lowercase vowels\n- Case-insensitive',
    testCases: [
      { description: '"hello" → 2',       input: '["hello"]',       expected: '2', isHidden: false },
      { description: '"aeiou" → 5',       input: '["aeiou"]',       expected: '5', isHidden: false },
      { description: '"bcdfg" → 0',       input: '["bcdfg"]',       expected: '0', isHidden: false },
      { description: '"HELLO" → 2',       input: '["HELLO"]',       expected: '2', isHidden: true  },
    ],
  },
  {
    title:       'Find Maximum Value',
    slug:        'find-max',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    40,
    estimatedMinutes: 3,
    description: `Write a function \`findMax(arr)\` that returns the maximum value in an array.\n\n**Example:**\n\`\`\`\nfindMax([3, 1, 4, 1, 5])  // → 5\nfindMax([-1, -5, -3])      // → -1\n\`\`\``,
    starterCode: `function findMax(arr) {\n  // Your code here\n}`,
    constraints: '- Array is non-empty\n- Do not use Math.max()',
    testCases: [
      { description: '[3,1,4,1,5] → 5',    input: '[[3,1,4,1,5]]',    expected: '5',  isHidden: false },
      { description: '[-1,-5,-3] → -1',    input: '[[-1,-5,-3]]',     expected: '-1', isHidden: false },
      { description: '[7] → 7',            input: '[[7]]',            expected: '7',  isHidden: false },
      { description: '[100,99] → 100',     input: '[[100,99]]',       expected: '100', isHidden: true },
    ],
  },
  {
    title:       'Is Anagram',
    slug:        'is-anagram',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    75,
    estimatedMinutes: 12,
    description: `Write a function \`isAnagram(s1, s2)\` that returns true if two strings are anagrams, false otherwise.\n\n**Example:**\n\`\`\`\nisAnagram("listen", "silent")  // → true\nisAnagram("hello", "world")    // → false\n\`\`\``,
    starterCode: `function isAnagram(s1, s2) {\n  // Your code here\n}`,
    constraints: '- Case-insensitive\n- Ignore spaces',
    testCases: [
      { description: '"listen", "silent" → true',   input: '["listen", "silent"]',  expected: 'true',  isHidden: false },
      { description: '"hello", "world" → false',    input: '["hello", "world"]',    expected: 'false', isHidden: false },
      { description: '"abc", "bca" → true',         input: '["abc", "bca"]',        expected: 'true',  isHidden: false },
      { description: '"a", "b" → false',            input: '["a", "b"]',           expected: 'false', isHidden: true  },
    ],
  },
  {
    title:       'Two Sum',
    slug:        'two-sum',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    100,
    estimatedMinutes: 20,
    description: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers that add up to the target.\n\n**Example:**\n\`\`\`\ntwoSum([2,7,11,15], 9)  // → [0, 1]\ntwoSum([3,2,4], 6)      // → [1, 2]\n\`\`\``,
    starterCode: `function twoSum(nums, target) {\n  // Your code here\n}`,
    constraints: '- Exactly one solution exists\n- Cannot use the same element twice\n- Return indices',
    testCases: [
      { description: '[2,7,11,15], 9 → [0,1]',  input: '[[2,7,11,15], 9]',   expected: '[0,1]', isHidden: false },
      { description: '[3,2,4], 6 → [1,2]',      input: '[[3,2,4], 6]',       expected: '[1,2]', isHidden: false },
      { description: '[3,3], 6 → [0,1]',        input: '[[3,3], 6]',         expected: '[0,1]', isHidden: false },
      { description: '[1,2,3], 7 → []',         input: '[[1,2,3], 7]',       expected: '[]',    isHidden: true  },
    ],
  },
  {
    title:       'Prime Number Checker',
    slug:        'prime-checker',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    75,
    estimatedMinutes: 15,
    description: `Write a function \`isPrime(n)\` that returns true if n is a prime number, false otherwise.\n\n**Example:**\n\`\`\`\nisPrime(17)  // → true\nisPrime(4)   // → false\nisPrime(2)   // → true\n\`\`\``,
    starterCode: `function isPrime(n) {\n  // Your code here\n}`,
    constraints: '- n is a positive integer\n- 2 is prime\n- Optimize for performance',
    testCases: [
      { description: '17 → true',       input: '[17]', expected: 'true',  isHidden: false },
      { description: '4 → false',       input: '[4]',  expected: 'false', isHidden: false },
      { description: '2 → true',        input: '[2]',  expected: 'true',  isHidden: false },
      { description: '1 → false',       input: '[1]',  expected: 'false', isHidden: false },
      { description: '97 → true',       input: '[97]', expected: 'true',  isHidden: true  },
    ],
  },
  {
    title:       'Remove Duplicates from Array',
    slug:        'remove-duplicates',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    50,
    estimatedMinutes: 8,
    description: `Write a function \`removeDuplicates(arr)\` that returns a new array with duplicates removed.\n\n**Example:**\n\`\`\`\nremoveDuplicates([1,2,2,3,3,3])  // → [1,2,3]\nremoveDuplicates([5,5,5])         // → [5]\n\`\`\``,
    starterCode: `function removeDuplicates(arr) {\n  // Your code here\n}`,
    constraints: '- Preserve order\n- Can use Set or other methods',
    testCases: [
      { description: '[1,2,2,3,3,3] → [1,2,3]', input: '[[1,2,2,3,3,3]]', expected: '[1,2,3]', isHidden: false },
      { description: '[5,5,5] → [5]',           input: '[[5,5,5]]',       expected: '[5]',     isHidden: false },
      { description: '[1,2,3] → [1,2,3]',       input: '[[1,2,3]]',       expected: '[1,2,3]', isHidden: false },
      { description: '[] → []',                 input: '[[]]',            expected: '[]',      isHidden: true  },
    ],
  },
  {
    title:       'Longest Substring Without Repeating Chars',
    slug:        'longest-substring',
    difficulty:  'hard',
    category:    'javascript',
    xpReward:    150,
    estimatedMinutes: 30,
    description: `Write a function \`lengthOfLongestSubstring(s)\` that returns the length of the longest substring without repeating characters.\n\n**Example:**\n\`\`\`\nlengthOfLongestSubstring("abcabcbb")   // → 3 ("abc")\nlengthOfLongestSubstring("bbbbb")      // → 1 ("b")\nlengthOfLongestSubstring("pwwkew")     // → 3 ("wke")\n\`\`\``,
    starterCode: `function lengthOfLongestSubstring(s) {\n  // Your code here\n}`,
    constraints: '- Use sliding window approach\n- Case-sensitive',
    testCases: [
      { description: '"abcabcbb" → 3',  input: '["abcabcbb"]',   expected: '3', isHidden: false },
      { description: '"bbbbb" → 1',     input: '["bbbbb"]',      expected: '1', isHidden: false },
      { description: '"pwwkew" → 3',    input: '["pwwkew"]',     expected: '3', isHidden: false },
      { description: '"" → 0',          input: '[""]',           expected: '0', isHidden: false },
      { description: '"abcdefg" → 7',   input: '["abcdefg"]',    expected: '7', isHidden: true  },
    ],
  },
  {
    title:       'Merge Sorted Arrays',
    slug:        'merge-sorted-arrays',
    difficulty:  'hard',
    category:    'javascript',
    xpReward:    125,
    estimatedMinutes: 25,
    description: `Write a function \`mergeSorted(arr1, arr2)\` that merges two sorted arrays into one sorted array.\n\n**Example:**\n\`\`\`\nmergeSorted([1,3,5], [2,4,6])  // → [1,2,3,4,5,6]\nmergeSorted([], [1,2])          // → [1,2]\n\`\`\``,
    starterCode: `function mergeSorted(arr1, arr2) {\n  // Your code here\n}`,
    constraints: '- Both input arrays are sorted\n- Do not use sort() after merging\n- O(n+m) time complexity',
    testCases: [
      { description: '[1,3,5], [2,4,6] → [1,2,3,4,5,6]', input: '[[1,3,5], [2,4,6]]', expected: '[1,2,3,4,5,6]', isHidden: false },
      { description: '[], [1,2] → [1,2]',                 input: '[[], [1,2]]',       expected: '[1,2]',         isHidden: false },
      { description: '[1], [1] → [1,1]',                  input: '[[1], [1]]',        expected: '[1,1]',         isHidden: false },
      { description: '[5,10], [1,3] → [1,3,5,10]',        input: '[[5,10], [1,3]]',   expected: '[1,3,5,10]',    isHidden: true  },
    ],
  },
  {
    title:       'Fibonacci Sequence',
    slug:        'fibonacci',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    100,
    estimatedMinutes: 18,
    description: `Write a function \`fibonacci(n)\` that returns the nth Fibonacci number (0-indexed).\n\n**Example:**\n\`\`\`\nfibonacci(0)   // → 0\nfibonacci(1)   // → 1\nfibonacci(6)   // → 8\n\`\`\``,
    starterCode: `function fibonacci(n) {\n  // Your code here\n}`,
    constraints: '- Optimize for performance\n- Use memoization if possible\n- n >= 0',
    testCases: [
      { description: 'fibonacci(0) → 0',  input: '[0]', expected: '0',  isHidden: false },
      { description: 'fibonacci(1) → 1',  input: '[1]', expected: '1',  isHidden: false },
      { description: 'fibonacci(6) → 8',  input: '[6]', expected: '8',  isHidden: false },
      { description: 'fibonacci(10) → 55', input: '[10]', expected: '55', isHidden: true },
    ],
  },
  {
    title:       'Valid Parentheses',
    slug:        'valid-parentheses',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    100,
    estimatedMinutes: 20,
    description: `Write a function \`isValidParentheses(s)\` that checks if parentheses, brackets, and braces are properly closed and ordered.\n\n**Example:**\n\`\`\`\nisValidParentheses("()")       // → true\nisValidParentheses("([{}])")   // → true\nisValidParentheses("([)]")     // → false\n\`\`\``,
    starterCode: `function isValidParentheses(s) {\n  // Your code here\n}`,
    constraints: '- Check (), [], {}\n- Must be properly closed\n- Use a stack approach',
    testCases: [
      { description: '"()" → true',       input: '["()"]',       expected: 'true',  isHidden: false },
      { description: '"([{}])" → true',   input: '["([{}])"]',   expected: 'true',  isHidden: false },
      { description: '"([)]" → false',    input: '["([)]"]',     expected: 'false', isHidden: false },
      { description: '"{[]}" → true',     input: '["{[]}"]',     expected: 'true',  isHidden: true  },
    ],
  },
  {
    title:       'Binary Search',
    slug:        'binary-search',
    difficulty:  'hard',
    category:    'javascript',
    xpReward:    150,
    estimatedMinutes: 25,
    description: `Write a function \`binarySearch(arr, target)\` that returns the index of target in a sorted array, or -1 if not found.\n\n**Example:**\n\`\`\`\nbinarySearch([1,3,5,7,9], 5)   // → 2\nbinarySearch([1,3,5,7,9], 4)   // → -1\n\`\`\``,
    starterCode: `function binarySearch(arr, target) {\n  // Your code here\n}`,
    constraints: '- Array is sorted\n- O(log n) time complexity\n- No linear search',
    testCases: [
      { description: '[1,3,5,7,9], 5 → 2',    input: '[[1,3,5,7,9], 5]',   expected: '2',  isHidden: false },
      { description: '[1,3,5,7,9], 4 → -1',   input: '[[1,3,5,7,9], 4]',   expected: '-1', isHidden: false },
      { description: '[1], 1 → 0',            input: '[[1], 1]',           expected: '0',  isHidden: false },
      { description: '[1,2,3,4,5], 5 → 4',    input: '[[1,2,3,4,5], 5]',   expected: '4',  isHidden: true  },
    ],
  },
  {
    title:       'Capitalize First Letter',
    slug:        'capitalize-string',
    difficulty:  'easy',
    category:    'javascript',
    xpReward:    40,
    estimatedMinutes: 3,
    description: `Write a function \`capitalize(str)\` that returns the string with the first letter capitalized.\n\n**Example:**\n\`\`\`\ncapitalize("hello")   // → "Hello"\ncapitalize("world")   // → "World"\ncapitalize("DONE")    // → "Done"\n\`\`\``,
    starterCode: `function capitalize(str) {\n  // Your code here\n}`,
    constraints: '- Handle single character strings\n- Lowercase rest of string',
    testCases: [
      { description: '"hello" → "Hello"',  input: '["hello"]',  expected: '"Hello"',  isHidden: false },
      { description: '"world" → "World"',  input: '["world"]',  expected: '"World"',  isHidden: false },
      { description: '"a" → "A"',          input: '["a"]',      expected: '"A"',      isHidden: false },
      { description: '"DONE" → "Done"',    input: '["DONE"]',   expected: '"Done"',   isHidden: true  },
    ],
  },
  {
    title:       'Power Function',
    slug:        'power-function',
    difficulty:  'medium',
    category:    'javascript',
    xpReward:    75,
    estimatedMinutes: 15,
    description: `Write a function \`power(base, exp)\` that returns base raised to the power of exp.\n\n**Example:**\n\`\`\`\npower(2, 3)   // → 8\npower(5, 0)   // → 1\npower(2, -1)  // → 0.5\n\`\`\``,
    starterCode: `function power(base, exp) {\n  // Your code here\n}`,
    constraints: '- Do not use Math.pow()\n- Handle negative exponents\n- Base can be negative or decimal',
    testCases: [
      { description: 'power(2, 3) → 8',      input: '[2, 3]',   expected: '8',   isHidden: false },
      { description: 'power(5, 0) → 1',      input: '[5, 0]',   expected: '1',   isHidden: false },
      { description: 'power(2, -1) → 0.5',   input: '[2, -1]',  expected: '0.5', isHidden: false },
      { description: 'power(3, 3) → 27',     input: '[3, 3]',   expected: '27',  isHidden: true  },
    ],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await Challenge.deleteMany({});
    console.log('🗑  Cleared existing challenges');

    const inserted = await Challenge.insertMany(CHALLENGES);
    console.log(`🌱 Seeded ${inserted.length} challenges successfully`);

    await mongoose.disconnect();
    console.log('👋 Disconnected');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();