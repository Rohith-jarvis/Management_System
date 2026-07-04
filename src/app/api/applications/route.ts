import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// GET /api/applications — list applications (STUDENT sees own, TPO sees all, RECRUITER sees own job apps)
export async function GET(request: NextRequest) {
  return withAuth(request, async (payload) => {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    let where: Record<string, unknown> = {};

    if (payload.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: payload.userId } });
      if (!profile) return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
      where.studentId = profile.id;
    } else if (payload.role === 'RECRUITER') {
      const recruiter = await db.recruiterProfile.findUnique({ where: { userId: payload.userId } });
      if (!recruiter) return NextResponse.json({ error: 'Recruiter profile not found' }, { status: 404 });
      where.job = { postedById: recruiter.id };
    }

    if (jobId) where.jobId = jobId;

    const applications = await db.application.findMany({
      where,
      include: {
        student: {
          include: { user: { select: { name: true, email: true } } },
        },
        job: {
          include: {
            postedBy: { select: { company: true } },
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });

    return NextResponse.json({ applications });
  });
}

// POST /api/applications — student applies to a job
export async function POST(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    if (payload.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Only students can apply' }, { status: 403 });
    }

    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    const profile = await db.studentProfile.findUnique({ where: { userId: payload.userId } });
    if (!profile) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }

    // Check eligibility
    const job = await db.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const eligibleBranches = job.eligibleBranches.split(',').map((b: string) => b.trim().toUpperCase());
    if (!eligibleBranches.includes(profile.branch.toUpperCase())) {
      return NextResponse.json({ error: 'Your branch is not eligible for this job' }, { status: 400 });
    }
    if (profile.cgpa < job.minCgpa) {
      return NextResponse.json({ error: `Minimum CGPA requirement is ${job.minCgpa}. Your CGPA is ${profile.cgpa}` }, { status: 400 });
    }
    if (profile.backlogs > job.maxBacklogs) {
      return NextResponse.json({ error: `Maximum allowed backlogs is ${job.maxBacklogs}. You have ${profile.backlogs}` }, { status: 400 });
    }

    const existing = await db.application.findUnique({
      where: { studentId_jobId: { studentId: profile.id, jobId } },
    });
    if (existing) {
      return NextResponse.json({ error: 'Already applied to this job' }, { status: 409 });
    }

    const application = await db.application.create({
      data: { studentId: profile.id, jobId },
      include: {
        student: { include: { user: { select: { name: true, email: true } } } },
        job: { select: { title: true, company: true } },
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  });
}

// PATCH /api/applications — update status (TPO or RECRUITER)
export async function PATCH(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Application ID and status are required' }, { status: 400 });
    }

    const validStatuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'PLACED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const application = await db.application.update({
      where: { id },
      data: { status },
      include: {
        student: { include: { user: { select: { name: true, email: true } } } },
        job: { select: { title: true, company: true } },
      },
    });

    return NextResponse.json({ application });
  }, ['TPO', 'RECRUITER']);
}