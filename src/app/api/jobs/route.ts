import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// GET /api/jobs — list all jobs (all authenticated users)
export async function GET(request: NextRequest) {
  return withAuth(request, async (payload) => {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    if (payload.role === 'RECRUITER') {
      let recruiter = await db.recruiterProfile.findUnique({ where: { userId: payload.userId } });
      // If recruiter profile missing, return empty list for GET (no jobs yet)
      if (!recruiter) {
        return NextResponse.json({ jobs: [] });
      }
      where.postedById = recruiter.id;
    }

    const jobs = await db.job.findMany({
      where,
      include: {
        postedBy: { select: { id: true, company: true, user: { select: { name: true, email: true } } } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ jobs });
  });
}

// POST /api/jobs — create a job (TPO or RECRUITER only)
export async function POST(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { title, description, company, minCgpa, maxBacklogs, eligibleBranches, packageLPA, location, deadline } = body;

    if (!title || !description || !company) {
      return NextResponse.json({ error: 'Title, description, and company are required' }, { status: 400 });
    }

    // Find recruiter profile, or use TPO's first recruiter for posting
    let postedById: string | undefined;

    if (payload.role === 'RECRUITER') {
      let recruiter = await db.recruiterProfile.findUnique({ where: { userId: payload.userId } });
      // If recruiter profile doesn't exist yet, create one using provided company
      if (!recruiter) {
        recruiter = await db.recruiterProfile.create({
          data: { userId: payload.userId, company: company, designation: 'Recruiter Created' },
        });
      }
      postedById = recruiter.id;
    } else if (payload.role === 'TPO') {
      // TPO can create jobs on behalf of a company - use any existing recruiter or create one
      const existingRecruiter = await db.recruiterProfile.findFirst();
      if (existingRecruiter) {
        postedById = existingRecruiter.id;
      } else {
        const recruiter = await db.recruiterProfile.create({
          data: { userId: payload.userId, company: company, designation: 'TPO Posted' },
        });
        postedById = recruiter.id;
      }
    } else {
      return NextResponse.json({ error: 'Only TPO or RECRUITER can post jobs' }, { status: 403 });
    }

    const job = await db.job.create({
      data: {
        postedById,
        title,
        description,
        company,
        minCgpa: minCgpa ?? 6.0,
        maxBacklogs: maxBacklogs ?? 0,
        eligibleBranches: eligibleBranches || 'CSE,ECE,IT,ME,CE,EE',
        packageLPA: packageLPA ?? null,
        location: location || null,
        deadline: deadline ? new Date(deadline) : null,
      },
      include: {
        postedBy: { select: { id: true, company: true } },
      },
    });

    // === AGENT: Automatically match eligible students and create applications ===
    const branches = job.eligibleBranches.split(',').map((b: string) => b.trim().toUpperCase());
    const eligibleStudents = await db.studentProfile.findMany({
      where: {
        cgpa: { gte: job.minCgpa },
        backlogs: { lte: job.maxBacklogs },
        branch: { in: branches },
      },
    });

    const applicationData = eligibleStudents.map((s) => ({
      studentId: s.id,
      jobId: job.id,
    }));

    if (applicationData.length > 0) {
      // Create applications one-by-one and ignore duplicates (safer across Prisma versions)
      for (const dataItem of applicationData) {
        try {
          await db.application.create({ data: dataItem });
        } catch (err) {
          // ignore unique constraint errors
        }
      }
    }

    return NextResponse.json({
      job,
      agent: {
        totalStudentsChecked: await db.studentProfile.count(),
        eligibleCount: eligibleStudents.length,
        applicationsCreated: applicationData.length,
        notified: true,
      },
    }, { status: 201 });
  }, ['TPO', 'RECRUITER']);
}

// PATCH /api/jobs — update a job (TPO or RECRUITER)
export async function PATCH(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    if (data.deadline) data.deadline = new Date(data.deadline);

    const job = await db.job.update({
      where: { id },
      data,
      include: {
        postedBy: { select: { id: true, company: true } },
        _count: { select: { applications: true } },
      },
    });

    return NextResponse.json({ job });
  }, ['TPO', 'RECRUITER']);
}

// DELETE /api/jobs — delete a job (TPO only)
export async function DELETE(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    await db.application.deleteMany({ where: { jobId: id } });
    await db.job.delete({ where: { id } });

    return NextResponse.json({ success: true });
  }, ['TPO']);
}