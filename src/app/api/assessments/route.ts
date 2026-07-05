import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';
import { generateAssessment } from '@/lib/question-bank';

// GET /api/assessments?jobId=xxx — Generate assessment questions for a job
// Returns the questions and checks if already completed
export async function GET(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    // Fetch the job
    const job = await db.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Check if student already completed this assessment
    if (payload.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: payload.userId } });
      if (!profile) {
        return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
      }

      const existing = await db.assessment.findUnique({
        where: { jobId_studentId: { jobId, studentId: profile.id } },
      });

      if (existing && existing.completedAt && existing.score >= 40) {
        return NextResponse.json({
          alreadyCompleted: true,
          assessment: {
            score: existing.score,
            totalQuestions: existing.totalQuestions,
            correctAnswers: existing.correctAnswers,
            completedAt: existing.completedAt,
          },
        });
      }
    }

    // Generate a fresh set of questions
    const assessment = generateAssessment(job.id, job.title, job.description);

    return NextResponse.json({
      alreadyCompleted: false,
      assessment,
    });
  });
}

// POST /api/assessments — Submit assessment answers and get scored
export async function POST(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    if (payload.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Only students can submit assessments' }, { status: 403 });
    }

    const body = await req.json();
    const { jobId, answers, timeTakenSeconds } = body;

    if (!jobId || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'jobId and answers array are required' }, { status: 400 });
    }

    const profile = await db.studentProfile.findUnique({ where: { userId: payload.userId } });
    if (!profile) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }

    // Check if already completed and passed
    const existing = await db.assessment.findUnique({
      where: { jobId_studentId: { jobId, studentId: profile.id } },
    });
    if (existing?.completedAt && existing.score >= 40) {
      return NextResponse.json({ error: 'Assessment already completed and passed for this job' }, { status: 409 });
    }

    // Generate the correct assessment to verify answers
    const job = await db.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const correctAssessment = generateAssessment(job.id, job.title, job.description);

    // Score the answers
    let correctCount = 0;
    const results = answers.map((selectedIdx: number, qIdx: number) => {
      const isCorrect = selectedIdx === correctAssessment.questions[qIdx]?.correctIndex;
      if (isCorrect) correctCount++;
      return {
        questionIndex: qIdx,
        selectedOption: selectedIdx,
        correctOption: correctAssessment.questions[qIdx]?.correctIndex,
        isCorrect,
        question: correctAssessment.questions[qIdx]?.question,
      };
    });

    const totalQuestions = correctAssessment.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const passed = score >= 40; // 40% passing threshold

    // Save assessment to database
    const assessment = await db.assessment.upsert({
      where: { jobId_studentId: { jobId, studentId: profile.id } },
      create: {
        jobId,
        studentId: profile.id,
        score,
        totalQuestions,
        correctAnswers: correctCount,
        answers: JSON.stringify(results),
        completedAt: new Date(),
      },
      update: {
        score,
        totalQuestions,
        correctAnswers: correctCount,
        answers: JSON.stringify(results),
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      passed,
      score,
      correctCount,
      totalQuestions,
      percentage: score,
      results,
      timeTakenSeconds: timeTakenSeconds || null,
      assessmentId: assessment.id,
      message: passed
        ? `Assessment passed! You scored ${score}%. You may now apply to this job.`
        : `Assessment score: ${score}%. You need at least 40% to apply. You can retry.`,
    });
  });
}