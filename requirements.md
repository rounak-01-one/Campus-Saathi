# CampusSaathi — Complete Project Context & System Architecture
## MERN Stack | AI-Powered College Campus Assistant

---

# 1. Project Overview

You are working on a project called **CampusSaathi**, an AI-powered college campus assistance platform designed to simplify the academic and administrative experience of college students.

CampusSaathi combines a college ERP-style information system, a student dashboard, an intelligent chatbot, academic tracking, campus information, learning resources, notifications, and an administrative management portal.

The objective is to build a realistic, professional, fully functional web application that demonstrates how a modern college digital assistant could work.

This is not just a chatbot project.

The chatbot is one of the core features of a larger application that connects students with structured college information and educational assistance.

## Core Vision

CampusSaathi should act as a digital companion for college students.

The main purpose of the platform is to make the manual process of accessing college information easier, faster, and more convenient.

Currently, students may need to visit different departments, check notice boards, contact faculty members, search through college groups, or access multiple sources to find academic and administrative information.

CampusSaathi brings these services together into one centralized platform.

A student should be able to:

- Check academic information.
- View attendance and marks.
- Access their timetable.
- Track assignments and deadlines.
- Discover college events.
- Check bus routes and holidays.
- View academic performance and leaderboard rankings.
- Find study materials and learning resources.
- Get career roadmaps and educational guidance.
- Ask questions through an AI-powered chatbot.
- Submit feedback and suggestions.
- Receive important college notifications.
- Access useful campus-related information from one place.

Administrators should be able to manage the information that powers the application.

The application should be designed as a realistic campus platform, even though the initial data and ERP system are simulated.

---

# 2. Product Structure

CampusSaathi consists of four major functional areas:

### A. Student Portal
A personalized dashboard and student services platform.

### B. CampusSaathi AI Assistant
An intelligent chatbot that answers questions using college database information and Gemini AI.

### C. Campus Information System
A mock college ERP containing academic, administrative, and campus-related information.

### D. Admin Portal
A management dashboard for maintaining FAQs, notifications, events, resources, and student-submitted content.

All four areas must be connected through a common backend and database.

The application should feel like one integrated product rather than separate modules connected only through navigation.

---

# 3. Technology Stack

Use the following technology stack consistently throughout the project.

## Frontend
- **Framework / Tooling**: React.js, Vite
- **Language**: JavaScript (ES6+)
- **Styling**: HTML5, Tailwind CSS
- **Routing**: React Router DOM (v6+)
- **HTTP Client**: Axios or Fetch API for backend communication
- **State Management**: React Context API for shared application state
- **Speech Integration**:
  - Browser Web Speech API for voice input
  - Browser SpeechSynthesis API for voice output
- **Visualization**: Chart.js or Recharts for dashboard analytics and performance charts
- **Icons**: Lucide React

*Note*: Use React components to create a modular and reusable frontend. Do not build the entire frontend inside a single React component.

## Backend
- **Runtime & Framework**: Node.js, Express.js
- **Language**: JavaScript
- **Architecture**: RESTful API architecture
- **ODM**: Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with secure cookie / bearer token support
- **Password Security**: bcrypt or bcryptjs for password hashing
- **Middleware**: Express middleware for authentication, role authorization, and centralized error handling

## Database
- **Database**: MongoDB
- **Object Data Modeling**: Mongoose

MongoDB will be used to create a complete **mock college ERP environment**.

The database must contain realistic fictional college data, including student profiles, attendance, marks, timetable, assignments, events, notifications, resources, FAQs, and other campus information.

The mock database should behave like a structured college information system. The application must not depend on a real college ERP or external college database.

## AI Integration
- **Engine**: Google Gemini API
- **Client**: Google Gemini JavaScript SDK (`@google/genai` or `@google/generative-ai`)
- **Key Storage**: Secure backend environment variables (`GEMINI_API_KEY`)

Gemini will be used for general knowledge, educational guidance, career roadmaps, scholarships, and other AI-powered Student Saathi features.

**Strict constraint**: Gemini must not fabricate college-specific academic records, attendance, marks, timetables, or official policies.

## Development Environment
- The project should run locally and be compatible with deployment environments such as Replit or other Node.js hosting platforms.
- Do not require paid services, paid hosting, or external subscriptions for the core application.

---

# 4. Application Architecture

Use a clear separation between frontend, backend, database, and AI services.

The architecture follows this flow:

```
React Frontend
  → REST API Requests
  → Express.js Backend
  → Authentication & Authorization Middleware
  → Controllers
  → Service Layer
  → MongoDB Database or Gemini AI
  → API Response
  → React Frontend Update
```

The chatbot should not directly access MongoDB from frontend JavaScript. All database operations must go through the backend API.

## Recommended Backend Architecture

Organize the backend into the following logical layers:

### API / Route Layer
- Defining API endpoints.
- Receiving HTTP requests.
- Applying authentication middleware (`protect`).
- Applying role-based authorization (`authorize('admin')`, etc.).
- Passing requests to controllers.

### Controller Layer
- Handling request and response logic.
- Validating incoming data.
- Calling service functions.
- Returning structured API responses.

### Service Layer
- Chatbot intent classification.
- FAQ matching.
- Student academic queries.
- Notification logic.
- Feedback processing.
- Gemini integration.
- Leaderboard calculations.

### Model Layer
- Mongoose schemas.
- MongoDB collections.
- Relationships through ObjectId references.
- Schema validation.
- Database-level constraints where applicable.

### AI Layer
- Gemini API configuration.
- Prompt construction with structured contexts.
- Context preparation.
- AI response generation.
- Error handling and fallback responses.

Keep business logic separate from route handlers and controllers.

---

# 5. User Roles and Authentication

CampusSaathi supports two primary user roles:

## Student
Students can:
- Register and log in.
- View their personal dashboard.
- Access their academic information (attendance, marks, timetable, assignments).
- Use the chatbot.
- View notifications.
- Browse resources.
- View events and leaderboard.
- Submit feedback.
- Submit senior tips (subject to admin review).
- Manage their personal settings.
- View and clear their own chat history.

*Security requirement*: Students must only access their own private academic records.

## Admin
Administrators can:
- Access the Admin Dashboard.
- Manage FAQs (CRUD + approval).
- Manage events (CRUD + activate/deactivate).
- Create and manage notifications.
- Approve or reject senior tips.
- View and process student feedback.
- Manage study resources.
- View mock student ERP data (read-only).
- Manage application settings (e.g., maintenance mode).

Admin routes must be protected by role-based authorization.

## Authentication Requirements
Implement:
- Student registration.
- Login with credential verification.
- Logout.
- Current-user profile endpoint (`/api/auth/me`).
- JWT authentication.
- Password hashing with bcrypt.
- Token validation middleware.
- Protected routes.
- Role-based access control (RBAC).

The frontend should maintain the authenticated session and attach the authorization token to protected API requests.

### Important Security Rules
- Public registration must not allow users to freely create administrator accounts.
- Admin accounts should be created through a secure initialization process, environment configuration, or a controlled administrative mechanism.
- Never store plain-text passwords.
- Never expose password hashes or authentication secrets through API responses.

---

# 6. Student Portal — Pages and Components

The Student Portal features a consistent dashboard layout.

## Main Layout

### Sidebar Navigation
- Dashboard
- CampusSaathi Chat
- Academic Information
- Attendance
- Marks and Results
- Timetable
- Assignments
- Events
- Leaderboard
- Resources
- Bus Routes
- Feedback
- Settings
- Logout

### Top Navigation Bar
- Current page title.
- Global search.
- Notification bell (with unread count badge).
- User profile summary (name, avatar).
- Theme toggle (light/dark mode).

The sidebar should be collapsible on desktop and converted into a responsive mobile drawer/navbar on smaller screens.

## Student Dashboard

