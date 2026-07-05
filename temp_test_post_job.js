(async () => {
  try {
    const seed = await fetch('http://localhost:3000/api/seed', { method: 'POST' });
    console.log('SEED STATUS', seed.status);

    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hr@tcs.com', password: 'recruiter123' })
    });
    const login = await loginRes.json();
    console.log('LOGIN STATUS', loginRes.status, login.user?.email || login.error);
    const token = login.token;
    if (!token) return console.error('No token from login');

    const jobPayload = {
      title: 'Scripted Job - Automation Test',
      description: 'Auto-created job for testing agent',
      company: 'ScriptCo',
      minCgpa: 7.0,
      maxBacklogs: 0,
      eligibleBranches: 'CSE,IT',
      packageLPA: 5.0,
      location: 'Remote'
    };

    const createRes = await fetch('http://localhost:3000/api/jobs', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(jobPayload)
    });
    const create = await createRes.json();
    console.log('CREATE JOB STATUS', createRes.status);
    console.log('CREATE RESPONSE', create);
  } catch (e) {
    console.error('SCRIPT ERROR', e);
  }
})();
