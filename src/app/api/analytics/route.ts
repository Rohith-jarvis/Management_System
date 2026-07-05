import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// GET /api/analytics — enhanced dashboard metrics (TPO only)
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
      assessments,
    ] = await Promise.all([
      db.studentProfile.count(),
      db.job.count(),
      db.application.count(),
      db.application.count({ where: { status: 'PLACED' } }),
      db.studentProfile.groupBy({
        by: ['branch'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      db.application.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      db.application.findMany({
        where: { status: 'PLACED' },
        take: 10,
        orderBy: { updatedAt: 'desc' },
        include: {
          student: { include: { user: { select: { name: true } } } },
          job: { select: { title: true, company: true, packageLPA: true } },
        },
      }),
      db.assessment.findMany({
        where: { completedAt: { not: null } },
        include: {
          student: {
            include: { user: { select: { name: true, email: true } } },
          },
          job: { select: { title: true, company: true } },
        },
      }),
    ]);

    const avgCgpa = await db.studentProfile.aggregate({ _avg: { cgpa: true } });
    const avgAssessmentScore = assessments.length > 0
      ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length)
      : 0;

    // ─── Placement Predictor: Eligible vs Ineligible Ratio ───
    // For each job, count how many students meet basic criteria vs don't
    const jobs = await db.job.findMany();
    let totalEligible = 0;
    let totalIneligible = 0;

    const allStudents = await db.studentProfile.findMany();

    for (const job of jobs) {
      const branches = job.eligibleBranches.split(',').map(b => b.trim().toUpperCase());
      for (const student of allStudents) {
        const isEligible =
          student.cgpa >= job.minCgpa &&
          student.backlogs <= job.maxBacklogs &&
          branches.includes(student.branch.toUpperCase());
        if (isEligible) {
          totalEligible++;
        } else {
          totalIneligible++;
        }
      }
    }

    // ─── At-Risk Students: High CGPA (>= 8.0) but Low Assessment Score (< 50%) ───
    const atRiskStudents = await db.studentProfile.findMany({
      where: {
        cgpa: { gte: 8.0 },
      },
      include: {
        user: { select: { name: true, email: true } },
        assessments: {
          where: { completedAt: { not: null } },
          select: { score: true, job: { select: { title: true, company: true } } },
        },
        _count: { select: { applications: true } },
      },
      orderBy: { cgpa: 'desc' },
    });

    // Filter: only those who have at least one assessment with score < 50%
    const actuallyAtRisk = atRiskStudents
      .filter(s => {
        if (s.assessments.length === 0) return false; // no data, not at-risk
        const avgScore = s.assessments.reduce((sum, a) => sum + a.score, 0) / s.assessments.length;
        return avgScore < 50;
      })
      .map(s => {
        const avgScore = Math.round(s.assessments.reduce((sum, a) => sum + a.score, 0) / s.assessments.length);
        return {
          id: s.id,
          name: s.user.name,
          email: s.user.email,
          rollNo: s.rollNo,
          branch: s.branch,
          cgpa: s.cgpa,
          avgAssessmentScore: avgScore,
          assessmentsTaken: s.assessments.length,
          applicationsCount: s._count.applications,
          riskLevel: avgScore < 20 ? 'CRITICAL' : avgScore < 35 ? 'HIGH' : 'MODERATE',
          assessmentDetails: s.assessments.map(a => ({
            job: a.job.title,
            company: a.job.company,
            score: a.score,
          })),
        };
      })
      .sort((a, b) => a.avgAssessmentScore - b.avgAssessmentScore); // worst first

    // ─── Assessment Analytics ───
    const assessmentStats = {
      totalTaken: assessments.length,
      averageScore: avgAssessmentScore,
      passRate: assessments.length > 0
        ? Math.round((assessments.filter(a => a.score >= 40).length / assessments.length) * 100)
        : 0,
      scoreDistribution: [
        { range: '0-20', count: assessments.filter(a => a.score <= 20).length },
        { range: '21-40', count: assessments.filter(a => a.score > 20 && a.score <= 40).length },
        { range: '41-60', count: assessments.filter(a => a.score > 40 && a.score <= 60).length },
        { range: '61-80', count: assessments.filter(a => a.score > 60 && a.score <= 80).length },
        { range: '81-100', count: assessments.filter(a => a.score > 80).length },
      ],
    };

    // ─── Skill Analytics (from extractedSkills) ───
    const allSkills = await db.studentProfile.findMany({
      where: { extractedSkills: { not: '' } },
      select: { extractedSkills: true },
    });

    const skillFrequency: Record<string, number> = {};
    for (const student of allSkills) {
      const skills = student.extractedSkills.split(',').map(s => s.trim()).filter(Boolean);
      for (const skill of skills) {
        skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
      }
    }

    const topSkills = Object.entries(skillFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([name, count]) => ({ skill: name, studentCount: count }));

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
      // New advanced analytics
      eligibilityRatio: {
        eligible: totalEligible,
        ineligible: totalIneligible,
        ratio: totalIneligible > 0
          ? (totalEligible / totalIneligible).toFixed(2)
          : 'N/A',
        eligiblePercent: totalEligible + totalIneligible > 0
          ? Math.round((totalEligible / (totalEligible + totalIneligible)) * 100)
          : 0,
      },
      atRiskStudents: actuallyAtRisk,
      assessmentStats,
      topSkills,
    });
  }, ['TPO']);
}