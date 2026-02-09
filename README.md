# StudyTracker Backend

A comprehensive backend for tracking coding practice across LeetCode and Codeforces platforms.

## 🚀 Features

- **Authentication**: Secure email/password authentication using NextAuth.js
- **User Management**: Profile management with college, batch, and platform handles
- **Daily Stats Tracking**: Automatic syncing of solved problems from LeetCode and Codeforces
- **Revision Logging**: Track daily revision counts with notes
- **Monthly Goals**: Set and track daily solve targets and revision goals
- **Problem Starring**: Mark important problems for quick reference
- **Background Jobs**: Automated daily snapshots at 23:59 IST
- **IST Timezone Support**: All dates handled in Indian Standard Time

## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Vercel account (for deployment and cron jobs)

## 🛠️ Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**

Copy `.env.local` and update the values:

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key_here
CRON_SECRET=your_cron_secret_here
TZ=Asia/Kolkata
```

3. **Run the development server:**
```bash
npm run dev
```

The server will start at `http://localhost:3000`.

## 📚 API Documentation

### Authentication

#### Register
- **POST** `/api/register`
- **Body**: `{ name, email, password, college?, batch?, platform_handles? }`
- **Response**: User object (without password)

#### Login
- **POST** `/api/auth/signin`
- Uses NextAuth.js credentials provider
- **Body**: `{ email, password }`

### User Management

#### Get Profile
- **GET** `/api/user/profile`
- **Auth**: Required
- **Response**: User profile with all fields

#### Update Profile
- **PUT** `/api/user/profile`
- **Auth**: Required
- **Body**: `{ name?, college?, batch?, platform_handles? }`

#### Get Monthly Goals
- **GET** `/api/user/goals`
- **Auth**: Required
- **Response**: Array of monthly goals

#### Update Monthly Goals
- **POST** `/api/user/goals`
- **Auth**: Required
- **Body**: `{ monthly_goals: [{ month, daily_solve_target, revision_target }] }`

### Stats & Problems

#### Sync Daily Stats
- **GET** `/api/stats/sync`
- **Auth**: Required
- Fetches today's submissions from LeetCode/Codeforces and saves to database

#### Get Daily Stats
- **GET** `/api/stats/daily?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
- **Auth**: Required
- **Response**: Array of daily stats with solved problems

#### Star/Unstar Problem
- **POST** `/api/problems/star`
- **Auth**: Required
- **Body**: `{ date, external_id }`
- Toggles the starred status of a specific problem

### Revision Tracking

#### Log Revision
- **POST** `/api/revision/log`
- **Auth**: Required
- **Body**: `{ date, count, note? }`
- Upserts revision data for any date

#### Get Revision History
- **GET** `/api/revision/history?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
- **Auth**: Required
- **Response**: Array of revision logs

### Cron Jobs

#### Daily Snapshot
- **GET** `/api/cron/snapshot`
- **Auth**: Bearer token (CRON_SECRET)
- Automatically runs at 23:59 IST via Vercel Cron
- Snapshots all users' daily stats

## 🗄️ Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  college: String,
  batch: String,
  platform_handles: {
    leetcode: String,
    codeforces: String
  },
  monthly_goals: [{
    month: String, // 'YYYY-MM'
    daily_solve_target: Number,
    revision_target: Number
  }]
}
```

### DailyStat
```javascript
{
  userId: ObjectId,
  date: Date,
  is_goal_met: Boolean,
  solved_problems: [{
    external_id: String,
    title: String,
    url: String,
    platform: String,
    difficulty: String,
    is_starred: Boolean,
    solved_at: Date
  }]
}
```

### RevisionLog
```javascript
{
  userId: ObjectId,
  date: Date,
  count: Number,
  note: String
}
```

## 🕐 Timezone Handling

All dates are stored and processed in **Indian Standard Time (IST, UTC+5:30)**. The `lib/dateUtils.js` provides utility functions for IST date operations.

## 🔒 Security Notes

1. **Change default secrets** in `.env.local` before deployment
2. **CRON_SECRET** should be set in Vercel environment variables
3. Passwords are hashed using bcryptjs with 10 salt rounds
4. All API routes (except register) require authentication

## 🚢 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The cron job will automatically be configured via `vercel.json`.

## 📝 Notes

- LeetCode API is unofficial and may change
- Codeforces API is official and stable
- The cron job ensures data is saved even if users don't visit the site
- All dates use IST timezone for consistency

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT
