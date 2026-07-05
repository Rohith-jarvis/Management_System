# 🎓 Placement Management System & AI Placement Coordinator Agent

Welcome to the **Placement Management System**, a state-of-the-art, end-to-end recruitment and placement portal powered by an **AI Placement Coordinator Agent**. Designed for universities, students, and recruiters, the application streamlines the placement pipeline, parses candidate resumes with precision, hosts domain-specific technical assessments, and tracks institutional performance using real-time predictive analytics.

---

## 🚀 Key Features

The application supports three separate dashboards tailored to distinct user roles:

### 1. 🏢 Training & Placement Officer (TPO) Dashboard
* **Placement Analytics Hub**: High-fidelity dashboard displaying:
  * **Placement Velocity**: Total placed students, overall placement rate, and recent hires.
  * **Eligibility Ratios**: Interactive comparative data on eligible vs. ineligible candidates across all posted drives.
  * **Top Skills Inventory**: Visualized breakdown of top technical competencies extracted from candidate resumes.
  * **At-Risk Student Tracking**: Identifies high-performing students (CGPA ≥ 8.0) whose technical assessment scores average under 50%, categorizing risk severity (CRITICAL, HIGH, MODERATE) and detailing domain weaknesses.
* **Student & Recruiter Management**: Review student profiles, application logs, and active job drives.

### 2. 🎓 Student Dashboard
* **Available Jobs & Live Matches**: Automatic matching with job criteria (CGPA, Branch, and Backlog limits) with direct "Apply & Take Assessment" actions.
* **Application History**: Track application statuses (Applied, Shortlisted, Interview, Placed, Rejected) featuring interactive assessment score badges.
* **AI Resume Parser (Advanced Feature)**: Fully integrated resume parsing interface. Submit raw resume text to have the AI extract, classify, and confidence-score skills across 8 core categories.
* **Interactive 3-Phase Assessment System**: Complete domain-specific quizzes (loading → quiz → result phases) featuring:
  * A 120-second countdown timer with dynamic color alerts.
  * Adaptive progress indicator dots.
  * Comprehensive review step showing correct vs. incorrect answers.
  * Direct retry option for failed assessments.

### 3. 💼 Recruiter Dashboard
* **Job Board Management**: Easily post new job listings with branch criteria, CGPA cutoffs, backlog allowances, CTC packages, and locations.
* **Applicant Tracking**: Review applied candidates, their resumes, CGPA details, and technical assessment scores. Mark candidate progress directly.

---

## 🛠️ Advanced AI Coordinator Agent Architecture

### 🧠 Precise AI Resume Parser (`/api/student/parse-resume`)
* Uses a robust backend parsing engine classifying skills into 8 categories (Frontend, Backend, Databases, Cloud/DevOps, Languages, Mobile, Data Science/ML, and Core CS).
* Employs context-aware confidence scoring (High/Medium/Low) based on project mentions, usage context, and verification.
* Detects academic and personal projects automatically to contextualize skill relevance.

### 📝 Smart Assessments & Domain Question Bank (`/api/assessments`)
* 70+ question database categorized across 8 tech domains (Software Engineering, Data Science, Systems, Database, Web Development, Mobile, Networking, Testing).
* Questions are randomized per job drive to match the required domain.
* API logic checks eligibility, blocks double submissions, and auto-updates the student's application profile with their performance percentage.

---

## 💻 Tech Stack

* **Core Framework**: [Next.js 16 (App Router)](https://nextjs.org/) (utilizing React 19 and Turbopack)
* **Styling & Components**: [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
* **Database & ORM**: [Prisma ORM](https://www.prisma.io/) with a localized [SQLite](https://www.sqlite.org/) relational database (`custom.db`)
* **State Management**: [Zustand](https://github.com/pmndrs/zustand)
* **Authentication**: [Next-Auth (JWT)](https://next-auth.js.org/)
* **Development Engine**: [Turbopack](https://nextjs.org/docs/app/api-reference/turbopack) for rapid hot-reloading

---

## 🔑 Demo Credentials

To explore the dashboard interfaces immediately, use the following pre-seeded test accounts:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **TPO Admin** | `tpo@college.edu` | `admin123` |
| **Recruiter (TCS)** | `hr@tcs.com` | `recruiter123` |
| **Student (CSE)** | `cse2024001@college.edu` | `student123` |

---

## 🏁 Getting Started

### 📋 Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended) and the package manager of your choice (`npm` or `bun`).

### ⚙️ Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Database Migration**:
   Generate the localized Prisma client:
   ```bash
   npx prisma generate
   ```

3. **Database Seeding**:
   Seeding generates the demo credentials, 20 test student profiles with detailed skills, 6 company recruiter accounts, active jobs, and dummy applications. To seed, start the application and call the `/api/seed` endpoint via a POST request or visit the dashboard landing page.
   
4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser to access the application.

---

## 📂 Project Structure

* `/src/app` — Routing and API endpoints (resume parsing, assessments, analytics).
* `/src/components` — Modular components (such as dashboards, assessment dialogs, and resume parse controls).
* `/src/stores` — Zustand state containers for managing auth, profiles, and listings.
* `/prisma` — Relational database models and Prisma setup.
* `/db` — Sqlite DB data storage directory.
