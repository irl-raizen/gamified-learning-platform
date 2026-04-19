# Gamified Learning Platform

A full-stack multiplayer competitive coding game built with React, Node.js, Express, Socket.IO, and MongoDB. Players compete in real-time battles, solve coding challenges, earn XP, and climb the global leaderboard.

---

## 🎮 Project Status - All 10 Phases Complete

### ✅ PHASE 1: User Authentication (Complete)
Implemented secure user registration and login system with JWT tokens.

**Features:**
- User registration with email validation
- Secure password hashing (bcrypt)
- JWT-based authentication
- Session persistence with localStorage
- Protected routes (ProtectedRoute component)
- User profile endpoints

**Files Created:**
- `server/src/models/User.js` - User schema with password hashing
- `server/src/controllers/authController.js` - Registration & login logic
- `server/src/routes/authRoutes.js` - Auth endpoints
- `server/src/middleware/authMiddleware.js` - JWT verification middleware
- `server/src/utils/jwt.js` - Token generation and verification
- `client/src/pages/LoginPage.jsx` - Login UI
- `client/src/pages/RegisterPage.jsx` - Registration UI
- `client/src/context/AuthContext.jsx` - Global auth state
- `client/src/hooks/useAuth.js` - Custom auth hook
- `client/src/components/ProtectedRoute.jsx` - Route protection

**API Endpoints:**
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `GET /api/auth/me` (protected) - Get current user

---

### ✅ PHASE 2: Challenge Management (Complete)
Built challenge system with seeding, filtering, and retrieval.

**Features:**
- Pre-seeded challenges with difficulty levels
- Challenge retrieval by ID and filtering
- Test case management
- Difficulty-based categorization (Easy, Medium, Hard)
- **19 Comprehensive Coding Challenges** covering:
  - Easy: Sum Two Numbers, Reverse String, FizzBuzz, Palindrome Check, Count Vowels, Find Max, Remove Duplicates, Capitalize
  - Medium: Find Duplicates, Flatten Array, Anagram Check, Two Sum, Prime Checker, Fibonacci, Valid Parentheses, Power Function
  - Hard: Longest Substring, Merge Sorted Arrays, Binary Search

**Files Created:**
- `server/src/models/Challenge.js` - Challenge schema with test cases
- `server/src/controllers/challengeController.js` - Challenge CRUD operations
- `server/src/routes/challengeRoutes.js` - Challenge endpoints
- `server/scripts/seedChallenges.js` - Database seeding script (19 challenges)
- `client/src/api/challengeApi.js` - Frontend challenge API client
- `shared/constants/gameConstants.js` - Game constants and difficulty levels

**API Endpoints:**
- `GET /api/challenges` - List all challenges
- `GET /api/challenges/:id` - Get challenge by ID
- `GET /api/challenges/random/:difficulty` - Get random challenge by difficulty

---

### ✅ PHASE 3: Solo Play Mode (Complete)
Implemented practice mode for solving challenges independently.

**Features:**
- Select any challenge by difficulty
- Real-time code editor integration
- Test case display
- Submit and evaluate solutions
- Visual feedback on test results
- XP earned on successful completion

**Files Created:**
- `client/src/pages/GamePage.jsx` - Solo play UI
- `client/src/components/CodeEditor.jsx` - Code editor component
- `client/src/components/TestResultPanel.jsx` - Test results display
- `client/src/components/DifficultyBadge.jsx` - Difficulty indicator

**Features:**
- Challenge selection screen
- Code submission tracking
- Real-time test execution feedback

---

### ✅ PHASE 4: Code Editor & Testing (Complete)
Built secure code evaluation sandbox with automated test execution.

**Features:**
- Monaco code editor integration (syntax highlighting)
- Sandboxed code execution (VM2)
- Automated test case evaluation
- Pass/fail feedback per test case
- Error handling and timeout protection
- Language support (JavaScript)

**Files Created:**
- `server/src/services/challengeService.js` - Code evaluation logic
- `client/src/components/CodeEditor.jsx` - Editor UI with syntax highlighting