Provides a fast, comprehensive overview of the student's academic life:
- **Student Profile Card**: Displays student name, roll number / student ID, branch, academic year, semester, section, CGPA, and current SGPA.
- **Dashboard Statistics Cards**: Overall attendance %, current semester SGPA, pending assignments count, and upcoming deadlines count.
- **Timetable Widget**: Shows schedule for the current day (Subject, Faculty, Time, Room).
- **Upcoming Deadlines**: Assignments, internal exams, fee deadlines, or major academic dates.
- **Notifications Preview**: Recent announcements and alerts.
- **Chatbot Quick Access**: Prominent CTA/card to open CampusSaathi Chat.
- **Recent Chat History**: View recent conversations with the option to resume.

---

# 7. CampusSaathi Chatbot

The chatbot is the central intelligent feature of CampusSaathi, providing a conversational assistant interface.

## Chat Interface
- Clean conversational area with user and assistant message bubbles.
- Timestamps for each message.
- Loading and typing indicators.
- Chat input area with multiline support and submit action.
- Voice input button (Web Speech API microphone integration).
- Voice output toggle (SpeechSynthesis read-aloud option).
- Clear conversation button.
- Sidebar or drawer with conversation history.
- Response source tags (e.g., "College Database", "AI Assistant", "Combined Answer", or "College FAQ").

## Chatbot Processing Pipeline
Every user message follows this execution flow:
1. Receive authenticated user message.
2. Validate input text.
3. Identify user intent (FAQ, ERP Query, Student Saathi / General Guidance, Feedback).
4. Determine context requirements.
5. If ERP query: fetch authenticated student's academic data securely from MongoDB.
6. If FAQ query: perform similarity/keyword search on approved FAQs collection.
7. If Student Saathi: synthesize campus resources and query Gemini AI with educational context.
8. If Feedback: route to feedback creation.
9. Format response with appropriate metadata tags.
10. Persist conversation and message in database.
11. Return response to client.

The chatbot must automatically resolve the context of the logged-in student. An arbitrary student ID passed from the frontend must never be trusted.

---

# 8. Chatbot Functional Sections

## Section A — College FAQ
- **Purpose**: Answer questions on college procedures, fees, library rules, ID cards, admissions, and administration contacts.
- **Logic**: Search approved FAQ collection first. If matched, return verified response. If no reliable match exists, use Gemini for general guidance while explicitly stating that official college-specific confirmation is required.
- **Constraint**: College policies must never be hallucinated.

## Section B — College ERP Queries
- **Purpose**: Real-time queries regarding attendance (subject-wise, overall), internal marks, external marks, SGPA/CGPA, timetable, assignments, bus timings, holidays, and rankings.
- **Logic**: Identify exact intent, query MongoDB for the authenticated student, format result clearly, and label with "College Database".
- **Constraint**: Never query Gemini for personal academic records. If data is missing in MongoDB, state it clearly.

## Section C — Student Saathi
- **Purpose**: Educational and career assistance, including study resources, subject notes, engineering roadmaps, interview preparation, normalization explanations, skill development, and scholarships.
- **Logic**: Combine curated campus resources with Google Gemini AI.
- **Constraint**: Provide educational guidance with reminders to verify external scholarship deadlines and criteria with official sources.

## Section D — Feedback and Suggestions
- **Purpose**: Allow students to submit bug reports, feature suggestions, campus feedback, and senior tips.
- **Senior Tips**: Submitted tips are marked as `pending` and require admin approval before becoming visible to other students.

---

# 9. MongoDB Database Design

The system implements 20 core collections with Mongoose schemas:

### 1. Users
- `name` (String, required)
- `email` (String, required, unique, indexed)
- `passwordHash` (String, required)
- `role` (String, enum: `['student', 'admin']`, default: `'student'`)
- `studentId` (ObjectId, ref: `'Student'`, default: null)
- `createdAt` / `updatedAt` (Timestamps)

### 2. Students
- `studentId` (String, required, unique, indexed)
- `name` (String, required)
- `email` (String, required, unique)
- `branch` (String, required)
- `year` (Number, required)
- `semester` (Number, required)
- `section` (String, required)
- `cgpa` (Number, default: 0.0)
- `sgpa` (Number, default: 0.0)
- `busRoute` (ObjectId, ref: `'BusRoute'`, default: null)
- `hostelName` (String, default: '')
- `createdAt` / `updatedAt` (Timestamps)

