import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// POST /api/agent/match — The Agentic Matchmaker
// Runs eligibility matching for a given job and returns detailed results
export async function POST(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    const job = await db.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const branches = job.eligibleBranches.split(',').map((b: string) => b.trim().toUpperCase());

    // Fetch ALL students
    const allStudents = await db.studentProfile.findMany({
      include: { user: { select: { name: true, email: true } } },
    });

    // Run the matching algorithm
    const eligible: typeof allStudents = [];
    const ineligible: Array<{
      student: typeof allStudents[0];
      reason: string;
    }> = [];

    for (const student of allStudents) {
      const reasons: string[] = [];

      if (student.cgpa < job.minCgpa) {
        reasons.push(`CGPA ${student.cgpa} < ${job.minCgpa}`);
      }
      if (student.backlogs > job.maxBacklogs) {
        reasons.push(`Backlogs ${student.backlogs} > ${job.maxBacklogs}`);
      }
      if (!branches.includes(student.branch.toUpperCase())) {
        reasons.push(`Branch ${student.branch} not in [${job.eligibleBranches}]`);
      }

      if (reasons.length === 0) {
        eligible.push(student);
      } else {
        ineligible.push({ student, reason: reasons.join(', ') });
      }
    }

    // Auto-create applications for eligible students who haven't applied yet
    let applicationsCreated = 0;
    for (const student of eligible) {
      const exists = await db.application.findUnique({
        where: { studentId_jobId: { studentId: student.id, jobId } },
      });
      if (!exists) {
        await db.application.create({
          data: { studentId: student.id, jobId },
        });
        applicationsCreated++;
      }
    }

    // Generate CSV-style data for recruiter download
    const spreadsheetData = eligible.map((s) => ({
      name: s.user.name,
      email: s.user.email,
      rollNo: s.rollNo,
      branch: s.branch,
      cgpa: s.cgpa,
      backlogs: s.backlogs,
      semester: s.semester,
      phone: s.phone || 'N/A',
    }));

    return NextResponse.json({
      job: { id: job.id, title: job.title, company: job.company },
      agentReport: {
        totalStudents: allStudents.length,
        eligibleCount: eligible.length,
        ineligibleCount: ineligible.length,
        eligibilityRate: allStudents.length > 0
          ? Math.round((eligible.length / allStudents.length) * 100)
          : 0,
        applicationsCreated,
        criteria: {
          minCgpa: job.minCgpa,
          maxBacklogs: job.maxBacklogs,
          eligibleBranches: branches,
        },
      },
      eligibleStudents: eligible.map((s) => ({
        id: s.id,
        name: s.user.name,
        email: s.user.email,
        rollNo: s.rollNo,
        branch: s.branch,
        cgpa: s.cgpa,
        backlogs: s.backlogs,
      })),
      ineligibleStudents: ineligible.map((i) => ({
        id: i.student.id,
        name: i.student.user.name,
        rollNo: i.student.rollNo,
        reason: i.reason,
      })),
      spreadsheetData,
      // Simulated email notification log
      notifications: eligible.map((s) => ({
        to: s.user.email,
        subject: `New Opportunity: ${job.title} at ${job.company}`,
        status: 'sent',
        timestamp: new Date().toISOString(),
      })),
    });
  }, ['TPO', 'RECRUITER']);
}