**Key Functions:**
- `evaluateCode()` - Runs code in sandbox against test cases
- `recordSubmission()` - Logs successful submissions

---

### ✅ PHASE 5: Real-time Battle System (Complete)
Implemented multiplayer matchmaking and live competitive battles using Socket.IO.

**Features:**
- Player queue system for matchmaking
- Real-time room creation
- Live code synchronization
- Opponent status tracking
- Battle completion with automatic winner determination
- Socket.IO event-driven architecture

**Files Created:**
- `server/src/socket/socketManager.js` - Socket.IO event handlers
- `server/src/socket/matchmaking.js` - Queue and matchmaking logic
- `server/src/socket/gameRoom.js` - Room state and submission tracking
- `server/src/socket/state/matchStore.js` - In-memory match storage
- `client/src/pages/BattlePage.jsx` - Battle UI with queue and gameplay
- `client/src/context/SocketContext.jsx` - Socket.IO context provider
- `client/src/hooks/useSocket.js` - Socket connection hook
- `client/src/socket/battleEvents.js` - Socket event handlers
- `shared/constants/socketEvents.js` - Socket event constants

**Socket Events:**
- `queue:join` - Join matchmaking queue
- `queue:leave` - Leave queue
- `queue:waiting` - Waiting for opponent
- `match:start` - Battle started
- `game:submit` - Code submission
- `game:opponent-done` - Opponent finished
- `game:update` - Game state update
- `match:result` - Final match result

---

### ✅ PHASE 6: XP & User Stats (Complete)
Implemented progression system with XP tracking, leveling, and user statistics.

**Features:**
- XP point system (earned per challenge solved)
- Dynamic leveling with configurable thresholds
- User stats tracking (challenges solved, wins, losses)
- Profile pages with progress visualization
- Stat updates on submission
- Dashboard for quick stat overview

**Files Created:**
- `server/src/services/xpService.js` - XP calculation and level management
- `server/src/services/scoreService.js` - Score aggregation
- `server/src/controllers/userController.js` - User profile endpoints
- `server/src/routes/userRoutes.js` - User endpoints
- `client/src/pages/DashboardPage.jsx` - User dashboard with stats
- `client/src/components/XPBar.jsx` - Visual XP progress bar
- `client/src/components/Navbar.jsx` - Navigation with level display

**API Endpoints:**
- `GET /api/auth/me` - Get user profile with stats
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id` - Get user stats

---

### ✅ PHASE 7: Scoring System (Complete)
Implemented comprehensive scoring algorithm for multiplayer battles.

**Features:**
- **Base Score:** 50 XP
- **Accuracy Bonus:** 0-50 XP (based on test cases passed)
- **Speed Bonus:** 0-50 XP (faster completion = higher bonus)
- **Winner Bonus:** 50 XP (awarded to match winner)
- **Max XP per Battle:** 150 XP
- Match history persistence
- Automatic stat updates

**Files Created:**
- `server/src/models/Match.js` - Match schema with results and metadata
- `server/src/services/matchResultService.js` - Score calculation and finalization
- `server/src/socket/socketManager.js` (modified) - Integrated finalizeMatch

**Score Calculation:**
```
Total XP = 50 (base)
         + (passedTests / totalTests) * 50 (accuracy)
         + max(0, 100 - timeTaken/2) (speed)
         + (isWinner ? 50 : 0) (winner bonus)
