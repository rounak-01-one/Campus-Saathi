# CampusSaathi 🎓🤖
> **An AI-Powered Smart College Campus Assistant & Mock ERP Platform**

[![Live Demo](https://img.shields.io/badge/Live_Demo-campus--saathi--one.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://campus-saathi-one.vercel.app/)
[![Stack](https://img.shields.io/badge/Stack-MERN-blue.svg)](https://reactjs.org/)
[![AI Engine](https://img.shields.io/badge/AI-Google%20Gemini%20Flash-purple.svg)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS%20v3-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🌐 Live Deployment

CampusSaathi is fully deployed and accessible in production:

🔗 **Live Application URL**: [https://campus-saathi-one.vercel.app/](https://campus-saathi-one.vercel.app/)

### 🔑 1-Click Quick Demo Login Credentials

The live deployment comes pre-configured with 1-click login buttons on the sign-in page:

| Role | Demo Email | Password | Access Level & Features |
|---|---|---|---|
| **Student** | `student@campussaathi.edu` | `StudentPassword123!` | Complete Student Portal, ERP Metrics, College Saathi & Student Saathi AI |
| **Admin** | `admin@campussaathi.edu` | `AdminPassword123!` | Administrative Command Center, Content Management & Feedback Moderation |

---

## 🌟 Overview

**CampusSaathi** is a comprehensive, production-grade full-stack digital campus companion for engineering and college students. It combines a simulated college ERP system with an intelligent, dual-mode AI assistant that streamlines academic life, college administrative procedures, and career guidance.

Instead of navigating fragmented notice boards, physical registrar desks, and separate portals, students have a unified hub for their attendance, examination results, timetable schedules, assignments, study materials, bus routes, campus events, and AI mentorship.

---

## 🏗️ System Architecture

```
                       ┌──────────────────────────────────────────────┐
                       │          React 18 + Vite Frontend            │
                       │     Tailwind CSS | Lucide React | HTML5      │
                       │     Web Speech Recognition & Synthesis       │
                       └──────────────────────┬───────────────────────┘
                                              │ RESTful HTTP / JSON
                                              ▼
                       ┌──────────────────────────────────────────────┐
                       │            Node.js + Express API             │
                       │     Helmet | CORS | MongoSanitize | JWT      │
                       ├──────────────────────┬───────────────────────┤
                       │     Route Layer      │   Controller Layer    │
                       ├──────────────────────┴───────────────────────┤
                       │                Service Layer                 │
                       │  (Intent Classifier | Academic Engine | FAQ) │
                       └───────────┬──────────────────────┬───────────┘
                                   │                      │
                  Mongoose Queries │                      │ Prompt + Context
                                   ▼                      ▼
                       ┌──────────────────────┐ ┌─────────────────────┐
                       │   MongoDB Database   │ │   Google Gemini     │
                       │ (20 ERP Collections) │ │      AI Engine      │
                       └──────────────────────┘ └─────────────────────┘
```

---

## 🚀 Key Modules & Capabilities

### 1. Dual AI Chatbot Ecosystem
* **🏫 CollegeSaathi (`/chat/college`)**:
  * Connected directly to the authenticated student's MongoDB ERP database.
  * Queries real-time attendance percentages, upcoming classes, exam grades, bus routes, pending assignments, and official verified college FAQs.
  * **Strict Scope Guard**: Rejects queries outside college policies and points students directly to StudentSaathi.
* **🤖 StudentSaathi AI (`/chat/student`)**:
  * Powered by live **Google Gemini AI** (with automatic multi-model fallback).
  * Works like an unrestricted AI mentor: answers coding questions, generates complete career roadmaps (AIML, Full-Stack, Cloud), shares authentic YouTube tutorials with clickable markdown links, offers PG/hostel living advice, and assists with resume writing.
* **🎙️ Voice AI Integration**:
  * **Voice Input (STT)**: Built with browser-native **Web Speech API** (`webkitSpeechRecognition`) with visual pulsing animations and instant transcription.
  * **Text-to-Speech (TTS)**: Built with **SpeechSynthesis API** for natural read-aloud voice output of assistant answers.

### 2. Student Portal (`/dashboard`)
* **KPI Metrics**: Real-time overall attendance gauge, CGPA, SGPA, pending assignments counter, and upcoming events count.
* **Attendance Tracker (`/attendance`)**: Interactive visual chart with a 75% mandatory college threshold guide line and one-click printable report (`window.print()`).
* **Marks & Examination Results (`/marks`)**: Semester-wise subject marks breakdown, credits, and SGPA calculations.
* **Class Timetable (`/timetable`)**: Day-wise lecture slot schedule with faculty names, room numbers, and printable schedule export.
* **Assignments Hub (`/assignments`)**: Track deadlines, submission status, and online assignment submission.
* **Campus Events (`/events`)**: Discover hackathons, workshops, and cultural fests with registration links.
* **Academic Leaderboard (`/leaderboard`)**: Branch-wise and college-wide CGPA rankings.
* **Study Resources (`/resources`)**: Filterable repository of lecture notes, previous question papers, and lab manuals.
* **Bus Routes (`/bus-routes`)**: Campus transit schedules, pickup stops, and timings.
* **Student Feedback (`/feedback`)**: Submit grievances and suggestions, view live submission history, status tracking (`Pending`, `Under Review`, `Resolved`), and read admin resolution notes.
* **Student Settings (`/settings`)**: View official ERP profile, update contact information, change account password, and configure dark mode.

### 3. Administrator Console (`/admin`)
* **Admin Dashboard (`/admin`)**: Metric tiles (enrolled students, total FAQs, active events, resources, feedback count) with recent feedback feed.
* **FAQ Management (`/admin/faqs`)**: Full CRUD for official college FAQs categorized by department.
* **Event Management (`/admin/events`)**: Create, edit, and publish campus hackathons and activities.
* **Broadcast Broadcaster (`/admin/notifications`)**: Send targeted broadcast alerts to all students or specific departments (CSE, ECE, MECH, etc.).
* **Study Resource Repository (`/admin/resources`)**: Upload and manage syllabus materials and notes.
* **Feedback Moderation (`/admin/feedback`)**: Review student feedback with status tracking (`pending`, `reviewed`, `resolved`), add resolution notes, and delete resolved entries.
* **Senior Tips Moderation (`/admin/tips`)**: Approve or reject peer advice contributed by alumni and delete inappropriate submissions.
* **Student ERP Viewer (`/admin/students`)**: Read-only registry to inspect any student's complete academic record and attendance stats.

### 4. Real-Time Notification Center
* Slide-over drawer accessible via the top navigation bell with an unread badge indicator.
* Actions to mark individual notices as read or mark all as read.

---

## 🛡️ Security Architecture

* **Stateless JWT Authentication**: Tokens signed with high-entropy secret, configured with auto-expiration.
* **Privilege Elevation Defense**: Public registration forcibly rejects any admin role assignment. Admin accounts can only be provisioned via environment configuration or seeder.
* **Tenant Data Isolation**: Authenticated student requests derive `studentId` from `req.user` inside the verified JWT token — preventing ID spoofing.
* **Helmet & CORS**: HTTP security headers enforced; CORS locked strictly to authorized frontend origins.
* **NoSQL Injection Defense**: `express-mongo-sanitize` sanitizes request payloads by stripping `$` and `.` operators.
* **Rate Limiting**: `express-rate-limit` prevents brute-force login attempts (50 req / 15 min).
* **Password Hashing**: Passwords stored using `bcryptjs` with 12 salt rounds; `passwordHash` field has `select: false` by default.

---

## 💻 Tech Stack

| Layer | Technologies |
|---|---|
| **Deployment** | Vercel (Production Cloud Hosting) |
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Lucide React Icons |
| **Backend** | Node.js, Express.js, Mongoose ODM |
| **Database** | MongoDB Atlas (Cloud) / Local MongoDB (20 Schemas & Idempotent Seeding) |
| **AI Integration** | Google Gemini API (with fallback engine) |
| **Voice APIs** | Web Speech API (`SpeechRecognition`), SpeechSynthesis API |
| **Security** | JWT, bcryptjs, Helmet, CORS, express-mongo-sanitize, express-rate-limit |

---

## ⚡ Quick Start Guide (Local Development)

### Prerequisites
* **Node.js** (v18.x or higher)
* **MongoDB** (Local instance running at `mongodb://localhost:27017` or MongoDB Atlas URI)
* **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/))

### 1. Clone & Configure Environment
```bash
git clone https://github.com/your-username/CampusSaathi.git
cd CampusSaathi
```

#### Backend Setup:
```bash
cd server
npm install
```
Create `server/.env` based on `.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/campussaathi
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
ADMIN_EMAIL=admin@campussaathi.edu
ADMIN_PASSWORD=AdminPassword123!
```

#### Seed the Database:
```bash
npm run seed
```
*Seeds 12 users, 11 students, 15 subjects, 71 attendance records, 213 marks entries, 50 timetable slots, 8 assignments, 7 events, 6 notifications, 14 FAQs, 10 resources, 3 bus routes, 12 holidays, and 6 senior tips.*

#### Start Backend Server:
```bash
node server.js
# API running on http://localhost:5000
```

### 2. Frontend Setup
In a new terminal window:
```bash
cd client
npm install
npm run dev
# Vite dev server running on http://localhost:5173
```

---

## 📡 API Reference Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | Public |
| `POST` | `/api/auth/register` | Student account registration | Public |
| `GET` | `/api/auth/profile` | Fetch authenticated user profile | Protected |
| `PATCH` | `/api/auth/profile` | Update student profile fields | Protected |
| `POST` | `/api/auth/change-password`| Change account password | Protected |
| `POST` | `/api/chat` | Send message (`mode: 'college'` or `'gemini'`) | Protected |
| `GET` | `/api/chat/conversations` | Get user chat history threads | Protected |
| `GET` | `/api/student/dashboard` | Aggregated dashboard overview | Student |
| `GET` | `/api/student/attendance` | Attendance records & stats | Student |
| `GET` | `/api/student/marks` | Exam marks & CGPA summary | Student |
| `GET` | `/api/student/timetable` | Class schedule | Student |
| `GET` | `/api/student/assignments` | Assignments & submissions | Student |
| `GET` | `/api/student/leaderboard` | Academic rank leaderboards | Student |
| `GET` | `/api/student/bus-routes` | Campus transit schedules | Student |
| `GET` | `/api/notifications` | User notifications & unread count | Protected |
| `POST` | `/api/notifications/:id/read` | Mark notification read | Protected |
| `POST` | `/api/feedback` | Submit student feedback | Protected |
| `GET` | `/api/feedback/my` | View student's submitted feedbacks | Protected |
| `GET` | `/api/admin/metrics` | System KPIs & counts | Admin Only |
| `GET / POST` | `/api/admin/faqs` | Manage college FAQs | Admin Only |
| `GET / POST` | `/api/admin/events` | Manage campus events | Admin Only |
| `POST` | `/api/admin/notifications` | Broadcast notices to students | Admin Only |
| `GET` | `/api/admin/students` | Read-only ERP student explorer | Admin Only |
| `PATCH` | `/api/admin/feedback/:id` | Update feedback resolution status | Admin Only |
| `DELETE` | `/api/admin/feedback/:id` | Permanently delete feedback | Admin Only |
| `GET` | `/api/seed` | One-click cloud database seeder | Public |

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
