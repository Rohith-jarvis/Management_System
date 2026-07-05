'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/stores/auth';
import { api } from '@/lib/api';
import type { Job, Application } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Briefcase, Plus, LogOut, Building2, Download, Bot, Users, FileText,
  GraduationCap, Mail, CheckCircle2, XCircle, ArrowRight
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  APPLIED: 'bg-blue-100 text-blue-800',
  SHORTLISTED: 'bg-amber-100 text-amber-800',
  INTERVIEW: 'bg-purple-100 text-purple-800',
  PLACED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  OPEN: 'bg-emerald-100 text-emerald-800',
};

const NEXT_STATUS: Record<string, string> = {
  APPLIED: 'SHORTLISTED',
  SHORTLISTED: 'INTERVIEW',
  INTERVIEW: 'PLACED',
};

export function RecruiterDashboard() {
  const { user, token, logout } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobApps, setSelectedJobApps] = useState<Application[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [activeTab, setActiveTab] = useState<'myjobs' | 'applicants' | 'agent'>('myjobs');
  const [loading, setLoading] = useState(true);
  const [showJobDialog, setShowJobDialog] = useState(false);
  const [agentResult, setAgentResult] = useState<import('@/lib/types').AgentMatchResult | null>(null);

  const [jobForm, setJobForm] = useState({
    title: '', description: '', company: '', minCgpa: '7.0', maxBacklogs: '0',
    eligibleBranches: 'CSE,ECE,IT,ME,CE,EE', packageLPA: '', location: '',
  });

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const jobsRes = await api.getJobs(token);
      setJobs(jobsRes.jobs);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadData(); }, [loadData]);

  const loadJobApplications = async (jobId: string) => {
    if (!token) return;
    setSelectedJobId(jobId);
    try {
      const res = await api.getApplications(token, jobId);
      setSelectedJobApps(res.applications);
      setActiveTab('applicants');
    } catch {
      toast.error('Failed to load applications');
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const result = await api.createJob(token, {
        ...jobForm,
        minCgpa: parseFloat(jobForm.minCgpa),
        maxBacklogs: parseInt(jobForm.maxBacklogs),
        packageLPA: jobForm.packageLPA ? parseFloat(jobForm.packageLPA) : null,
      });
      toast.success(`Job created! Agent matched ${result.agent.eligibleCount} students.`);
      setShowJobDialog(false);
      setJobForm({ title: '', description: '', company: '', minCgpa: '7.0', maxBacklogs: '0', eligibleBranches: 'CSE,ECE,IT,ME,CE,EE', packageLPA: '', location: '' });
      loadData();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleStatusUpdate = async (appId: string, newStatus: string) => {
    if (!token) return;
    try {
      await api.updateApplicationStatus(token, appId, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      if (selectedJobId) loadJobApplications(selectedJobId);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleRunAgent = async (jobId: string) => {
    if (!token) return;
    try {
      const result = await api.runMatch(token, jobId);
      setAgentResult(result);
      toast.success(`Matched ${result.agentReport.eligibleCount} students. ${result.notifications.length} notifications sent.`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const downloadCSV = () => {
    if (!agentResult) return;
    const headers = Object.keys(agentResult.spreadsheetData[0] || {}).join(',');
    const rows = agentResult.spreadsheetData.map(r => Object.values(r).join(','));
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eligible_students_${agentResult.job.title.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Spreadsheet downloaded');
  };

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Placement Coordinator</h1>
                <p className="text-xs text-muted-foreground">Recruiter Portal — {user?.recruiterProfile?.company}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
              <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold">{jobs.length}</p>
              <p className="text-xs text-muted-foreground">Posted Jobs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold">{jobs.reduce((a, j) => a + (j._count?.applications || 0), 0)}</p>
              <p className="text-xs text-muted-foreground">Total Applications</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold">{selectedJobApps.filter(a => a.status === 'PLACED').length}</p>
              <p className="text-xs text-muted-foreground">Placed (selected job)</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="myjobs"><Briefcase className="w-4 h-4 mr-1.5" />My Jobs</TabsTrigger>
            <TabsTrigger value="applicants"><Users className="w-4 h-4 mr-1.5" />Applicants</TabsTrigger>
            <TabsTrigger value="agent"><Bot className="w-4 h-4 mr-1.5" />Agent</TabsTrigger>
          </TabsList>

          {/* My Jobs */}
          <TabsContent value="myjobs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Job Postings</h2>
              <Dialog open={showJobDialog} onOpenChange={setShowJobDialog}>
                <DialogTrigger asChild>
                  <Button><Plus className="w-4 h-4 mr-1.5" />Post New Job</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Post a New Job</DialogTitle>
                    <DialogDescription>The agent will automatically match and notify eligible students.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateJob} className="space-y-3">
                    <div className="space-y-1.5"><Label>Title</Label><Input value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} required /></div>
                    <div className="space-y-1.5"><Label>Company</Label><Input value={jobForm.company} onChange={e => setJobForm({ ...jobForm, company: e.target.value })} required /></div>
                    <div className="space-y-1.5"><Label>Description</Label><Textarea value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} required /></div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5"><Label>Min CGPA</Label><Input type="number" step="0.1" value={jobForm.minCgpa} onChange={e => setJobForm({ ...jobForm, minCgpa: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Max Backlogs</Label><Input type="number" min="0" value={jobForm.maxBacklogs} onChange={e => setJobForm({ ...jobForm, maxBacklogs: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Package (LPA)</Label><Input type="number" step="0.1" value={jobForm.packageLPA} onChange={e => setJobForm({ ...jobForm, packageLPA: e.target.value })} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5"><Label>Location</Label><Input value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Eligible Branches</Label><Input value={jobForm.eligibleBranches} onChange={e => setJobForm({ ...jobForm, eligibleBranches: e.target.value })} /></div>
                    </div>
                    <Button type="submit" className="w-full">Post Job & Run Agent</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {jobs.map(job => (
                <Card key={job.id} className={selectedJobId === job.id ? 'ring-2 ring-primary/30' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{job.title}</CardTitle>
                      <Badge className={STATUS_COLORS[job.status]}>{job.status}</Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />{job.company}
                      {job.location && <span className="mx-1">&middot;</span>}
                      {job.location}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>Min CGPA: {job.minCgpa}</span>
                      <span>Max Backlogs: {job.maxBacklogs}</span>
                      <span>Branches: {job.eligibleBranches}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => loadJobApplications(job.id)}>
                        <Users className="w-3.5 h-3.5 mr-1" />View Applicants ({job._count?.applications || 0})
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleRunAgent(job.id)}>
                        <Bot className="w-3.5 h-3.5 mr-1" />Run Agent
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Applicants Tab */}
          <TabsContent value="applicants">
            {!selectedJobId ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>Select a job from &quot;My Jobs&quot; to view applicants</p>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">
                    Applicants for: {jobs.find(j => j.id === selectedJobId)?.title}
                  </h2>
                  <Badge variant="secondary">{selectedJobApps.length} students</Badge>
                </div>

                <Card>
                  <ScrollArea className="max-h-[500px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="hidden sm:table-cell">Branch</TableHead>
                          <TableHead className="hidden md:table-cell">CGPA</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedJobApps.map(app => (
                          <TableRow key={app.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{app.student?.user?.name}</p>
                                <p className="text-xs text-muted-foreground">{app.student?.rollNo}</p>
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge variant="outline">{app.student?.branch}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell font-medium">{app.student?.cgpa}</TableCell>
                            <TableCell>
                              <Badge className={STATUS_COLORS[app.status]}>{app.status}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {NEXT_STATUS[app.status] && (
                                  <Button size="sm" variant="outline" className="h-7 text-xs"
                                    onClick={() => handleStatusUpdate(app.id, NEXT_STATUS[app.status])}>
                                    <ArrowRight className="w-3 h-3 mr-1" />{NEXT_STATUS[app.status]}
                                  </Button>
                                )}
                                <Button size="sm" variant="ghost" className="h-7 text-xs text-red-600 hover:text-red-700"
                                  onClick={() => handleStatusUpdate(app.id, 'REJECTED')}>
                                  <XCircle className="w-3 h-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Agent Tab */}
          <TabsContent value="agent">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-violet-100 text-violet-700">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle>Agent Matchmaker</CardTitle>
                    <CardDescription>Run the matching agent on your job postings to find eligible students, auto-apply, and download reports.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-3">
                  {jobs.map(job => (
                    <Button key={job.id} variant="outline" className="h-auto p-3 justify-start"
                      onClick={() => handleRunAgent(job.id)}>
                      <Bot className="w-4 h-4 mr-2 shrink-0" />
                      <div className="text-left">
                        <p className="font-medium text-sm">{job.title}</p>
                        <p className="text-xs text-muted-foreground">{job.company} — {job._count?.applications || 0} apps</p>
                      </div>
                    </Button>
                  ))}
                </div>

                {agentResult && (
                  <div className="space-y-4 mt-4">
                    <Separator />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg bg-slate-100 text-center">
                        <p className="text-2xl font-bold">{agentResult.agentReport.totalStudents}</p>
                        <p className="text-xs text-muted-foreground">Total Students</p>
                      </div>
                      <div className="p-3 rounded-lg bg-emerald-50 text-center">
                        <p className="text-2xl font-bold text-emerald-600">{agentResult.agentReport.eligibleCount}</p>
                        <p className="text-xs text-muted-foreground">Eligible</p>
                      </div>
                      <div className="p-3 rounded-lg bg-red-50 text-center">
                        <p className="text-2xl font-bold text-red-600">{agentResult.agentReport.ineligibleCount}</p>
                        <p className="text-xs text-muted-foreground">Ineligible</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-50 text-center">
                        <p className="text-2xl font-bold text-blue-600">{agentResult.agentReport.eligibilityRate}%</p>
                        <p className="text-xs text-muted-foreground">Eligibility Rate</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={downloadCSV}>
                        <Download className="w-3.5 h-3.5 mr-1.5" />Download CSV Spreadsheet
                      </Button>
                      <Badge variant="secondary">
                        <Mail className="w-3 h-3 mr-1" />
                        {agentResult.notifications.length} email notifications sent
                      </Badge>
                      <Badge variant="secondary">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {agentResult.agentReport.applicationsCreated} new applications
                      </Badge>
                    </div>

                    <ScrollArea className="max-h-60">
                      <div className="space-y-1">
                        {agentResult.eligibleStudents.map(s => (
                          <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50 text-sm">
                            <span className="font-medium">{s.name}</span>
                            <div className="flex gap-3 text-xs text-muted-foreground">
                              <span>{s.branch}</span><span>CGPA: {s.cgpa}</span><span>{s.email}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}