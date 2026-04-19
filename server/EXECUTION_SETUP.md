# Code Execution Setup Guide

This guide explains how to set up code execution for the Gamified Coding Platform. You have two options: **Local Execution** (default, no setup) or **Judge0 Cloud API** (supports more languages).

## Option 1: Local Execution (RECOMMENDED - No Setup Required)

**Advantages:**
- ✅ No external API keys needed
- ✅ Works completely offline
- ✅ Free tier has no limits
- ✅ Fast for small submissions
- ✅ No account creation required
- ✅ Secure (code runs in sandbox)

**Disadvantages:**
- Limited languages (JavaScript, Python, TypeScript, HTML/CSS)
- Requires Python 3 installed (for Python challenges)
- No C++/Java/Go/Rust support without compilers

**Setup:**

1. **Install Python 3** (if you want Python challenge support):

   **Linux/Ubuntu:**
   ```bash
   sudo apt-get update
   sudo apt-get install python3
   ```

   **macOS:**
   ```bash
   brew install python3
   ```

   **Windows:**
   - Download from https://www.python.org/downloads/
   - Run installer and check "Add Python to PATH"

2. **Verify Installation:**
   ```bash
   python3 --version  # Should show Python 3.x.x
   ```

3. **Configure .env.development:**
   ```bash
   # Leave JUDGE0_API_KEY empty or commented out
   # JUDGE0_API_KEY=
   ```

4. **Done!** The system will automatically use local execution.

---

## Option 2: Judge0 Cloud API

**Advantages:**
- ✅ Supports 60+ languages (C++, Java, Go, Rust, etc.)
- ✅ No local compiler setup needed
- ✅ Professional-grade execution

**Disadvantages:**
- Requires API key (account creation)
- Free tier: 100 requests/day
- Network dependent
- Slightly slower than local

**Setup:**

### Step 1: Create Judge0 Account

1. Go to: https://rapidapi.com/judge0-official/api/judge0-ce
2. Click **"Sign Up Free"** button
3. Create account (email + password)
4. Verify email

### Step 2: Get API Key

1. After signing in, click **"Code Snippets"** button (top right)
2. Under "X-RapidAPI-Key", you'll see your API key
3. Copy the full key (looks like: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

### Step 3: Configure .env.development

Open `server/.env.development` and add:

```bash
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_copied_api_key_here
JUDGE0_HOST=judge0-ce.p.rapidapi.com
```

### Step 4: Restart Server

```bash
npm run dev
```

You should see in logs:
```
Execution Service Initialized: { mode: 'JUDGE0 (Cloud)' }
```

---

## How It Works

### Local Execution Flow

```
User submits code
    ↓
Server receives request (languag e, code, testCases)
    ↓
Check: JUDGE0_API_KEY exists?
    ↓ NO → Use Local Execution
    ↓
JavaScript/TypeScript → Run in VM sandbox
Python → Execute via child_process (spawns python3)
HTML/CSS → Compare output with expected
SQL → Return "Not implemented" error
    ↓
Return test results
```

### Judge0 Execution Flow

```
User submits code
    ↓
Server receives request
    ↓
Check: JUDGE0_API_KEY exists?
    ↓ YES → Use Judge0 API
    ↓
Send code to Judge0 cloud
    ↓
Judge0 executes in sandbox
    ↓
Compare output with expected
    ↓
Return test results
```

---

## Supported Languages

### Fully Supported (Local + Judge0)

| Language      | Local | Judge0 | Setup Required |
|---------------|-------|--------|-----------------|
| JavaScript    | ✅    | ✅     | None            |
| TypeScript    | ✅    | ✅     | None            |
| Python        | ✅    | ✅     | python3 binary  |
| HTML/CSS      | ✅    | ✅     | None            |

### Judge0 Only (Cloud API)

| Language      | Local | Judge0 | Notes               |
|---------------|-------|--------|---------------------|
| C++           | ❌    | ✅     | gcc compiler needed |
| Java          | ❌    | ✅     | JDK needed locally  |
| Go            | ❌    | ✅     | Go compiler needed  |
| Rust          | ❌    | ✅     | Rust toolchain      |
| C             | ❌    | ✅     | gcc needed          |
| C#            | ❌    | ✅     | .NET needed         |
| PHP           | ❌    | ✅     | PHP CLI needed      |
| Swift         | ❌    | ✅     | Swift needed        |
| Kotlin        | ❌    | ✅     | Kotlin needed       |
| Ruby          | ❌    | ✅     | Ruby needed         |
| SQL           | ❌    | ❌     | Requires database   |
| R             | ❌    | ✅     | R needed            |

---

## Troubleshooting

### "Python is not installed"

**Solution:**
```bash
# Check Python is installed
python3 --version

# If not found, install it:
# Linux: sudo apt-get install python3
# macOS: brew install python3
# Windows: https://www.python.org/downloads/
```

### "Judge0 API key not working"

**Solution:**
1. Verify key is copied correctly from RapidAPI
2. Check `.env.development` has correct key (no extra spaces)
3. Verify account is active on RapidAPI
4. Check if free tier limit (100/day) is exceeded
5. Restart server: `npm run dev`

### "Language not supported"

**Solution:**
1. Use a supported language from the table above
2. For unsupported languages, enable Judge0 cloud API
3. Check server logs for specific error message

### "Timeout: code takes too long"

**Solution:**
- Local: Max 5 seconds per test case
- Judge0: Max 5 seconds per test case
- Check for infinite loops in test cases
- Optimize algorithm or increase timeout in code

---

## Best Practices

1. **Start with Local Execution**
   - No setup needed, works out of the box
   - Perfect for JavaScript and Python challenges

2. **Use Judge0 for Production**
   - More languages supported
   - Better for enterprise deployments
   - Upgrade to paid tier for unlimited requests

3. **Mix and Match**
   - Use local for common languages (JS, Python)
   - Use Judge0 for specialized languages (C++, Rust)

4. **Monitor API Usage**
   - RapidAPI dashboard shows request count
   - Free tier: 100 requests/day
   - One test case = 1 request

---

## Example Submissions

### JavaScript (Local)
```json
{
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript",
  "timeTaken": 15
}
```

### Python (Local)
```json
{
  "code": "def add(a, b):\n    return a + b",
  "language": "python",
  "timeTaken": 20
}
```

### C++ (Judge0 Only)
```json
{
  "code": "#include <iostream>\nint main() { ... }",
  "language": "cpp",
  "timeTaken": 30
}
```

---

## API Response Format

Both local and Judge0 return the same format:

```json
{
  "passed": true,
  "passedCount": 5,
  "totalCount": 5,
  "xpAwarded": 100,
  "testResults": [
    {
      "description": "Should add two numbers",
      "input": "[2, 3]",
      "expected": "5",
      "received": "5",
      "passed": true,
      "executionTime": 0.23,
      "error": null
    }
  ]
}
```

---

## Switching Between Local and Judge0

To switch execution modes, simply:

**Enable Judge0:**
```bash
# In .env.development
JUDGE0_API_KEY=your_api_key
```

**Disable Judge0 (use Local):**
```bash
# In .env.development
JUDGE0_API_KEY=
# Or leave commented out
```

Then restart the server: `npm run dev`

---

## Monitoring

Check server logs to see which execution mode is active:

```
Execution Service Initialized: {
  mode: 'LOCAL (Offline)',
  message: 'Using local sandbox execution...'
}
```

Or:

```
Execution Service Initialized: {
  mode: 'JUDGE0 (Cloud)',
  message: 'Using Judge0 cloud API...'
}
```

---

**Questions?** Check the main README.md for more information.
