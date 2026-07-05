'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/stores/auth';
import { api } from '@/lib/api';
import type { Job, Application, ResumeParseResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { AssessmentModal } from './AssessmentModal';
import {
  Briefcase, CheckCircle2, Clock, MapPin, IndianRupee, GraduationCap,
  LogOut, User, FileText, AlertCircle, Building2, Filter, Brain, Sparkles,
  Upload, Tag, Hash, Layers, FileSearch,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  APPLIED: 'bg-blue-100 text-blue-800',
  SHORTLISTED: 'bg-amber-100 text-amber-800',
  INTERVIEW: 'bg-purple-100 text-purple-800',
  PLACED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  OPEN: 'bg-emerald-100 text-emerald-800',
};

const CONFIDENCE_COLORS: Record<string, string> = {
  high: 'bg-emerald-100 text-emerald-800',
  medium: 'bg-amber-100 text-amber-800',
  low: 'bg-slate-100 text-slate-600',
};

const SAMPLE_RESUME = `ARJUN MEHTA
CSE2024001 | arjun.mehta@college.edu | +91-9000000001
Bachelor of Technology in Computer Science & Engineering | CGPA: 9.2

SKILLS & TECHNOLOGIES
Languages: Java, Python, JavaScript, TypeScript, SQL, C++
Frameworks: React, Next.js, Node.js, Express, Spring Boot, Django, Flutter
Databases: PostgreSQL, MongoDB, Redis, MySQL
Tools & Platforms: Git, GitHub, Docker, Kubernetes, AWS (EC2, S3, Lambda), Linux, VS Code, Postman
Other: REST APIs, Microservices, CI/CD, Agile/Scrum, Data Structures, Algorithms, System Design

ACADEMIC PROJECTS
Online Learning Management System
Built a full-stack web application using React, Node.js, and PostgreSQL supporting 500+ concurrent users with real-time notifications.

E-Commerce Analytics Dashboard
Developed a data visualization platform using Python, Pandas, and React with interactive charts for sales forecasting.

Intelligent Query Assistant for Student Support
Created a query assistant using Python, TensorFlow, and Flask that handles 1000+ student queries daily.

INTERNSHIP EXPERIENCE
Software Developer Intern at TechCorp Solutions (May 2024 - July 2024)
- Developed RESTful APIs using Node.js and Express serving 10,000+ daily requests
- Implemented CI/CD pipelines using GitHub Actions and Docker
- Worked on microservices architecture migration from monolithic application

CERTIFICATIONS
- AWS Certified Solutions Architect Associate
- Meta Front-End Developer Professional Certificate`;

export function StudentDashboard() {
  const { user, token, logout, fetchMe } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<{
    branch: string; cgpa: number; backlogs: number; rollNo: string;
    semester: number; extractedSkills: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Resume parser state
  const [resumeText, setResumeText] = useState(user?.studentProfile?.resumeUrl || '');

  useEffect(() => {
    if (user?.studentProfile?.resumeUrl && !resumeText) {
      setResumeText(user.studentProfile.resumeUrl);
    }
  }, [user?.studentProfile?.resumeUrl]);
  const [parseResult, setParseResult] = useState<ResumeParseResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [showResumeDialog, setShowResumeDialog] = useState(false);

  // Assessment state
  const [assessmentJobId, setAssessmentJobId] = useState('');
  const [assessmentJobTitle, setAssessmentJobTitle] = useState('');
  const [showAssessment, setShowAssessment] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.getJobs(token),
        api.getApplications(token),
      ]);
      setJobs(jobsRes.jobs);
      setApplications(appsRes.applications);
      setProfile(user?.studentProfile ? {
        branch: user.studentProfile.branch,
        cgpa: user.studentProfile.cgpa,
        backlogs: user.studentProfile.backlogs,
        rollNo: user.studentProfile.rollNo,
        semester: user.studentProfile.semester,
        extractedSkills: user.studentProfile.extractedSkills || '',
      } : null);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [token, user?.studentProfile]);

  useEffect(() => { loadData(); }, [loadData]);

  const isEligible = (job: Job): { eligible: boolean; reasons: string[] } => {
    if (!profile) return { eligible: false, reasons: ['Profile not found'] };
    const reasons: string[] = [];
    const branches = job.eligibleBranches.split(',').map(b => b.trim().toUpperCase());
    if (!branches.includes(profile.branch.toUpperCase())) reasons.push('Branch not eligible');
    if (profile.cgpa < job.minCgpa) reasons.push(`CGPA ${profile.cgpa} < ${job.minCgpa}`);
    if (profile.backlogs > job.maxBacklogs) reasons.push(`Backlogs ${profile.backlogs} > ${job.maxBacklogs}`);
    return { eligible: reasons.length === 0, reasons };
  };

  const hasApplied = (jobId: string) => applications.some(a => a.jobId === jobId);
  const getApplicationStatus = (jobId: string) => applications.find(a => a.jobId === jobId)?.status;

  const handleApplyClick = (jobId: string, jobTitle: string) => {
    setAssessmentJobId(jobId);
    setAssessmentJobTitle(jobTitle);
    setShowAssessment(true);
  };

  const handleAssessmentComplete = async () => {
    setShowAssessment(false);
    // After passing assessment, submit the application
    if (!token) return;
    try {
      await api.applyToJob(token, assessmentJobId);
      toast.success('Application submitted successfully after passing assessment!');
      loadData();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleParseResume = async () => {
    if (!token || !resumeText.trim()) {
      toast.error('Please enter resume text');
      return;
    }
    setParsing(true);
    try {
      const result = await api.parseResume(token, resumeText);
      setParseResult(result);
      toast.success(result.summary);
      // Refresh global auth profile state so everything stays in sync
      await fetchMe();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setParsing(false);
    }
  };

  const filteredApps = statusFilter === 'ALL' ? applications : applications.filter(a => a.status === statusFilter);
  const mySkills = profile?.extractedSkills ? profile.extractedSkills.split(',').filter(Boolean) : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Placement Coordinator</h1>
                <p className="text-xs text-muted-foreground">Student Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
              <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Profile Card */}
        {profile && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{user?.name}</h2>
                    <p className="text-sm text-muted-foreground">{profile.rollNo} &middot; Semester {profile.semester}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className="text-center px-4 py-2 rounded-lg bg-slate-100">
                    <p className="text-xl font-bold text-emerald-600">{profile.cgpa}</p>
                    <p className="text-xs text-muted-foreground">CGPA</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-slate-100">
                    <p className="text-xl font-bold">{profile.branch}</p>
                    <p className="text-xs text-muted-foreground">Branch</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-slate-100">
                    <p className="text-xl font-bold">{profile.backlogs}</p>
                    <p className="text-xs text-muted-foreground">Backlogs</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-slate-100">
                    <p className="text-xl font-bold">{applications.length}</p>
                    <p className="text-xs text-muted-foreground">Applications</p>
                  </div>
                </div>
              </div>

              {/* Skills display */}
              {mySkills.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground mr-1">Extracted Skills ({mySkills.length}):</span>
                    {mySkills.map((skill, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{skill.trim()}</Badge>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="jobs">
          <TabsList className="mb-4">
            <TabsTrigger value="jobs"><Briefcase className="w-4 h-4 mr-1.5" />Available Jobs</TabsTrigger>
            <TabsTrigger value="applied"><FileText className="w-4 h-4 mr-1.5" />My Applications ({applications.length})</TabsTrigger>
            <TabsTrigger value="resume">
              <FileSearch className="w-4 h-4 mr-1.5" />
              Resume Skills
              {mySkills.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-[10px] px-1.5 py-0">{mySkills.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <div className="grid gap-4 sm:grid-cols-2">
              {jobs.map(job => {
                const { eligible, reasons } = isEligible(job);
                const applied = hasApplied(job.id);
                const appStatus = getApplicationStatus(job.id);

                return (
                  <Card key={job.id} className={applied ? 'ring-2 ring-primary/20' : ''}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{job.title}</CardTitle>
                          <CardDescription className="flex items-center gap-1.5 mt-1">
                            <Building2 className="w-3.5 h-3.5" />{job.company}
                          </CardDescription>
                        </div>
                        <Badge className={STATUS_COLORS[job.status]}>{job.status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>

                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {job.packageLPA && (
                          <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" />{job.packageLPA} LPA</span>
                        )}
                        {job.location && (
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                        )}
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job._count?.applications || 0} applicants</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-xs">Min CGPA: {job.minCgpa}</Badge>
                        <Badge variant="outline" className="text-xs">Max Backlogs: {job.maxBacklogs}</Badge>
                        {job.eligibleBranches.split(',').map(b => (
                          <Badge key={b} variant="secondary" className="text-xs">{b.trim()}</Badge>
                        ))}
                      </div>

                      {applied && appStatus ? (
                        <div className="flex items-center gap-2 pt-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="text-sm font-medium">Applied</span>
                          <Badge className={STATUS_COLORS[appStatus]}>{appStatus}</Badge>
                        </div>
                      ) : !eligible ? (
                        <div>
                          <Button size="sm" variant="ghost" disabled className="text-muted-foreground w-full justify-start">
                            <AlertCircle className="w-4 h-4 mr-1.5" />
                            Not Eligible
                          </Button>
                          {reasons.map((r, i) => (
                            <p key={i} className="text-xs text-red-500 ml-6 mt-0.5">{r}</p>
                          ))}
                        </div>
                      ) : (
                        <Button size="sm" className="w-full" onClick={() => handleApplyClick(job.id, job.title)}>
                          <Brain className="w-4 h-4 mr-1.5" />
                          Apply & Take Assessment
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applied">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <div className="flex gap-1.5 flex-wrap">
                {['ALL', 'APPLIED', 'SHORTLISTED', 'INTERVIEW', 'PLACED', 'REJECTED'].map(s => (
                  <Button
                    key={s}
                    size="sm"
                    variant={statusFilter === s ? 'default' : 'outline'}
                    onClick={() => setStatusFilter(s)}
                    className="h-7 text-xs"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            {filteredApps.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No applications found</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3">
                {filteredApps.map(app => (
                  <Card key={app.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{app.job?.title}</h3>
                          <p className="text-sm text-muted-foreground">{app.job?.company}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Applied: {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {app.assessmentScore >= 0 && (
                            <Badge variant="outline" className={app.assessmentScore >= 40 ? 'text-emerald-600' : 'text-red-500'}>
                              Assessment: {app.assessmentScore}%
                            </Badge>
                          )}
                          <Badge className={`shrink-0 ${STATUS_COLORS[app.status]}`}>{app.status}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Resume Parser Tab */}
          <TabsContent value="resume">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Input section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Upload className="w-5 h-5" />
                    Resume Skill Extractor
                  </CardTitle>
                  <CardDescription>
                    Paste your resume text below to extract technical skills, categorize them, and update your profile automatically.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Resume Text</Label>
                    <Textarea
                      value={resumeText}
                      onChange={e => setResumeText(e.target.value)}
                      placeholder="Paste your full resume text here..."
                      className="min-h-[250px] font-mono text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleParseResume} disabled={parsing} className="flex-1">
                      <Sparkles className="w-4 h-4 mr-1.5" />
                      {parsing ? 'Analyzing...' : 'Extract Skills'}
                    </Button>
                    <Button variant="outline" onClick={() => { setResumeText(SAMPLE_RESUME); }}>
                      Load Sample
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Results section */}
              <div className="space-y-4">
                {/* Existing skills */}
                {mySkills.length > 0 && !parseResult && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Your Current Skills</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1.5">
                        {mySkills.map((skill, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">{skill.trim()}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Parse results */}
                {parseResult && (
                  <>
                    {/* Summary card */}
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 rounded-lg bg-violet-100 text-violet-700">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{parseResult.summary}</p>
                            <p className="text-xs text-muted-foreground">
                              {parseResult.skillCount} skills across {Object.keys(parseResult.categoryBreakdown).length} categories
                            </p>
                          </div>
                        </div>

                        {/* Category breakdown */}
                        <div className="space-y-2">
                          {Object.entries(parseResult.categoryBreakdown).map(([cat, count]) => {
                            const max = Math.max(...Object.values(parseResult.categoryBreakdown));
                            const pct = Math.round((count / max) * 100);
                            const catLabel = cat.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                            return (
                              <div key={cat} className="flex items-center gap-2">
                                <span className="w-24 text-xs text-muted-foreground truncate">{catLabel}</span>
                                <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="w-6 text-xs text-right font-medium">{count}</span>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Extracted skills list */}
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Tag className="w-4 h-4" />
                          Extracted Skills ({parseResult.extractedSkills.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[240px] max-h-[240px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                          <div className="h-full overflow-y-auto space-y-1 p-3">
                            {parseResult.extractedSkills.map((s, i) => (
                              <div key={i} className="flex items-start justify-between gap-2 py-1">
                                <span className="text-sm min-w-0 truncate">{s.skill}</span>
                                <div className="flex shrink-0 items-center gap-2">
                                  <Badge variant="outline" className="text-[10px]">
                                    {s.category.replace(/-/g, ' ')}
                                  </Badge>
                                  <Badge className={`text-[10px] ${CONFIDENCE_COLORS[s.confidence]}`}>
                                    {s.confidence}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Projects */}
                    {parseResult.projects.length > 0 && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2">
                            <Layers className="w-4 h-4" />
                            Detected Projects ({parseResult.projects.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1.5">
                            {parseResult.projects.map((project, i) => (
                              <div key={i} className="flex flex-col gap-1 rounded-md border border-slate-200 bg-slate-50 p-3">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-sm font-medium leading-snug text-slate-900">{project.title}</p>
                                  <Badge variant="secondary" className="text-[10px] uppercase tracking-[0.08em]">
                                    {project.category}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Assessment Modal */}
      <AssessmentModal
        open={showAssessment}
        onOpenChange={setShowAssessment}
        jobId={assessmentJobId}
        jobTitle={assessmentJobTitle}
        token={token || ''}
        onAssessmentComplete={handleAssessmentComplete}
      />
    </div>
  );
}