import type { User, Job, Application, Analytics, AgentMatchResult } from './types';

const BASE = '';

function headers(token?: string): HeadersInit {
  const h: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

async function handle<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify({ email, password }) }).then(r => handle<{ user: User; token: string }>(r)),

  signup: (data: { email: string; name: string; password: string; role: string; [key: string]: unknown }) =>
    fetch(`${BASE}/api/auth/signup`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => handle<{ user: User; token: string }>(r)),

  me: (token: string) =>
    fetch(`${BASE}/api/auth/me`, { headers: headers(token) }).then(r => handle<{ user: User }>(r)),

  // Jobs
  getJobs: (token: string, status?: string) =>
    fetch(`${BASE}/api/jobs${status ? `?status=${status}` : ''}`, { headers: headers(token) }).then(r => handle<{ jobs: Job[] }>(r)),

  createJob: (token: string, data: Record<string, unknown>) =>
    fetch(`${BASE}/api/jobs`, { method: 'POST', headers: headers(token), body: JSON.stringify(data) }).then(r => handle<{ job: Job; agent: { eligibleCount: number; applicationsCreated: number } }>(r)),

  updateJob: (token: string, data: Record<string, unknown>) =>
    fetch(`${BASE}/api/jobs`, { method: 'PATCH', headers: headers(token), body: JSON.stringify(data) }).then(r => handle<{ job: Job }>(r)),

  deleteJob: (token: string, id: string) =>
    fetch(`${BASE}/api/jobs`, { method: 'DELETE', headers: headers(token), body: JSON.stringify({ id }) }).then(r => handle<{ success: boolean }>(r)),

  // Applications
  getApplications: (token: string, jobId?: string) =>
    fetch(`${BASE}/api/applications${jobId ? `?jobId=${jobId}` : ''}`, { headers: headers(token) }).then(r => handle<{ applications: Application[] }>(r)),

  applyToJob: (token: string, jobId: string) =>
    fetch(`${BASE}/api/applications`, { method: 'POST', headers: headers(token), body: JSON.stringify({ jobId }) }).then(r => handle<{ application: Application }>(r)),

  updateApplicationStatus: (token: string, id: string, status: string) =>
    fetch(`${BASE}/api/applications`, { method: 'PATCH', headers: headers(token), body: JSON.stringify({ id, status }) }).then(r => handle<{ application: Application }>(r)),

  // Students (TPO)
  getStudents: (token: string, params?: { branch?: string; minCgpa?: string; maxBacklogs?: string; search?: string }) => {
    const sp = new URLSearchParams();
    if (params?.branch) sp.set('branch', params.branch);
    if (params?.minCgpa) sp.set('minCgpa', params.minCgpa);
    if (params?.maxBacklogs) sp.set('maxBacklogs', params.maxBacklogs);
    if (params?.search) sp.set('search', params.search);
    const qs = sp.toString();
    return fetch(`${BASE}/api/students${qs ? `?${qs}` : ''}`, { headers: headers(token) }).then(r => handle<{ students: Application['student'] & { user?: { id: string; name: string; email: string }; _count?: { applications: number } }[] }>(r));
  },

  // Analytics (TPO)
  getAnalytics: (token: string) =>
    fetch(`${BASE}/api/analytics`, { headers: headers(token) }).then(r => handle<Analytics>(r)),

  // Agent Matchmaker
  runMatch: (token: string, jobId: string) =>
    fetch(`${BASE}/api/agent/match`, { method: 'POST', headers: headers(token), body: JSON.stringify({ jobId }) }).then(r => handle<AgentMatchResult>(r)),

  // Seed
  seed: () =>
    fetch(`${BASE}/api/seed`, { method: 'POST' }).then(r => handle<Record<string, unknown>>(r)),
};