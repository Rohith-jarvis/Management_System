import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// GET /api/analytics — dashboard metrics (TPO only)
export async function GET(request: NextRequest) {
  return withAuth(request, async () => {
    const [
      totalStudents,
      totalJobs,
      totalApplications,
      placedCount,
      branchStats,
      statusBreakdown,
      recentPlacements,
    ] = await Promise.all([
      db.studentProfile.count(),
      db.job.count(),
      db.application.count(),
      db.application.count({ where: { status: 'PLACED' } }),
      // Branch distribution
      db.studentProfile.groupBy({
        by: ['branch'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      // Application status breakdown
      db.application.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      // Recent placements
      db.application.findMany({
        where: { status: 'PLACED' },
        take: 10,
        orderBy: { updatedAt: 'desc' },
        include: {
          student: { include: { user: { select: { name: true } } } },
          job: { select: { title: true, company: true, packageLPA: true } },
        },
      }),
    ]);

    const avgCgpa = await db.studentProfile.aggregate({ _avg: { cgpa: true } });

    return NextResponse.json({
      metrics: {
        totalStudents,
        totalJobs,
        totalApplications,
        placedCount,
        avgCgpa: Math.round((avgCgpa._avg.cgpa || 0) * 100) / 100,
        placementRate: totalStudents > 0 ? Math.round((placedCount / totalStudents) * 100) : 0,
      },
      branchStats,
      statusBreakdown,
      recentPlacements,
    });
  }, ['TPO']);
}