### 3. Subjects
- `subjectCode` (String, required, unique)
- `subjectName` (String, required)
- `branch` (String, required)
- `semester` (Number, required)
- `credits` (Number, default: 3)

### 4. Attendance
- `studentId` (ObjectId, ref: `'Student'`, required, indexed)
- `subjectId` (ObjectId, ref: `'Subject'`, required)
- `attendedClasses` (Number, required, default: 0)
- `totalClasses` (Number, required, default: 0)
- `updatedAt` (Date, default: Date.now)

### 5. Marks
- `studentId` (ObjectId, ref: `'Student'`, required, indexed)
- `subjectId` (ObjectId, ref: `'Subject'`, required)
- `examType` (String, enum: `['Internal 1', 'Internal 2', 'Assignment', 'External', 'Final']`, required)
- `marksObtained` (Number, required)
- `maximumMarks` (Number, required)
- `semester` (Number, required)

### 6. Timetable
- `dayOfWeek` (String, enum: `['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']`, required)
- `startTime` (String, required)
- `endTime` (String, required)
- `subjectId` (ObjectId, ref: `'Subject'`, required)
- `facultyName` (String, required)
- `room` (String, required)
- `branch` (String, required)
- `section` (String, required)
- `semester` (Number, required)

### 7. Assignments
- `subjectId` (ObjectId, ref: `'Subject'`, required)
- `title` (String, required)
- `description` (String, required)
- `dueDate` (Date, required)
- `targetBranch` (String, required)
- `targetSection` (String, required)
- `targetSemester` (Number, required)
- `createdAt` (Date, default: Date.now)

### 8. Assignment Submissions
- `assignmentId` (ObjectId, ref: `'Assignment'`, required)
- `studentId` (ObjectId, ref: `'Student'`, required)
- `status` (String, enum: `['Pending', 'Submitted', 'Late', 'Graded']`, default: `'Pending'`)
- `submittedAt` (Date)
- `submissionUrl` (String)

### 9. Events
- `title` (String, required)
- `description` (String, required)
- `category` (String, enum: `['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Academic']`, required)
- `date` (Date, required)
- `time` (String, required)
- `venue` (String, required)
- `isActive` (Boolean, default: true)
- `createdAt` (Date, default: Date.now)

### 10. Notifications
- `title` (String, required)
- `message` (String, required)
- `type` (String, enum: `['Alert', 'Deadline', 'Event', 'General']`, default: `'General'`)
- `targetRole` (String, enum: `['all', 'student', 'admin']`, default: `'all'`)
- `targetBranch` (String, default: null)
- `createdAt` (Date, default: Date.now)

### 11. Notification Reads
- `notificationId` (ObjectId, ref: `'Notification'`, required)
- `userId` (ObjectId, ref: `'User'`, required)
- `readAt` (Date, default: Date.now)

### 12. Resources
- `title` (String, required)
- `description` (String)
- `resourceType` (String, enum: `['Notes', 'Syllabus', 'Question Paper', 'Book', 'Video', 'Code']`, required)
- `url` (String, required)
- `branch` (String, required)
- `semester` (Number, required)
- `subjectId` (ObjectId, ref: `'Subject'`, default: null)
- `tags` ([String], default: [])
- `createdAt` (Date, default: Date.now)

### 13. FAQs
- `question` (String, required)
- `answer` (String, required)
- `category` (String, enum: `['Academic', 'Admissions', 'Examination', 'Hostel', 'Transport', 'General']`, required)
- `isApproved` (Boolean, default: true)
- `createdAt` / `updatedAt` (Timestamps)

### 14. Feedback
- `userId` (ObjectId, ref: `'User'`, required)
- `message` (String, required)
- `type` (String, enum: `['General Feedback', 'Bug Report', 'Feature Request', 'Campus Suggestion']`, required)
- `status` (String, enum: `['Pending', 'Reviewed', 'Resolved', 'Dismissed']`, default: `'Pending'`)
- `createdAt` (Date, default: Date.now)

