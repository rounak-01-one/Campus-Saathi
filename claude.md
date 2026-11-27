# CLAUDE.md — CampusSaathi Project Guidelines & Architecture Manual

> **Project**: CampusSaathi — AI-Powered College Campus Assistant & ERP Platform  
> **Development Methodology**: Spec-Driven Development (SDD) with Human-in-the-Loop Verification  
> **Repository Root**: `C:\Users\priyanshu kumar\.gemini\antigravity\scratch\CampusSaathi`  
> **Current Status**: **Fully Built, Tested & Deployed in Production**  
> **Live Production URL**: [https://campus-saathi-one.vercel.app/](https://campus-saathi-one.vercel.app/)  
> **Active Environment**: Express Server (`http://localhost:5000`) | Vite Client (`http://localhost:5173`) | MongoDB Atlas / Local (`mongodb://localhost:27017/campussaathi`)

---

## 1. Project Vision & Core Architecture

**CampusSaathi** is an integrated, full-stack digital companion and campus ERP platform designed for engineering college students and administrators. It unites structured institutional data with generative intelligence:

1. **Mock College ERP**: 20 rich Mongoose collections modeling real-world student life (attendance, internal/external marks, weekly timetables, assignment tracking, semester exams, campus events, bus routes, holidays, resources).
2. **Student Self-Service Portal**: Interactive dashboard featuring KPI widgets, progress meters (75% attendance threshold alerts), SGPA charts, resource downloads, and profile/settings management.
3. **Dual-Mode AI Chatbot**:
   - **College Saathi**: Campus ERP assistant. Strictly resolves queries against the student's authenticated database records and approved college FAQs. Never hallucinates private academic records.
   - **Student Saathi**: Real Google Gemini AI assistant (powered by Google Gemini 2.5 Flash / 1.5 Flash). Answers general queries, coding questions, syllabus breakdowns, study schedules, and career roadmaps just like the real Google Gemini chatbot.
4. **Interactive Voice & Audio**: Native Web Speech API integration providing Speech-to-Text (STT microphone input) and SpeechSynthesis (TTS voice playback).
5. **Administrative Command Center**: Comprehensive suite for managing campus FAQs, broadcast alerts, events, academic resources, student ERP records, feedback review with resolution notes, and senior tips moderation.

---

## 2. Technology Stack & Component Architecture

```
                  ┌────────────────────────────────────────────────────────┐
                  │               React 18 + Vite Frontend                 │
                  │   Tailwind CSS | Lucide Icons | Chart.js | Hot Toast   │
                  │        Web Speech API (STT Mic & TTS Speaker)          │
                  └───────────────────────────┬────────────────────────────┘
                                              │ RESTful JSON / JWT Bearer
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │                 Node.js + Express API                  │
                  │         JWT Authentication & RBAC Middleware           │
                  ├───────────────────────────┬────────────────────────────┤
                  │        Route Layer        │      Controller Layer      │
                  ├───────────────────────────┼────────────────────────────┤
                  │                     Service Layer                      │
                  │  (Academic Engine | FAQ Engine | Gemini AI Pipeline)   │
                  └─────────────┬────────────────────────────┬─────────────┘
                                │                            │
               Mongoose Queries │                            │ Prompt + Context
                                ▼                            ▼
                  ┌───────────────────────────┐ ┌──────────────────────────┐
                  │     MongoDB Database      │ │     Google Gemini        │
                  │ (campussaathi / 20 models)│ │       AI Engine          │
                  └───────────────────────────┘ └──────────────────────────┘
```

| Layer | Technology | Responsibilities |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18 (Vite 5)** | Fast HMR, componentized SPA, responsive grid, dynamic tab routing. |
| **Styling & Theme** | **Tailwind CSS** | Dark/Light mode theme engine persisted in `localStorage`. |
| **Icons & UI** | **Lucide React + React Hot Toast** | Clean UI iconography and user feedback toasts. |
| **Charts & Visuals** | **Chart.js + React-Chartjs-2** | Attendance doughnut meters and SGPA line charts. |
| **Speech** | **Web Speech API** | Client-side zero-latency STT and TTS without external API billing. |
| **Backend** | **Express.js (Node.js)** | Modular routes, middleware, and controllers. |
| **Database** | **MongoDB + Mongoose** | Document models with hooks, virtuals, and index optimization. |
| **Authentication** | **JWT + bcryptjs** | Stateless Bearer token verification; Student vs. Admin RBAC. |
| **Generative AI** | **Google Gemini SDK** | `@google/genai` / `@google/generative-ai` with multi-model fallback. |

---

## 3. Implemented Modules & Features

### 3.1 Authentication & Security (`/api/auth`)
- **Public Student Registration**: Validates inputs, hashes password with `bcryptjs`, auto-creates linked `Student` ERP record, issues signed JWT.
- **Login**: Authenticates email and password, returns token and populated user object.
- **Role Enforcement**: Public signups strictly defaulted to `student`; admin accounts are protected and pre-seeded.
- **Profile Updates**: Endpoint `/api/auth/profile` allowing students to edit branch, semester, section, and phone number.
- **Password Management**: Secure endpoint `/api/auth/change-password` with current password verification.

### 3.2 Student Services Portal (`/api/student`)
- **Dashboard**: Aggregated stats (overall attendance percentage, CGPA, total assignments, upcoming lectures, today's schedule, broadcast notices).
- **Attendance Monitor**: Subject-wise attended/total classes, percentage badges with warning for < 75% attendance.
- **Marks & Results**: Internal tests (Mid-Sem 1 & 2), lab practicals, final semester SGPA/CGPA history.
- **Timetable Viewer**: Day-by-day weekly schedule with subject names, faculty, room numbers, and timings.
- **Assignment Manager**: Filter by status (`all`, `pending`, `submitted`, `graded`) with deadline countdown.
- **Campus Events**: Event catalog with date, venue, category, and student RSVP functionality.
- **Leaderboard**: Top students ranked by CGPA across branches and batches.
- **Resource Center**: Filterable repository of subject notes, syllabus PDFs, and previous years' question papers.
- **Bus Transport**: College bus route schedules, stops, timings, and driver contact info.
- **Settings & Profile Page**: Dark/Light mode toggle, notification preferences, sound effects toggle, profile details editor, and password reset form.

### 3.3 Dual-Mode Conversational AI (`/api/chat`)
- **Separate Interfaces / Mode Selector**:
  - `college`: Routes directly to institutional database (attendance, marks, timetable, assignments, bus, holidays, FAQs).
  - `gemini`: Routes directly to the Google Gemini AI engine with conversational context.
- **Voice Capabilities**: Speech recognition mic button for hands-free queries + audio speech synthesis toggle on responses.
- **Conversation Persistence**: Multi-conversation sidebar with creation, switching, and deletion.

### 3.4 Student Feedback & Senior Guidance (`/api/feedback`)
- **Student Submission & History List**:
  - Students can submit bug reports, suggestions, hostel/mess reviews, or general feedback.
  - Submissions appear immediately in the student's **"Your Submitted Feedback & Status"** history list.
  - Color-coded status badges: `Pending Review` (amber), `Under Review` (blue), `Resolved` (emerald).
  - Shows admin resolution notes in a styled callout box once reviewed.
- **Senior Guidance Section**:
  - Graduating seniors can submit tips and placement advice.
  - Submitted tips enter moderation and are hidden until approved.
  - Approved tips are displayed on the community board with category tags and student details.

### 3.5 Administrative Command Center (`/api/admin`)
- **Protected by `protect` and `authorize('admin')` middleware**.
- **Dashboard Metrics**: Total students, attendance averages, pending feedback, and FAQ stats.
- **FAQ Management**: Full CRUD for campus FAQs.
- **Event Manager**: Full CRUD for scheduling and managing campus events.
- **Broadcast Notifications**: Post urgent campus-wide alerts to student dashboards.
- **Resource Library**: Add and remove academic resources.
- **Student ERP Explorer**: Search and view complete student records.
- **Feedback Moderation**:
  - Update status (`pending`, `reviewed`, `resolved`).
  - Attach administrative resolution notes.
  - Delete unwanted feedback entries permanently.
- **Senior Tips Moderation**:
  - Explicit **"Approve Tip"** and **"Decline / Revoke"** actions.
  - Permanent deletion capability.

---

## 4. Database Models & Schema Summary

| Model | Schema File | Key Fields |
| :--- | :--- | :--- |
| `User` | `server/models/User.js` | `name`, `email`, `passwordHash`, `role` (`student`/`admin`), `studentId` |
| `Student` | `server/models/Student.js` | `studentId`, `userId`, `name`, `email`, `branch`, `year`, `semester`, `cgpa`, `sgpa` |
| `Attendance` | `server/models/Attendance.js` | `studentId`, `subjectId`, `totalClasses`, `attendedClasses`, `percentage` |
| `Mark` | `server/models/Mark.js` | `studentId`, `subjectId`, `semester`, `internal1`, `internal2`, `external`, `grade` |
| `Timetable` | `server/models/Timetable.js` | `branch`, `semester`, `section`, `dayOfWeek`, `periods` (`time`, `subject`, `room`, `faculty`) |
| `Assignment` | `server/models/Assignment.js` | `studentId`, `title`, `subject`, `dueDate`, `status` (`pending`/`submitted`/`graded`) |
| `Event` | `server/models/Event.js` | `title`, `description`, `category`, `date`, `venue`, `organizer`, `rsvpStudents` |
| `Notification` | `server/models/Notification.js` | `title`, `message`, `type` (`info`/`warning`/`urgent`), `targetBranch`, `createdAt` |
| `FAQ` | `server/models/FAQ.js` | `question`, `answer`, `category`, `tags`, `keywords` |
| `Resource` | `server/models/Resource.js` | `title`, `subjectCode`, `subjectName`, `semester`, `branch`, `resourceType`, `fileUrl` |
| `BusRoute` | `server/models/BusRoute.js` | `routeNumber`, `routeName`, `stops`, `driverName`, `driverPhone`, `timing` |
| `Holiday` | `server/models/Holiday.js` | `name`, `date`, `day`, `type` (`National`/`Academic`/`Gazetted`) |
| `Feedback` | `server/models/Feedback.js` | `userId`, `message`, `category`, `status` (`pending`/`reviewed`/`resolved`), `adminNotes` |
| `SeniorTip` | `server/models/SeniorTip.js` | `userId`, `studentName`, `branch`, `year`, `tipText`, `category`, `isApproved`, `adminNote` |
| `Conversation` | `server/models/Conversation.js` | `userId`, `title`, `mode` (`college`/`gemini`), `lastMessageAt` |
| `Message` | `server/models/Message.js` | `conversationId`, `sender` (`user`/`assistant`), `content`, `mode`, `source` |

---

## 5. Repository File Structure & Hygiene

```
CampusSaathi/
├── .env.example            # Environment variables blueprint (safe placeholders)
├── .gitignore              # Strict ignore rules: NO node_modules, NO secrets, NO DB files
├── README.md               # User & developer guide with installation walkthrough
├── claude.md               # This architectural reference and status document
├── package.json            # Root workspace scripts (start, dev, seed, install:all)
├── requirements.md         # Full project functional specifications
├── client/                 # React 18 + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/     # Layout, Sidebar, TopNavbar, ProtectedRoute
│       ├── context/        # AuthContext, ThemeContext
│       ├── pages/
│       │   ├── auth/       # Login, Register
│       │   ├── student/    # Dashboard, Attendance, Marks, Timetable, Assignments,
│       │   │               # Events, Leaderboard, Resources, Bus, Chatbot, Feedback, Settings
│       │   └── admin/      # AdminDashboard, FAQManagement, EventManagement,
│       │                   # NotificationBroadcaster, ResourceManagement,
│       │                   # StudentERPViewer, FeedbackReview, SeniorTipsModeration
│       └── services/       # api.js, authService.js, studentService.js, chatService.js, adminService.js
└── server/                 # Express REST backend
    ├── package.json
    ├── server.js           # Main Express server entry point
    ├── config/             # db.js (Mongoose connection)
    ├── controllers/        # auth, student, chat, admin, feedback, notification controllers
    ├── middleware/         # authMiddleware.js (protect, authorize), errorMiddleware.js
    ├── models/             # 20 Mongoose schemas
    ├── routes/             # authRoutes, studentRoutes, chatRoutes, adminRoutes, feedbackRoutes, notificationRoutes
    ├── seed/               # seedData.js (Idempotent mock ERP database seeder)
    ├── services/           # academicService, faqService, geminiService, intentService, chatbotService
    └── utils/              # generateToken.js
```

---

## 6. Git & GitHub Guidelines: Clean Commit Rules

To ensure that only relevant, production-grade source code is committed to GitHub, the root `.gitignore` enforces strict exclusions:

### What Is Strictly Ignored (NEVER committed to GitHub)
1. **Dependencies**: `node_modules/`, `client/node_modules/`, `server/node_modules/`.
2. **Secrets & Credentials**: `.env`, `server/.env`, `client/.env`, `.env.*` (all real API keys, DB connection strings, and JWT secrets). Only `.env.example` is committed.
3. **Database Files**: `server/data/`, `data/`, `*.wt`, `mongod.lock`, `journal/`, `diagnostic.data/` (local MongoDB engine storage).
4. **Build Artifacts**: `client/dist/`, `build/`, `.vite/`.
5. **Runtime Logs**: `*.log`, `npm-debug.log*`, `yarn-error.log*`.
6. **Operating System & Editor Junk**: `.DS_Store`, `Thumbs.db`, `.vscode/`, `.idea/`.

### Commands to Safely Push to GitHub
```bash
# 1. Initialize Git (if not already done)
git init

# 2. Stage only relevant files (honoring .gitignore)
git add .

# 3. Verify that node_modules, .env, and server/data are NOT staged:
git status

# 4. Commit clean code
git commit -m "feat: complete CampusSaathi full-stack ERP & dual-mode AI platform"

# 5. Push to your GitHub remote
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

---

## 7. Default Credentials for Testing & Demonstration

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Student (Demo)** | `student@campussaathi.edu` | `StudentPassword123!` | Complete Student Portal, ERP Data, College Saathi, Student Saathi |
| **Admin (Demo)** | `admin@campussaathi.edu` | `AdminPassword123!` | Administrative Command Center, Content CRUD, Feedback Moderation |

---

## 8. Development & Run Commands

| Task | Command |
| :--- | :--- |
| **Install All Dependencies** | `npm run install:all` |
| **Seed Database (Idempotent)** | `npm run seed` *(inside `/server`)* |
| **Start Backend API (Port 5000)** | `npm run dev` *(inside `/server`)* |
| **Start Frontend (Port 5173)** | `npm run dev` *(inside `/client`)* |
| **Build Frontend for Production** | `npm run build` *(inside `/client`)* |