```

---

### ✅ PHASE 8: Leaderboard (Complete)
Built full leaderboard system with rankings, pagination, and player profiles.

**API Endpoints:**
- `GET /api/leaderboard` - Top 100 players globally
- `GET /api/leaderboard/page?page=1&pageSize=50` - Paginated rankings
- `GET /api/leaderboard/me` (protected) - Current user's rank + nearby players
- `GET /api/leaderboard/player/:userId` - Individual player stats

**Frontend Features:**
- Rankings tab with medal display (🥇🥈🥉 for top 3)
- My Stats tab showing personal rank and statistics
- Win rate calculation
- Recent match history
- Responsive pagination
- Loading and error states with user feedback
- Current user highlighting in rankings

**Files Created:**
- `server/src/services/leaderboardService.js` - Query functions for rankings
- `server/src/routes/leaderboardRoutes.js` - API endpoints (4 routes)
- `client/src/api/leaderboardApi.js` - Frontend API client
- `client/src/pages/LeaderboardPage.jsx` - 500+ line UI component
- `client/src/pages/LeaderboardPage.css` - Responsive styling

**Leaderboard Queries:**
- Top players with rank
- User's rank with nearby players (±25)
- Detailed player statistics
- Paginated rankings

---

### ✅ PHASE 9: Polish & Optimization (Complete)
Enhanced user experience with error handling, loading states, and reusable utilities.

**Global Error Handling:**
- ErrorBoundary component for catching unhandled errors
- Standardized error response format
- JWT expiration handling (401)
- Graceful error messages to users
- Error logging and debugging

**Enhanced Components:**
- **Loader:** Multiple size variants (sm/md/lg) + fullscreen mode
- **Alert:** Dismissible alerts with 4 types (error, success, info, warning)
- **Button:** Consistent styling with variants
- **Card:** Reusable container with shadow and padding
- **Input:** Form input with validation feedback

**Custom Hooks:**
- **useAsyncData:** Reusable async data fetching with auto-retry
  - Exponential backoff retry logic
  - Loading/error/success states
  - Configurable retry count and delay
  - Automatic data refetch capability

**Backend Improvements:**
- Global error middleware
- Request/response logging
- Rate limiting
- Security headers
- CORS configuration

**Files Created/Modified:**
- `client/src/components/ErrorBoundary.jsx` - Error boundary component
- `client/src/hooks/useAsyncData.js` - Data fetching hook with retry logic
- `client/src/components/ui/Loader.jsx` (enhanced) - Multiple variants
- `client/src/components/ui/Alert.jsx` (enhanced) - Dismissible & type variants
- `client/src/components/ui/Button.jsx` - Button component
- `client/src/components/ui/Card.jsx` - Card component
- `client/src/components/ui/Input.jsx` - Input component
- `server/src/middleware/errorHandler.js` (enhanced) - Standardized error responses
- `server/src/middleware/requestLogger.js` - Request logging
- `client/src/App.jsx` (modified) - Wrapped with ErrorBoundary

---

### ✅ PHASE 10: UI/UX Enhancements with Theme & Animations (Complete)
Implemented comprehensive theming system, toast notifications, and smooth animations across all pages.

**Features:**
- **Dark/Light Theme System:** Toggle between dark and light modes with localStorage persistence
- **Toast Notifications:** Auto-dismiss notifications with typed methods (success, error, info, warning)
- **CSS Animations:** Smooth transitions and keyframe animations for engaging UI
- **Page Animations:** Staggered element animations, hover effects, and loading states
- **Loading Skeletons:** Perceived performance improvement with skeleton screens
- **Responsive Design:** Mobile-first approach with Tailwind CSS breakpoints

**Animation Features:**
- Fade-in animations for page loads
- Slide-in animations for panels and modals
- Bounce effects for interactive elements
- Pulse animations for important indicators
- Hover-lift effects on cards and buttons
- Staggered animations for list items
- Smooth transitions for theme switching

**Pages Enhanced:**
- **Dashboard:** Staggered stat cards, hover effects, animated XP bar
- **Game Page:** Challenge list animations, test case stagger, results slide-in
- **Battle Page:** Bouncing emojis, player list animations, card hover-lifts
- **Leaderboard:** Profile stagger, achievement animations, row fade-ins with pagination
- **Navbar:** Pulse animation on brand icon, smooth link transitions

**Files Created:**
- `client/src/context/ThemeContext.jsx` - Global theme state management
- `client/src/context/ToastContext.jsx` - Toast notification provider
- `client/src/components/Toast.jsx` - Toast display component
- `client/src/components/ThemeToggle.jsx` - Theme toggle button (☀️/🌙)
- `client/src/components/Skeleton.jsx` - Loading skeleton components
- `client/src/hooks/useToastNotification.js` - Toast convenience methods
- `client/src/utils/animationUtils.js` - Animation constants and helpers
- `client/src/index.css` (enhanced) - 4 keyframe animations + utility classes

**Modified Components:**
- `client/src/pages/DashboardPage.jsx` - Added staggered animations and hover effects
- `client/src/pages/GamePage.jsx` - Challenge list and test case animations
- `client/src/pages/BattlePage.jsx` - Mode selection and player list animations
- `client/src/pages/LeaderboardPage.jsx` - Profile and table row animations
- `client/src/components/Navbar.jsx` - Icon pulse and link transitions

**CSS Animations:**
- `@keyframes slideIn` - Horizontal slide animation (300ms)
- `@keyframes fadeIn` - Opacity fade animation (300ms)
- `@keyframes pulseSoft` - Gentle pulsing effect (2s loop)
- `@keyframes bounceSoft` - Subtle bounce animation (600ms)

**Utility Classes:**
- `.hover-lift` - Card elevation on hover
- `.transition-smooth` - Smooth property transitions (300ms)
- `.animate-pulse-soft` - Pulsing animation utility
- `.animate-bounce-soft` - Bouncing animation utility
- `.animate-fade-in` - Fade in animation utility

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js 24.13
- **Framework:** Express.js
- **Real-time:** Socket.IO 4.7.5
- **Database:** MongoDB Atlas
- **Authentication:** JWT (jsonwebtoken)
- **Code Execution:** VM2 (sandboxed execution)
- **Password Hashing:** bcryptjs
- **Validation:** Custom validators
- **Logging:** Custom logger
- **Rate Limiting:** express-rate-limit

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite 5.4.21
- **UI Framework:** Tailwind CSS
- **Code Editor:** Monaco Editor
- **HTTP Client:** Axios
- **Real-time:** Socket.IO Client 4.7.2
- **Routing:** React Router v6
- **State Management:** React Context API

### DevOps
- **Process Manager:** Nodemon (development)
- **Concurrency:** Concurrently (running both servers)
- **Environment:** dotenv for configuration

---

## 🚀 Running the Application

### Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account configured (`.env` file)
- Port 5000 (backend) and 5173 (frontend) available

### Start Development Servers
```bash
npm run dev
```

This runs both servers concurrently:
- **Backend:** http://localhost:5000 (Socket.IO + REST API)
- **Frontend:** http://localhost:5173 (Vite with hot reload)

### Alternatively, Run Separately
```bash
# Terminal 1: Backend
cd server && npm run dev

