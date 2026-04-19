// server/scripts/addLanguageSupport.js
// Migration script to add multi-language support to existing challenges
// Run from server/: npm run seed (will run through Node)
// Or directly: node scripts/addLanguageSupport.js

import { fileURLToPath } from 'url';
import path              from 'path';
import dotenv            from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

import mongoose    from 'mongoose';
import { Challenge } from '../src/models/Challenge.js';

const LANGUAGE_TEMPLATES = {
  javascript: {
    sum: `function add(a, b) {\n  return a + b;\n}`,
    reverse: `function reverseString(str) {\n  return str.split('').reverse().join('');\n}`,
    fizzbuzz: `function fizzBuzz(n) {\n  if (n % 15 === 0) return 'FizzBuzz';\n  if (n % 3 === 0) return 'Fizz';\n  if (n % 5 === 0) return 'Buzz';\n  return n.toString();\n}`,
    duplicates: `function findDuplicates(arr) {\n  const seen = new Set();\n  const duplicates = new Set();\n  for (const num of arr) {\n    if (seen.has(num)) duplicates.add(num);\n    seen.add(num);\n  }\n  return Array.from(duplicates);\n}`,
  },
  python: {
    sum: `def add(a, b):\n    return a + b`,
    reverse: `def reverseString(s):\n    return s[::-1]`,
    fizzbuzz: `def fizzBuzz(n):\n    if n % 15 == 0:\n        return 'FizzBuzz'\n    elif n % 3 == 0:\n        return 'Fizz'\n    elif n % 5 == 0:\n        return 'Buzz'\n    else:\n        return str(n)`,
    duplicates: `def findDuplicates(arr):\n    seen = set()\n    duplicates = set()\n    for num in arr:\n        if num in seen:\n            duplicates.add(num)\n        seen.add(num)\n    return sorted(list(duplicates))`,
  },
  cpp: {
    sum: `#include <iostream>\nusing namespace std;\nint add(int a, int b) {\n  return a + b;\n}`,
    reverse: `#include <string>\nusing namespace std;\nstring reverseString(string s) {\n  reverse(s.begin(), s.end());\n  return s;\n}`,
    fizzbuzz: `#include <string>\nusing namespace std;\nstring fizzBuzz(int n) {\n  if (n % 15 == 0) return "FizzBuzz";\n  if (n % 3 == 0) return "Fizz";\n  if (n % 5 == 0) return "Buzz";\n  return to_string(n);\n}`,
    duplicates: `#include <vector>\n#include <set>\nusing namespace std;\nvector<int> findDuplicates(vector<int> arr) {\n  set<int> seen, duplicates;\n  for (int num : arr) {\n    if (seen.count(num)) duplicates.insert(num);\n    seen.insert(num);\n  }\n  return vector<int>(duplicates.begin(), duplicates.end());\n}`,
  },
  java: {
    sum: `public class Solution {\n  public static int add(int a, int b) {\n    return a + b;\n  }\n}`,
    reverse: `public class Solution {\n  public static String reverseString(String s) {\n    return new StringBuilder(s).reverse().toString();\n  }\n}`,
    fizzbuzz: `public class Solution {\n  public static String fizzBuzz(int n) {\n    if (n % 15 == 0) return "FizzBuzz";\n    if (n % 3 == 0) return "Fizz";\n    if (n % 5 == 0) return "Buzz";\n    return Integer.toString(n);\n  }\n}`,
    duplicates: `import java.util.*;\npublic class Solution {\n  public static List<Integer> findDuplicates(int[] arr) {\n    Set<Integer> seen = new HashSet<>();\n    Set<Integer> dups = new LinkedHashSet<>();\n    for (int num : arr) {\n      if (!seen.add(num)) dups.add(num);\n    }\n    return new ArrayList<>(dups);\n  }\n}`,
  },
};

// Supported languages for each challenge type
const CHALLENGE_LANGUAGES = {
  'sum-two-numbers': ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby'],
  'reverse-string': ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby'],
  'fizzbuzz': ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby'],
  'find-duplicates': ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust'],
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ MongoDB connected');
  } catch (err) {
    console.error('✗ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

const migrate = async () => {
  await connectDB();

  try {
    const challenges = await Challenge.find({});
    console.log(`Found ${challenges.length} challenges to update...`);

    for (const challenge of challenges) {
      const languages = CHALLENGE_LANGUAGES[challenge.slug] || ['javascript'];
      
      // Initialize starter codes for all languages if not set
      if (!challenge.starterCodes) {
        challenge.starterCodes = {};
      }

      for (const lang of languages) {
        if (!challenge.starterCodes[lang]) {
          // Use template if available, otherwise default placeholder
          const template = LANGUAGE_TEMPLATES[lang]?.[challenge.slug.split('-')[0]];
          challenge.starterCodes[lang] = template || `// Implement solution in ${lang}`;
        }
      }

      // Set supported languages
      challenge.supportedLanguages = languages;
      challenge.executionType = 'judge0';

      await challenge.save();
      console.log(`✓ Updated: ${challenge.title} (${languages.length} languages)`);
    }

    console.log('\n✓ Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error('✗ Migration failed:', err.message);
    process.exit(1);
  }
};

migrate();