### 15. Chat Conversations
- `userId` (ObjectId, ref: `'User'`, required, indexed)
- `title` (String, default: 'New Conversation')
- `createdAt` / `updatedAt` (Timestamps)

### 16. Chat Messages
- `conversationId` (ObjectId, ref: `'ChatConversation'`, required, indexed)
- `role` (String, enum: `['user', 'assistant']`, required)
- `message` (String, required)
- `replySource` (String, enum: `['College Database', 'AI Assistant', 'College FAQ', 'Combined Answer', 'System']`, default: `'College Database'`)
- `section` (String, enum: `['FAQ', 'ERP', 'Student Saathi', 'Feedback', 'General']`, default: `'General'`)
- `createdAt` (Date, default: Date.now)

### 17. Bus Routes
- `routeName` (String, required)
- `routeNumber` (String)
- `startTime` (String, required)
- `returnTime` (String, required)
- `stops` ([{ stopName: String, time: String }])

### 18. Holidays
- `date` (Date, required)
- `name` (String, required)
- `holidayType` (String, enum: `['National', 'Gazetted', 'Academic', 'Observance']`, default: `'Gazetted'`)

### 19. Admin Settings
- `settingKey` (String, required, unique)
- `settingValue` (Mixed, required)
- `updatedAt` (Date, default: Date.now)

### 20. Senior Tips
- `userId` (ObjectId, ref: `'User'`, required)
- `studentName` (String, required)
- `branch` (String, required)
- `tipText` (String, required)
- `category` (String, enum: `['Academics', 'Placements', 'Hostel Life', 'Extracurricular', 'Exam Prep']`, default: `'Academics'`)
- `isApproved` (Boolean, default: false)
- `createdAt` (Date, default: Date.now)

---

# 10. Admin Portal

The Admin Portal features protected routes with dedicated administrative tools:
- **Admin Dashboard**: Real-time counts (total students, total FAQs, active events, resources, pending feedback, pending tips).
- **FAQ Management**: Full CRUD operations + category tagging and instant search.
- **Event Management**: Create, edit, toggle active status, and delete campus events.
- **Notification Management**: Broadcast notifications targeted by role or branch with type tags (`Alert`, `Deadline`, `Event`, `General`).
- **Feedback Management**: Review student bug reports, feature requests, and campus suggestions with status updates.
- **Senior Tips Approval**: Review submissions, approve helpful tips, reject or edit inappropriate entries.
- **Resource Management**: Upload study guides, question papers, syllabus links, tagged by branch/semester/subject.
- **Mock ERP Viewer**: Read-only explorer for student profiles, attendance stats, examination marks, and subject timetables (with passwords strictly excluded).
- **Application Settings**: Toggle maintenance mode with a customizable banner message.

---

# 11. Additional Student Pages

1. **Attendance Page**: Visual progress bars and charts for overall and subject-wise attendance percentages, indicating safe vs. shortage thresholds.
2. **Marks & Results Page**: Semester SGPA, CGPA summary card, and breakdown of internal/external marks.
3. **Timetable Page**: Full weekly grid with daily views, subject codes, faculty names, and room numbers.
4. **Assignments Page**: Filterable by pending, submitted, and overdue; displays deadline dates, subject details, and submission controls.
5. **Events Page**: Campus activities categorized by Technical, Cultural, and Sports, with date, time, and venue details.
6. **Leaderboard Page**: Academic rankings by CGPA/SGPA and attendance, filterable by class, branch, or college-wide.
7. **Resources Page**: Searchable study repository with filters for branch, semester, subject, and resource type.
8. **Bus Routes Page**: Route schedules, stop details, and departure/return timings.
9. **Feedback Page**: Form to submit feedback, bug reports, and senior tips for moderation.

---

# 12. Search & Notifications

- **Global Search**: Search bar in the top navigation bar matching FAQs, study resources, assignments, and campus events. Allows sending unhandled queries directly to CampusSaathi Chat.
- **Notifications System**: Header bell icon with real-time unread count indicator. Interactive dropdown panel with mark-as-read and mark-all-read capabilities, backed by the `NotificationReads` collection.

