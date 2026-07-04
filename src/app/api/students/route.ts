import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// GET /api/students — list all students (TPO only, with filtering)
export async function GET(request: NextRequest) {
  return withAuth(request, async () => {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get('branch');
    const minCgpa = searchParams.get('minCgpa');
    const maxBacklogs = searchParams.get('maxBacklogs');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};

    if (branch && branch !== 'ALL') {
      where.branch = branch;
    }
    if (minCgpa) {
      where.cgpa = { gte: parseFloat(minCgpa) };
    }
    if (maxBacklogs) {
      where.backlogs = { lte: parseInt(maxBacklogs) };
    }
    if (search) {
      where.user = {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ],
      };
    }

    const students = await db.studentProfile.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { cgpa: 'desc' },
    });

    return NextResponse.json({ students });
  }, ['TPO']);
}