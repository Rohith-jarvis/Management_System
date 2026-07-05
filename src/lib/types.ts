// ─── Shared Types ───

export type Role = 'STUDENT' | 'TPO' | 'RECRUITER';
export type AppStatus = 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'PLACED' | 'REJECTED';
export type JobStatus = 'OPEN' | 'CLOSED' | 'COMPLETED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  studentProfile?: StudentProfile | null;
  recruiterProfile?: RecruiterProfile | null;
}

export interface StudentProfile {
  id: string;
  userId: string;
  rollNo: string;
  branch: string;
  cgpa: number;
  backlogs: number;
  semester: number;
  phone: string | null;
  resumeUrl: string | null;
  extractedSkills: string;
  user?: { id: string; name: string; email: string };
  _count?: { applications: number };
  assessments?: AssessmentRecord[];
}

export interface RecruiterProfile {
  id: string;
  userId: string;
  company: string;
  designation: string | null;
  phone: string | null;
}

export interface Job {
  id: string;
  postedById: string;
  title: string;
  description: string;
  company: string;
  minCgpa: number;
  maxBacklogs: number;
  eligibleBranches: string;
  packageLPA: number | null;
  location: string | null;
  deadline: string | null;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  postedBy?: { id: string; company: string; user?: { name: string; email: string } };
  _count?: { applications: number };
}

export interface Application {
  id: string;
  studentId: string;
  jobId: string;
  status: AppStatus;
  assessmentScore: number;
  appliedAt: string;
  updatedAt: string;
  student?: StudentProfile & { user?: { name: string; email: string } };
  job?: Job & { postedBy?: { company: string } };
}

export interface AssessmentRecord {
  id: string;
  jobId: string;
  studentId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  answers: string;
  completedAt: string | null;
  createdAt: string;
  job?: { title: string; company: string };
}

export interface Analytics {
  metrics: {
    totalStudents: number;
    totalJobs: number;
    totalApplications: number;
    placedCount: number;
    avgCgpa: number;
    placementRate: number;
  };
  branchStats: { branch: string; _count: { id: number } }[];
  statusBreakdown: { status: string; _count: { id: number } }[];
  recentPlacements: Application[];
  // Advanced analytics
  eligibilityRatio: {
    eligible: number;
    ineligible: number;
    ratio: string;
    eligiblePercent: number;
  };
  atRiskStudents: Array<{
    id: string;
    name: string;
    email: string;
    rollNo: string;
    branch: string;
    cgpa: number;
    avgAssessmentScore: number;
    assessmentsTaken: number;
    applicationsCount: number;
    riskLevel: string;
    assessmentDetails: Array<{ job: string; company: string; score: number }>;
  }>;
  assessmentStats: {
    totalTaken: number;
    averageScore: number;
    passRate: number;
    scoreDistribution: Array<{ range: string; count: number }>;
  };
  topSkills: Array<{ skill: string; studentCount: number }>;
}

export interface AgentMatchResult {
  job: { id: string; title: string; company: string };
  agentReport: {
    totalStudents: number;
    eligibleCount: number;
    ineligibleCount: number;
    eligibilityRate: number;
    applicationsCreated: number;
    criteria: { minCgpa: number; maxBacklogs: number; eligibleBranches: string[] };
  };
  eligibleStudents: Array<{
    id: string; name: string; email: string; rollNo: string;
    branch: string; cgpa: number; backlogs: number;
  }>;
  ineligibleStudents: Array<{
    id: string; name: string; rollNo: string; reason: string;
  }>;
  spreadsheetData: Array<Record<string, string | number>>;
  notifications: Array<{ to: string; subject: string; status: string; timestamp: string }>;
}

// Assessment question type
export interface AssessmentQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface AssessmentPayload {
  jobId: string;
  jobTitle: string;
  domain: string;
  questions: AssessmentQuestion[];
  timeLimitSeconds: number;
}

// Resume parsing result
export interface ResumeParseResult {
  success: boolean;
  extractedSkills: Array<{
    skill: string;
    category: string;
    confidence: 'high' | 'medium' | 'low';
  }>;
  skillCount: number;
  categoryBreakdown: Record<string, number>;
  projects: Array<{ title: string; category: string }>;
  skillsString: string;
  summary: string;
}

export type View = 'login' | 'tpo' | 'student' | 'recruiter';