'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/stores/auth';
import { api } from '@/lib/api';
import type { Analytics, Job, StudentProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import {
  Users, Briefcase, FileText, Trophy, TrendingUp, Search, Plus, Trash2,
  Bot, Mail, Download, RefreshCw, LogOut, GraduationCap, ChevronRight, BarChart3,
  Brain, Sparkles, AlertTriangle, CheckCircle2,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  APPLIED: 'bg-blue-100 text-blue-800',
  SHORTLISTED: 'bg-amber-100 text-amber-800',
  INTERVIEW: 'bg-purple-100 text-purple-800',
  PLACED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  OPEN: 'bg-emerald-100 text-emerald-800',
  CLOSED: 'bg-gray-100 text-gray-800',
  COMPLETED: 'bg-slate-100 text-slate-800',
};

export function TPODashboard() {
  const { user, token, logout } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [students, setStudents] = useState<(StudentProfile & { user?: { name: string; email: string }; _count?: { applications: number } })[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [matchResult, setMatchResult] = useState<import('@/lib/types').AgentMatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMatchDialog, setShowMatchDialog] = useState(false);
  const [showJobDialog, setShowJobDialog] = useState(false);
  const [selectedJobForMatch, setSelectedJobForMatch] = useState('');
  const [filterBranch, setFilterBranch] = useState('ALL');
  const [filterCgpa, setFilterCgpa] = useState('');
  const [filterBacklogs, setFilterBacklogs] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [jobForm, setJobForm] = useState({
    title: '', description: '', company: '', minCgpa: '7.0', maxBacklogs: '0',
    eligibleBranches: 'CSE,ECE,IT,ME,CE,EE', packageLPA: '', location: '',
  });

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [analyticsRes, studentsRes, jobsRes] = await Promise.all([
        api.getAnalytics(token),
        api.getStudents(token, { branch: filterBranch, minCgpa: filterCgpa, maxBacklogs: filterBacklogs, search: searchQuery }),
        api.getJobs(token),
      ]);
      setAnalytics(analyticsRes);
      setStudents(studentsRes.students);
      setJobs(jobsRes.jobs);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [token, filterBranch, filterCgpa, filterBacklogs, searchQuery]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSeed = async () => {
    try {
      const res = await api.seed();
      toast.success(`Seeded: ${(res as Record<string, string>).message}`);
      setLoading(true);
      setTimeout(loadData, 500);
    } catch {
      toast.error('Seed failed');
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
      toast.success(`Job created! Agent found ${result.agent.eligibleCount} eligible students, created ${result.agent.applicationsCreated} applications.`);
      setShowJobDialog(false);
      setJobForm({ title: '', description: '', company: '', minCgpa: '7.0', maxBacklogs: '0', eligibleBranches: 'CSE,ECE,IT,ME,CE,EE', packageLPA: '', location: '' });
      loadData();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!token) return;
    try {
      await api.deleteJob(token, id);
      toast.success('Job deleted');
      loadData();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleRunAgent = async () => {
    if (!token || !selectedJobForMatch) return;
    try {
      const result = await api.runMatch(token, selectedJobForMatch);
      setMatchResult(result);
      toast.success(`Agent matched ${result.agentReport.eligibleCount} students (${result.agentReport.eligibilityRate}% eligibility rate)`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const downloadSpreadsheet = () => {
    if (!matchResult) return;
    const headers = Object.keys(matchResult.spreadsheetData[0] || {}).join(',');
    const rows = matchResult.spreadsheetData.map(r => Object.values(r).join(','));
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eligible_students_${matchResult.job.title.replace(/\s+/g, '_')}.csv`;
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
                <p className="text-xs text-muted-foreground">TPO Admin Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
              <Button variant="outline" size="sm" onClick={handleSeed}><RefreshCw className="w-4 h-4 mr-1.5" />Re-Seed</Button>
              <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Students', value: analytics?.metrics.totalStudents, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Active Drives', value: analytics?.metrics.totalJobs, icon: Briefcase, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Total Applications', value: analytics?.metrics.totalApplications, icon: FileText, color: 'text-amber-600 bg-amber-50' },
            { label: 'Placed', value: analytics?.metrics.placedCount, icon: Trophy, color: 'text-purple-600 bg-purple-50' },
          ].map((m) => (
            <Card key={m.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${m.color}`}>
                    <m.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{m.value}</p>
                    <p className="text-xs text-muted-foreground">{m.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Extra metrics row */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-2.5 rounded-lg text-teal-600 bg-teal-50">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics?.metrics.avgCgpa}</p>
                <p className="text-xs text-muted-foreground">Average CGPA</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-2.5 rounded-lg text-rose-600 bg-rose-50">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics?.metrics.placementRate}%</p>
                <p className="text-xs text-muted-foreground">Placement Rate</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="drives">
          <TabsList className="mb-4">
            <TabsTrigger value="drives"><Briefcase className="w-4 h-4 mr-1.5" />Drives</TabsTrigger>
            <TabsTrigger value="students"><Users className="w-4 h-4 mr-1.5" />Students</TabsTrigger>
            <TabsTrigger value="agent"><Bot className="w-4 h-4 mr-1.5" />Agent</TabsTrigger>
            <TabsTrigger value="placement-analytics"><TrendingUp className="w-4 h-4 mr-1.5" />Placement Analytics</TabsTrigger>
            <TabsTrigger value="branches"><BarChart3 className="w-4 h-4 mr-1.5" />Charts</TabsTrigger>
            <TabsTrigger value="futures"><Sparkles className="w-4 h-4 mr-1.5" />Futures</TabsTrigger>
          </TabsList>

          {/* Drives Tab */}
          <TabsContent value="drives">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Placement Drives</h2>
              <Dialog open={showJobDialog} onOpenChange={setShowJobDialog}>
                <DialogTrigger asChild>
                  <Button><Plus className="w-4 h-4 mr-1.5" />New Drive</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Create Placement Drive</DialogTitle>
                    <DialogDescription>Post a new job. The agent will auto-match eligible students.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateJob} className="space-y-3">
                    <div className="space-y-1.5"><Label>Title</Label><Input value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Software Engineer" required /></div>
                    <div className="space-y-1.5"><Label>Company</Label><Input value={jobForm.company} onChange={e => setJobForm({ ...jobForm, company: e.target.value })} placeholder="TCS" required /></div>
                    <div className="space-y-1.5"><Label>Description</Label><Textarea value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} placeholder="Job description..." required /></div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5"><Label>Min CGPA</Label><Input type="number" step="0.1" value={jobForm.minCgpa} onChange={e => setJobForm({ ...jobForm, minCgpa: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Max Backlogs</Label><Input type="number" min="0" value={jobForm.maxBacklogs} onChange={e => setJobForm({ ...jobForm, maxBacklogs: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Package (LPA)</Label><Input type="number" step="0.1" value={jobForm.packageLPA} onChange={e => setJobForm({ ...jobForm, packageLPA: e.target.value })} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5"><Label>Location</Label><Input value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} placeholder="Bangalore" /></div>
                      <div className="space-y-1.5"><Label>Eligible Branches</Label><Input value={jobForm.eligibleBranches} onChange={e => setJobForm({ ...jobForm, eligibleBranches: e.target.value })} placeholder="CSE,ECE,IT" /></div>
                    </div>
                    <Button type="submit" className="w-full">Create Drive & Run Agent</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-3">
              {jobs.map(job => (
                <Card key={job.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{job.title}</h3>
                          <Badge variant="outline" className={STATUS_COLORS[job.status]}>{job.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{job.company} &middot; {job.location || 'Remote'} {job.packageLPA ? `· ${job.packageLPA} LPA` : ''}</p>
                        <p className="text-xs text-muted-foreground mt-1">Min CGPA: {job.minCgpa} | Max Backlogs: {job.maxBacklogs} | Branches: {job.eligibleBranches}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="secondary">{job._count?.applications || 0} apps</Badge>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedJobForMatch(job.id); setShowMatchDialog(true); }}>
                          <Bot className="w-3.5 h-3.5 mr-1" />Run Agent
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDeleteJob(job.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
              <h2 className="text-lg font-semibold">Students ({students.length})</h2>
              <div className="flex flex-wrap gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search students..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9" />
                </div>
                <Select value={filterBranch} onValueChange={setFilterBranch}>
                  <SelectTrigger className="w-[130px]"><SelectValue placeholder="Branch" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Branches</SelectItem>
                    {['CSE', 'ECE', 'IT', 'ME', 'CE', 'EE'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input type="number" step="0.1" placeholder="Min CGPA" className="w-[110px]" value={filterCgpa} onChange={e => setFilterCgpa(e.target.value)} />
                <Input type="number" placeholder="Max Backlogs" className="w-[130px]" value={filterBacklogs} onChange={e => setFilterBacklogs(e.target.value)} />
              </div>
            </div>

            <Card>
              <ScrollArea className="max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">Roll No</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>CGPA</TableHead>
                      <TableHead className="hidden md:table-cell">Backlogs</TableHead>
                      <TableHead className="hidden lg:table-cell">Apps</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.user?.name || s.userId}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{s.rollNo}</TableCell>
                        <TableCell><Badge variant="outline">{s.branch}</Badge></TableCell>
                        <TableCell>
                          <span className={s.cgpa >= 8 ? 'text-emerald-600 font-semibold' : s.cgpa >= 7 ? 'text-amber-600' : 'text-red-600'}>
                            {s.cgpa}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {s.backlogs > 0 ? <Badge variant="destructive">{s.backlogs}</Badge> : <span className="text-muted-foreground">0</span>}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">{s._count?.applications || 0}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </Card>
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
                    <CardTitle>Placement Agent Matchmaker</CardTitle>
                    <CardDescription>Automatically matches students against job criteria, creates applications, and generates downloadable reports.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Select value={selectedJobForMatch} onValueChange={setSelectedJobForMatch}>
                    <SelectTrigger className="flex-1"><SelectValue placeholder="Select a job to run the agent..." /></SelectTrigger>
                    <SelectContent>
                      {jobs.map(j => <SelectItem key={j.id} value={j.id}>{j.title} — {j.company}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleRunAgent} disabled={!selectedJobForMatch}>
                    <Bot className="w-4 h-4 mr-1.5" />Run Matchmaker
                  </Button>
                </div>

                {matchResult && (
                  <div className="space-y-4">
                    <Separator />
                    {/* Agent Report */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg bg-slate-100 text-center">
                        <p className="text-2xl font-bold">{matchResult.agentReport.totalStudents}</p>
                        <p className="text-xs text-muted-foreground">Total Students</p>
                      </div>
                      <div className="p-3 rounded-lg bg-emerald-50 text-center">
                        <p className="text-2xl font-bold text-emerald-600">{matchResult.agentReport.eligibleCount}</p>
                        <p className="text-xs text-muted-foreground">Eligible</p>
                      </div>
                      <div className="p-3 rounded-lg bg-red-50 text-center">
                        <p className="text-2xl font-bold text-red-600">{matchResult.agentReport.ineligibleCount}</p>
                        <p className="text-xs text-muted-foreground">Ineligible</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-50 text-center">
                        <p className="text-2xl font-bold text-blue-600">{matchResult.agentReport.eligibilityRate}%</p>
                        <p className="text-xs text-muted-foreground">Eligibility Rate</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={downloadSpreadsheet}>
                        <Download className="w-3.5 h-3.5 mr-1.5" />Download CSV
                      </Button>
                      <Badge variant="secondary">
                        <Mail className="w-3 h-3 mr-1" />
                        {matchResult.notifications.length} notifications sent
                      </Badge>
                      <Badge variant="secondary">
                        {matchResult.agentReport.applicationsCreated} new applications created
                      </Badge>
                    </div>

                    {/* Eligible Students */}
                    <div>
                      <h3 className="font-semibold mb-2">Eligible Students ({matchResult.eligibleStudents.length})</h3>
                      <ScrollArea className="max-h-60">
                        <div className="space-y-1">
                          {matchResult.eligibleStudents.map(s => (
                            <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50 text-sm">
                              <div className="flex items-center gap-2">
                                <ChevronRight className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="font-medium">{s.name}</span>
                                <span className="text-muted-foreground">({s.rollNo})</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span>{s.branch}</span>
                                <span>CGPA: {s.cgpa}</span>
                                <span>Backlogs: {s.backlogs}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>

                    {/* Ineligible Students */}
                    {matchResult.ineligibleStudents.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-2">Ineligible Students ({matchResult.ineligibleStudents.length})</h3>
                        <ScrollArea className="max-h-40">
                          <div className="space-y-1">
                            {matchResult.ineligibleStudents.map(s => (
                              <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-red-50/50 text-sm">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{s.name}</span>
                                  <span className="text-muted-foreground">({s.rollNo})</span>
                                </div>
                                <span className="text-xs text-red-600">{s.reason}</span>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Placement Analytics Tab — Advanced Features */}
          <TabsContent value="placement-analytics">
            <div className="space-y-6">

              {/* ─── Row 1: Total Placed + Eligible vs Ineligible Ratio ─── */}
              <div className="grid gap-4 md:grid-cols-2">

                {/* Total Placed Students Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-emerald-600" />
                      Total Placed Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end gap-4 mb-4">
                      <div>
                        <p className="text-5xl font-bold text-emerald-600">{analytics?.metrics.placedCount || 0}</p>
                        <p className="text-sm text-muted-foreground">out of {analytics?.metrics.totalStudents} students</p>
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Placement Rate</span>
                          <span className="font-semibold text-foreground">{analytics?.metrics.placementRate}%</span>
                        </div>
                        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all"
                            style={{ width: `${analytics?.metrics.placementRate || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    {analytics?.recentPlacements && analytics.recentPlacements.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recent Placements</p>
                        {analytics.recentPlacements.slice(0, 5).map(p => (
                          <div key={p.id} className="flex items-center justify-between text-sm py-1">
                            <span className="truncate">{p.student?.user?.name}</span>
                            <span className="text-xs text-muted-foreground">{p.job?.company} {p.job?.packageLPA ? `(${p.job.packageLPA} LPA)` : ''}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Eligible vs Ineligible Ratio */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      Eligible vs Ineligible Ratio
                    </CardTitle>
                    <CardDescription>Across all active placement drives, how many students meet basic criteria</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-6 mb-4">
                      {/* Visual ratio bar */}
                      <div className="flex-1">
                        <div className="flex h-10 rounded-lg overflow-hidden">
                          <div
                            className="bg-emerald-500 flex items-center justify-center text-white text-xs font-bold transition-all"
                            style={{ width: `${analytics?.eligibilityRatio.eligiblePercent || 50}%` }}
                          >
                            {analytics?.eligibilityRatio.eligible || 0}
                          </div>
                          <div
                            className="bg-red-400 flex items-center justify-center text-white text-xs font-bold transition-all"
                            style={{ width: `${100 - (analytics?.eligibilityRatio.eligiblePercent || 50)}%` }}
                          >
                            {analytics?.eligibilityRatio.ineligible || 0}
                          </div>
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            Eligible ({analytics?.eligibilityRatio.eligiblePercent || 0}%)
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                            Ineligible ({100 - (analytics?.eligibilityRatio.eligiblePercent || 0)}%)
                          </span>
                        </div>
                      </div>
                      {/* Ratio display */}
                      <div className="text-center px-4 py-2 rounded-lg bg-slate-100 shrink-0">
                        <p className="text-2xl font-bold">{analytics?.eligibilityRatio.ratio || 'N/A'}</p>
                        <p className="text-xs text-muted-foreground">Ratio</p>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      This ratio represents the average eligibility across all {analytics?.metrics.totalJobs} drives. A ratio below 1.0 indicates most students face eligibility barriers. Consider expanding branch or CGPA criteria.
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* ─── Row 2: Assessment Analytics + Top Skills ─── */}
              <div className="grid gap-4 md:grid-cols-2">

                {/* Assessment Analytics */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Brain className="w-5 h-5 text-violet-600" />
                      Assessment Analytics
                    </CardTitle>
                    <CardDescription>Student performance on eligibility assessments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="p-3 rounded-lg bg-slate-50 text-center">
                        <p className="text-2xl font-bold">{analytics?.assessmentStats.totalTaken || 0}</p>
                        <p className="text-[10px] text-muted-foreground">Assessments Taken</p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 text-center">
                        <p className="text-2xl font-bold">{analytics?.assessmentStats.averageScore || 0}%</p>
                        <p className="text-[10px] text-muted-foreground">Avg Score</p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 text-center">
                        <p className="text-2xl font-bold">{analytics?.assessmentStats.passRate || 0}%</p>
                        <p className="text-[10px] text-muted-foreground">Pass Rate</p>
                      </div>
                    </div>

                    {/* Score Distribution */}
                    <p className="text-xs font-medium text-muted-foreground mb-2">Score Distribution</p>
                    <div className="space-y-2">
                      {analytics?.assessmentStats.scoreDistribution.map(s => {
                        const maxCount = Math.max(...(analytics?.assessmentStats.scoreDistribution.map(x => x.count) || [1]));
                        const pct = Math.round((s.count / maxCount) * 100);
                        const colorMap: Record<string, string> = {
                          '0-20': 'bg-red-400',
                          '21-40': 'bg-amber-400',
                          '41-60': 'bg-yellow-400',
                          '61-80': 'bg-emerald-400',
                          '81-100': 'bg-teal-500',
                        };
                        return (
                          <div key={s.range} className="flex items-center gap-3">
                            <span className="w-16 text-xs font-mono text-muted-foreground">{s.range}%</span>
                            <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full ${colorMap[s.range] || 'bg-slate-400'} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-6 text-xs text-right font-medium">{s.count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Top Skills Across Students */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-600" />
                      Top Skills Across Students
                    </CardTitle>
                    <CardDescription>Most common skills extracted from student resumes via resume parsing</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(analytics?.topSkills && analytics.topSkills.length > 0) ? (
                      <ScrollArea className="max-h-[260px]">
                        <div className="space-y-2">
                          {analytics.topSkills.map((s, i) => {
                            const maxCount = analytics?.topSkills[0]?.studentCount || 1;
                            const pct = Math.round((s.studentCount / maxCount) * 100);
                            return (
                              <div key={s.skill} className="flex items-center gap-3">
                                <span className="w-5 text-xs text-muted-foreground text-right">{i + 1}</span>
                                <span className="w-28 text-sm font-medium truncate">{s.skill}</span>
                                <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400/80 rounded-full transition-all" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="w-12 text-xs text-right text-muted-foreground">{s.studentCount} students</span>
                              </div>
                            );
                          })}
                        </div>
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                        <Sparkles className="w-8 h-8 mb-2 opacity-30" />
                        <p className="text-sm">No resume skills extracted yet.</p>
                        <p className="text-xs">Students need to use the Resume Skill Extractor in their portal.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* ─── Row 3: At-Risk Students ─── */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-red-100 text-red-700">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">At-Risk Students</CardTitle>
                      <CardDescription>
                        Students with CGPA 8.0+ but assessment scores below 50% — high academic performers who struggle with technical assessments
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {(analytics?.atRiskStudents && analytics.atRiskStudents.length > 0) ? (
                    <>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="destructive" className="text-xs">
                          {analytics.atRiskStudents.length} at-risk student{analytics.atRiskStudents.length !== 1 ? 's' : ''} identified
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Criteria: CGPA {'\u003e'}= 8.0, Avg Assessment Score {'<'} 50%
                        </Badge>
                      </div>

                      <ScrollArea className="max-h-[350px]">
                        <div className="space-y-2">
                          {analytics.atRiskStudents.map(s => (
                            <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-red-100 bg-red-50/30">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-2 h-10 rounded-full shrink-0 ${
                                  s.riskLevel === 'CRITICAL' ? 'bg-red-500' : s.riskLevel === 'HIGH' ? 'bg-orange-500' : 'bg-amber-400'
                                }`} />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-sm truncate">{s.name}</p>
                                    <Badge variant="outline" className={`text-[10px] ${
                                      s.riskLevel === 'CRITICAL' ? 'text-red-600 border-red-300' :
                                      s.riskLevel === 'HIGH' ? 'text-orange-600 border-orange-300' : 'text-amber-600 border-amber-300'
                                    }`}>
                                      {s.riskLevel}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground">{s.rollNo} &middot; {s.branch} &middot; {s.applicationsCount} application{s.applicationsCount !== 1 ? 's' : ''}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-4 shrink-0">
                                <div className="text-right">
                                  <p className="text-lg font-bold text-emerald-600">{s.cgpa}</p>
                                  <p className="text-[10px] text-muted-foreground">CGPA</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-red-600">{s.avgAssessmentScore}%</p>
                                  <p className="text-[10px] text-muted-foreground">Avg Assessment</p>
                                </div>
                                <div className="hidden sm:block max-w-[200px]">
                                  <p className="text-[10px] text-muted-foreground mb-0.5">Assessment Breakdown:</p>
                                  {s.assessmentDetails.map((a, i) => (
                                    <p key={i} className="text-[10px] text-muted-foreground truncate">
                                      {a.job} ({a.company}): <span className={a.score >= 40 ? 'text-emerald-600' : 'text-red-500'}>{a.score}%</span>
                                    </p>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                      <CheckCircle2 className="w-8 h-8 mb-2 opacity-30" />
                      <p className="text-sm">No at-risk students identified.</p>
                      <p className="text-xs mt-1">Students need to complete assessments before risk analysis can be performed.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          </TabsContent>

          {/* Charts Tab (renamed from Analytics) */}
          <TabsContent value="branches">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Branch Distribution</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics?.branchStats.map(b => {
                      const max = Math.max(...(analytics?.branchStats.map(x => x._count.id) || [1]));
                      const pct = Math.round((b._count.id / max) * 100);
                      return (
                        <div key={b.branch} className="flex items-center gap-3">
                          <span className="w-10 text-sm font-medium">{b.branch}</span>
                          <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-primary/80 rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-8 text-sm text-right font-medium">{b._count.id}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-base">Application Status Breakdown</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics?.statusBreakdown.map(s => {
                      const max = Math.max(...(analytics?.statusBreakdown.map(x => x._count.id) || [1]));
                      const pct = Math.round((s._count.id / max) * 100);
                      return (
                        <div key={s.status} className="flex items-center gap-3">
                          <span className={`w-24 text-sm font-medium px-2 py-0.5 rounded ${STATUS_COLORS[s.status]}`}>{s.status}</span>
                          <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-8 text-sm text-right font-medium">{s._count.id}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {analytics?.recentPlacements && analytics.recentPlacements.length > 0 && (
                <Card className="md:col-span-2">
                  <CardHeader><CardTitle className="text-base">Recent Placements</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {analytics.recentPlacements.map(p => (
                        <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50/50">
                          <Trophy className="w-5 h-5 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{p.student?.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{p.job?.title} at {p.job?.company} {p.job?.packageLPA ? `— ${p.job.packageLPA} LPA` : ''}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Futures Tab */}
          <TabsContent value="futures">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Futures</h2>
              <Dialog open={false} onOpenChange={() => {}}>
                <DialogTrigger asChild>
                  <Button onClick={() => { /* placeholder for future dialog */ }}><Plus className="w-4 h-4 mr-1.5" />New Future</Button>
                </DialogTrigger>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Upcoming Futures & Initiatives</CardTitle>
                <CardDescription>Define future programs, workshops, or special drives that the TPO plans to run.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">This section lists upcoming initiatives. You can track planned activities and their planned dates.</p>
                <div className="grid gap-3">
                  <div className="p-4 rounded-lg bg-slate-50">
                    <h3 className="font-semibold">Industry Workshop: Cloud Fundamentals</h3>
                    <p className="text-xs text-muted-foreground">Planned Date: 2026-08-15 · Category: Workshop</p>
                    <p className="mt-2 text-sm">A hands-on workshop introducing cloud basics, containers and deployment.</p>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50">
                    <h3 className="font-semibold">Soft Skills Bootcamp</h3>
                    <p className="text-xs text-muted-foreground">Planned Date: 2026-09-01 · Category: Training</p>
                    <p className="mt-2 text-sm">Resume writing, communication and interview preparation sessions for final year students.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Agent Match Dialog (for running from drives tab) */}
      <Dialog open={showMatchDialog && !!selectedJobForMatch} onOpenChange={(open) => { setShowMatchDialog(open); if (!open) { /* keep result */ } }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Agent Matchmaker</DialogTitle>
            <DialogDescription>Run the matching agent for this job</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Select &quot;{jobs.find(j => j.id === selectedJobForMatch)?.title}&quot; and click Run Matchmaker in the Agent tab.
            </p>
            <Button onClick={() => { setShowMatchDialog(false); }} variant="outline">Go to Agent Tab</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}