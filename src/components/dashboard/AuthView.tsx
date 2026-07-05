'use client';

import { useState } from 'react';
import { useAuth } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, Briefcase, Shield, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

export function AuthView() {
  const { login, signup, loading, error, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    email: '', name: '', password: '', role: 'STUDENT',
    rollNo: '', branch: 'CSE', cgpa: '7.0', backlogs: '0', semester: '6', phone: '',
    company: '', designation: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await login(loginForm.email, loginForm.password);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await signup({
      ...signupForm,
      cgpa: parseFloat(signupForm.cgpa),
      backlogs: parseInt(signupForm.backlogs),
      semester: parseInt(signupForm.semester),
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Placement Coordinator</h1>
          <p className="text-muted-foreground mt-2">Automated campus placement management system</p>
        </div>

        {/* Quick Demo Login */}
        <Card className="mb-4 border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Quick Demo Access</CardTitle>
            <CardDescription className="text-xs">Click to auto-login with pre-seeded accounts</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={async () => { clearError(); await login('tpo@college.edu', 'admin123'); }}>
              <Shield className="w-3.5 h-3.5 mr-1.5" /> TPO Admin
            </Button>
            <Button size="sm" variant="outline" onClick={async () => { clearError(); await login('hr@tcs.com', 'recruiter123'); }}>
              <Briefcase className="w-3.5 h-3.5 mr-1.5" /> Recruiter (TCS)
            </Button>
            <Button size="sm" variant="outline" onClick={async () => { clearError(); await login('cse2024001@college.edu', 'student123'); }}>
              <GraduationCap className="w-3.5 h-3.5 mr-1.5" /> Student
            </Button>
          </CardContent>
        </Card>

        {/* Auth Card */}
        <Card>
          <Tabs value={isLogin ? 'login' : 'signup'} onValueChange={(v) => { setIsLogin(v === 'login'); clearError(); }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login"><LogIn className="w-4 h-4 mr-2" />Sign In</TabsTrigger>
              <TabsTrigger value="signup"><UserPlus className="w-4 h-4 mr-2" />Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin}>
                <CardHeader>
                  <CardTitle>Welcome back</CardTitle>
                  <CardDescription>Sign in to your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {error && (
                    <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" placeholder="you@college.edu" value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" type="password" placeholder="Enter password" value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </CardContent>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup}>
                <CardHeader>
                  <CardTitle>Create account</CardTitle>
                  <CardDescription>Register as a Student, TPO, or Recruiter</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {error && (
                    <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={signupForm.role} onValueChange={(v) => setSignupForm({ ...signupForm, role: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="STUDENT">Student</SelectItem>
                        <SelectItem value="TPO">TPO (Admin)</SelectItem>
                        <SelectItem value="RECRUITER">Recruiter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input placeholder="John Doe" value={signupForm.name} onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input type="email" placeholder="you@college.edu" value={signupForm.email} onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input type="password" placeholder="Min 6 characters" value={signupForm.password} onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })} required />
                  </div>

                  {signupForm.role === 'STUDENT' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Roll Number</Label>
                          <Input placeholder="CSE2024001" value={signupForm.rollNo} onChange={(e) => setSignupForm({ ...signupForm, rollNo: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Branch</Label>
                          <Select value={signupForm.branch} onValueChange={(v) => setSignupForm({ ...signupForm, branch: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {['CSE', 'ECE', 'IT', 'ME', 'CE', 'EE'].map(b => (
                                <SelectItem key={b} value={b}>{b}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-2">
                          <Label>CGPA</Label>
                          <Input type="number" step="0.1" min="0" max="10" value={signupForm.cgpa} onChange={(e) => setSignupForm({ ...signupForm, cgpa: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Backlogs</Label>
                          <Input type="number" min="0" value={signupForm.backlogs} onChange={(e) => setSignupForm({ ...signupForm, backlogs: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Semester</Label>
                          <Input type="number" min="1" max="8" value={signupForm.semester} onChange={(e) => setSignupForm({ ...signupForm, semester: e.target.value })} required />
                        </div>
                      </div>
                    </>
                  )}

                  {signupForm.role === 'RECRUITER' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input placeholder="Acme Corp" value={signupForm.company} onChange={(e) => setSignupForm({ ...signupForm, company: e.target.value })} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Designation</Label>
                        <Input placeholder="HR Manager" value={signupForm.designation} onChange={(e) => setSignupForm({ ...signupForm, designation: e.target.value })} />
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </CardContent>
              </form>
            </TabsContent>
          </Tabs>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Placement Management System &mdash; Intelligent Campus Placement Platform
        </p>
      </div>
    </div>
  );
}