---

# 13. Voice Interaction

- **Voice Input**: Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`) integration with listening animation and auto-population of chat input.
- **Voice Output**: SpeechSynthesis API with toggle control in the chat header, supporting natural voice read-aloud for assistant replies.
- Graceful degradation with clear user feedback if the browser does not support speech APIs.

---

# 14. UI / Visual Design Direction

- **Style**: Modern, clean, SaaS-inspired interface (influenced by Linear, Notion, and ChatGPT).
- **Typography & Layout**: Clear hierarchy, subtle borders, soft shadows, rounded cards, and responsive grids.
- **Theme**: Light theme default with clean dark mode toggle.
- **Mobile Responsive**: Fully responsive from mobile screens (320px+) to wide desktop monitors.
- **States**: Skeleton loaders, meaningful empty states, and toast notifications for user interactions.

---

# 15. Mock ERP Data & Database Seeding

The application includes an idempotent database seeding script (`server/seed/seedData.js`) containing:
- At least 10 realistic student profiles across CSE, ECE, ME, and IT branches.
- Complete subjects for semesters 1 through 8.
- Attendance records for each student across enrolled subjects.
- Internal and external examination marks.
- Full weekly timetables for multiple sections and branches.
- Assignments with realistic deadlines.
- Approved FAQs, campus events, holidays, and bus routes.
- Pre-populated notifications and approved senior tips.
- Pre-configured Admin account:
  - Email: `admin@campussaathi.edu`
  - Password: `AdminPassword123!`
- Pre-configured Demo Student:
  - Email: `student@campussaathi.edu`
  - Password: `StudentPassword123!`

---

# 16. REST API Design

### Authentication
- `POST /api/auth/register` — Student registration
- `POST /api/auth/login` — Student/Admin login
- `GET /api/auth/me` — Current user profile and linked student data

### Student Services
- `GET /api/student/profile` — Full profile
- `GET /api/student/dashboard` — Aggregated dashboard data
- `GET /api/student/attendance` — Subject-wise and overall attendance
- `GET /api/student/marks` — Academic marks and SGPA/CGPA
- `GET /api/student/timetable` — Today's and full weekly timetable
- `GET /api/student/assignments` — Assignments and submission status
- `GET /api/student/events` — Upcoming campus events
- `GET /api/student/leaderboard` — Academic leaderboard
- `GET /api/student/resources` — Study resources
- `GET /api/student/bus-routes` — Campus transport routes
- `GET /api/student/holidays` — Academic calendar holidays

### Chat & AI Assistant
- `POST /api/chat` — Process user query through intent pipeline
- `GET /api/chat/conversations` — List conversation threads
- `GET /api/chat/conversations/:id` — Get messages for a thread
- `DELETE /api/chat/conversations/:id` — Delete conversation thread

### Notifications
- `GET /api/notifications` — Fetch user-specific notifications
- `PATCH /api/notifications/:id/read` — Mark notification as read
- `PATCH /api/notifications/read-all` — Mark all notifications as read

### Feedback & Senior Tips
- `POST /api/feedback` — Submit feedback or bug report
- `POST /api/feedback/senior-tip` — Submit a senior tip
- `GET /api/feedback/senior-tips` — Fetch approved senior tips

### Admin Endpoints
- `GET /api/admin/dashboard` — Overview statistics
- `GET|POST|PUT|DELETE /api/admin/faqs` — Manage FAQs
- `GET|POST|PUT|DELETE /api/admin/events` — Manage campus events
- `GET|POST|PUT|DELETE /api/admin/notifications` — Manage notifications
- `GET|POST|PUT|DELETE /api/admin/resources` — Manage resources
- `GET /api/admin/feedback` & `PATCH /api/admin/feedback/:id` — Review feedback
- `GET /api/admin/senior-tips` & `PATCH /api/admin/senior-tips/:id/approval` — Moderate tips
- `GET /api/admin/students` — Read-only student ERP list
- `GET /api/admin/academic-data` — Read-only ERP overview
- `GET|PATCH /api/admin/settings` — App configuration and maintenance mode

---

# 17. Project File Structure

```
CampusSaathi/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   ├── dashboard/
│       │   ├── chatbot/
│       │   ├── notifications/
│       │   └── admin/
│       ├── pages/
│       │   ├── auth/
│       │   ├── student/
│       │   └── admin/
│       ├── layouts/
│       │   ├── StudentLayout.jsx
│       │   └── AdminLayout.jsx
│       ├── routes/
│       │   └── AppRoutes.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ThemeContext.jsx
│       ├── services/
│       │   ├── api.js
│       │   ├── authService.js
│       │   ├── chatService.js
│       │   └── studentService.js
│       ├── hooks/
│       └── utils/
├── server/
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── gemini.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Subject.js
│   │   ├── Attendance.js
│   │   ├── Marks.js
│   │   ├── Timetable.js
│   │   ├── Assignment.js
│   │   ├── AssignmentSubmission.js
│   │   ├── Event.js
│   │   ├── Notification.js
│   │   ├── NotificationRead.js
│   │   ├── Resource.js
│   │   ├── FAQ.js
│   │   ├── Feedback.js
│   │   ├── ChatConversation.js
│   │   ├── ChatMessage.js
│   │   ├── BusRoute.js
│   │   ├── Holiday.js
│   │   ├── AdminSetting.js
│   │   └── SeniorTip.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── feedbackRoutes.js
│   │   └── adminRoutes.js
│   ├── controllers/
│   ├── services/
│   │   ├── chatbotService.js
│   │   ├── intentService.js
│   │   ├── faqService.js
│   │   ├── academicService.js
│   │   ├── geminiService.js
│   │   ├── notificationService.js
│   │   └── leaderboardService.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorMiddleware.js
│   ├── seed/
│   │   └── seedData.js
│   └── utils/
├── .env.example
├── .gitignore
├── requirements.md
└── README.md
```

---

# 18. Development Phases & Methodology

- **Phase 1 — Architecture & Planning**: Requirement specifications, data model mapping, API contracts, and planning mock ERP structures.
- **Phase 2 — Backend Foundation**: Express server, MongoDB Mongoose connections, authentication, JWT tokens, RBAC middleware, and idempotent database seeding.
- **Phase 3 — Student Portal**: Student dashboard, academic pages (attendance, marks, timetable, assignments, events, leaderboard, bus routes, resources).
- **Phase 4 — Chatbot & AI Integration**: Intent classification pipeline, FAQ matcher, student ERP query resolution, Google Gemini AI integration, voice interaction, and conversation persistence.
- **Phase 5 — Admin Portal**: Admin dashboard, FAQ/event/notification/resource CRUD, feedback review, senior tips approval, ERP explorer, and maintenance mode.
- **Phase 6 — UI Refinement & Responsiveness**: Theme toggle, sleek Tailwind styling, skeleton loaders, error boundaries, mobile responsiveness.
- **Phase 7 — Testing & Verification**: End-to-end user flows, authorization edge cases, fallback modes, and comprehensive validation.

---

# 19. Core Implementation Rules

1. Do not build only a landing page or static dashboard.
2. Do not create disconnected UI components with fake interactions.
3. Do not hardcode student-specific academic data in frontend JavaScript.
4. Do not allow students to access another student's private records.
5. Do not allow public users to create admin accounts.
6. Do not let Gemini invent college-specific attendance, marks, timetables, or policies.
7. Do not expose API keys in frontend code.
8. Do not place all backend logic inside `server.js`.
9. Do not create duplicate MongoDB records during seeding.
10. Do not ignore error handling.
11. Do not sacrifice maintainability for speed.
12. Keep the application modular and easy to extend.
13. Use reusable React components and consistent design patterns.
14. Ensure every visible button has a meaningful action.
15. Keep the code understandable and well organized.
16. Use MongoDB as the persistent mock ERP database.
17. Do not use frontend-only mock arrays as the primary source of ERP information.
18. Keep the Gemini integration on the backend.
19. Use environment variables for database credentials and API keys.
20. Ensure the application can be run locally with clear setup instructions.