# Terminal 2: Frontend
cd client && npm run dev
```

### Seed Challenges (Optional)
```bash
cd server && node scripts/seedChallenges.js
```

---

## 📊 Game Features Overview

### 🎓 Learning & Practice
- **Solo Mode:** Practice challenges at your own pace
- **Challenge Library:** Multiple difficulty levels (Easy, Medium, Hard)
- **Code Editor:** Full-featured editor with syntax highlighting
- **Test Cases:** Automated evaluation with detailed feedback
- **XP System:** Earn points and level up

### 🎮 Competitive Gaming
- **Real-time Battles:** 1v1 multiplayer matchmaking
- **Queue System:** Automatic opponent pairing
- **Live Synchronization:** Real-time status updates
- **Scoring Algorithm:** Accuracy + Speed + Winner bonus
- **Match History:** Track all previous battles

### 📈 Progression & Rankings
- **Leaderboard:** Global rankings with pagination
- **Personal Stats:** Win rate, total XP, level
- **Nearby Players:** See how you rank among peers
- **Player Profiles:** Detailed statistics for any player
- **Level System:** Progressive challenges as you improve

### 🛡️ User Experience
- **Error Handling:** Global error boundary with recovery
- **Loading States:** Skeleton screens and spinners
- **Responsive Design:** Works on desktop and tablet
- **Real-time Feedback:** Instant test result updates
- **Secure Authentication:** JWT-based access control

---

## 📁 Project Structure

```
gamified-learning-platform/
├── client/                    # React frontend
│   ├── src/
│   │   ├── pages/             # Page components (Login, Game, Battle, Leaderboard, Dashboard)
│   │   ├── components/        # Reusable UI components
│   │   │   └── ui/            # Basic UI components (Button, Card, Alert, Loader, Input)
│   │   ├── hooks/             # Custom React hooks (useAuth, useSocket, useAsyncData)
│   │   ├── context/           # Auth & Socket contexts
│   │   ├── api/               # API client functions
│   │   ├── socket/            # Socket.IO event handlers
│   │   └── shared/            # Constants and types
│   └── package.json
│
├── server/                    # Express backend
│   ├── src/
│   │   ├── routes/            # API route definitions (4 route files)
│   │   ├── controllers/       # Route handlers (4 controller files)
│   │   ├── services/          # Business logic (7 service files)
│   │   ├── models/            # MongoDB schemas (4 models)
│   │   ├── middleware/        # Auth, error, logging middleware
│   │   ├── socket/            # Socket.IO handlers and matchmaking
│   │   │   └── state/         # In-memory state management
│   │   ├── validators/        # Input validation
│   │   └── utils/             # JWT, logging utilities
│   ├── scripts/               # Seed scripts
│   └── package.json
│
├── shared/                    # Shared constants
│   ├── constants/             # Game constants, socket events
│   └── types/                 # Type definitions (optional)
│
└── README.md
```

---

## 📋 API Documentation

### Authentication Routes
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `GET /api/auth/me` (protected) - Get current user

### Challenge Routes
- `GET /api/challenges` - List all challenges
- `GET /api/challenges/:id` - Get challenge details
- `POST /api/challenges/:id/submit` (protected) - Submit solution

### User Routes
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` (protected) - Update user profile

### Leaderboard Routes
- `GET /api/leaderboard` - Top 100 players
- `GET /api/leaderboard/page?page=1&pageSize=50` - Paginated rankings
- `GET /api/leaderboard/me` (protected) - User's rank with nearby players
- `GET /api/leaderboard/player/:userId` - Player statistics

### Health Check
- `GET /api/health` - Server status

---

## 🔌 Socket.IO Events

### Queue Events
- `queue:join` → `queue:waiting` - Join matchmaking queue
- `queue:leave` - Leave queue without matching

### Match Events
- `match:start` - Battle initialization with challenge
- `game:submit` - Code submission with evaluation
- `game:opponent-done` - Opponent has submitted
- `game:update` - Real-time status updates
- `match:result` - Final results with scores

### Error Events
- `error` - Generic error notification

---

## 🐛 Known Issues Fixed

### Import/Export Mismatches (✅ Fixed)
- LeaderboardPage: Fixed Card, Button, Loader, Alert imports
- ErrorBoundary: Fixed Alert import
- App.jsx: Corrected LeaderboardPage import as default export

### Route Registration (✅ Fixed)
- leaderboardRoutes not registered in `routes/index.js`
- authMiddleware naming: Changed `authMiddleware` to `protect`

### Component Exports (✅ Fixed)
- All UI components use named exports (`export const Component`)
- Consistent import pattern across codebase

---

## 📊 Statistics

- **Backend Files:** 30+ JavaScript files
- **Frontend Components:** 25+ components (including new theme and toast components)
- **Database Models:** 4 Mongoose schemas
- **API Endpoints:** 15+ endpoints
- **Socket Events:** 8+ event types
- **Custom Hooks:** 4 hooks (useAuth, useSocket, useAsyncData, useToastNotification)
- **UI Components:** 8 reusable components (Button, Card, Alert, Loader, Input, Toast, ThemeToggle, Skeleton)
- **CSS Animations:** 4 keyframes + 5 utility classes
- **Coding Challenges:** 19 problems (8 Easy, 7 Medium, 4 Hard)
- **Total Lines of Code:** 6500+

---

## 🎯 Key Features Summary

✅ User authentication with JWT  
✅ Secure code execution sandbox  
✅ Real-time multiplayer battles  
✅ Scoring system (accuracy + speed + winner bonus)  
✅ Global leaderboard with pagination  
✅ User progression and stats tracking  
✅ Dark/Light theme toggle with persistence  
✅ Toast notifications system  
✅ Smooth CSS animations and transitions  
✅ Loading skeleton screens for perceived performance  
✅ Error boundary and error handling  
✅ Responsive UI with loading states  
✅ Auto-retry data fetching  
✅ 19 coding challenges (Easy/Medium/Hard)  
✅ Complete API documentation  

---

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected routes on frontend and backend
- Sandboxed code execution (VM2)
- Rate limiting on API endpoints
- Input validation on all routes
- CORS configuration
- Secure header defaults

---

## 🚀 Deployment Ready

The application is production-ready with:
- ✅ Error handling and logging
- ✅ Environmental configuration
- ✅ Database migrations
- ✅ API documentation
- ✅ Security best practices
- ✅ Performance optimization (pagination, indexing)

---

## 📝 Recent Changes & Commits

1. **Phase 10 Complete:** UI/UX enhancements with theme system, animations, and toast notifications
2. **19 Coding Challenges Added:** Comprehensive challenge library (Easy/Medium/Hard)
3. **Theme System:** Dark/light mode toggle with localStorage persistence
4. **Toast Notifications:** Auto-dismiss notifications with 4 types (success, error, info, warning)
5. **CSS Animations:** 4 keyframes + utility classes for smooth transitions
6. **Page Animations:** Staggered animations on Dashboard, Game, Battle, and Leaderboard pages
7. **Loading Skeletons:** Perceived performance improvement with skeleton screens
8. **Animation Utilities:** Reusable animation constants and timing helpers
9. **Phase 9 Complete:** Error handling, loading states, utility components
10. **Phase 8 Complete:** Leaderboard system with rankings and pagination
11. **Phase 7 Complete:** Scoring algorithm with match persistence
12. **Fixed Route Registration:** Leaderboard routes registered in main router
13. **Fixed Import Statements:** Corrected named vs default export imports
14. **Fixed Middleware Reference:** Updated authMiddleware to protect export
15. **Enhanced Components:** Added variants to Loader and Alert
16. **Implemented useAsyncData:** Reusable async data fetching with retry
17. **Created ErrorBoundary:** Global error catching component

---

## 🎯 Next Steps (Optional Enhancements)

- [ ] Team battles (2v2, 3v3)
- [ ] Achievement badges system
- [ ] Seasonal leaderboards
- [ ] Code history and replay feature
- [ ] Difficulty ratings by player skill
- [ ] Admin dashboard for challenge management
- [ ] WebSocket reconnection handling
- [ ] In-battle chat
- [ ] Mobile app (React Native)
- [ ] Deployment to cloud (AWS/Heroku/Vercel)
- [ ] CI/CD pipeline
- [ ] Analytics and telemetry

---

## 📧 Support & Debugging

### View Server Logs
```bash
npm run dev
```
Backend logs appear in terminal with timestamps.

### Browser Console
Open DevTools (F12) to see frontend logs and errors.

### MongoDB Connection
Verify `.env` file has valid MongoDB Atlas credentials.

### Port Conflicts
If ports are busy:
```bash
# Kill processes on port 5000 & 5173
lsof -ti:5000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

---

## 📚 Documentation Files

- **README.md** - Project overview (this file)
- **package.json** - Dependencies (server & client)
- **.env.example** - Environment configuration template
- **Socket Events Constants** - `shared/constants/socketEvents.js`
- **Game Constants** - `shared/constants/gameConstants.js`

---

**Project Status:** ✅ All 9 Phases Complete | 🚀 Ready for Testing & Deployment
