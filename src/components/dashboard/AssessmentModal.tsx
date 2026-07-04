'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { AssessmentPayload } from '@/lib/types';
import { api } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import {
  CheckCircle2, XCircle, ArrowRight, AlertTriangle, Brain, Timer, RotateCcw,
} from 'lucide-react';

interface AssessmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: string;
  jobTitle: string;
  token: string;
  onAssessmentComplete: () => void;
}

export function AssessmentModal({
  open, onOpenChange, jobId, jobTitle, token, onAssessmentComplete,
}: AssessmentModalProps) {
  const [phase, setPhase] = useState<'loading' | 'quiz' | 'result'>('loading');
  const [assessment, setAssessment] = useState<AssessmentPayload | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<{
    passed: boolean; score: number; correctCount: number;
    totalQuestions: number; results: Array<{
      questionIndex: number; selectedOption: number; correctOption: number;
      isCorrect: boolean; question: string;
    }>; message: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Load assessment questions
  const loadAssessment = useCallback(async () => {
    setPhase('loading');
    try {
      const res = await api.getAssessment(token, jobId);
      if (res.alreadyCompleted && res.assessment) {
        setResult({
          passed: res.assessment.score >= 40,
          score: res.assessment.score,
          correctCount: res.assessment.correctAnswers,
          totalQuestions: res.assessment.totalQuestions,
          results: [],
          message: `You previously scored ${res.assessment.score}% on this assessment.`,
        });
        setPhase('result');
        return;
      }
      if (res.assessment && 'questions' in res.assessment) {
        setAssessment(res.assessment as AssessmentPayload);
        setAnswers(new Array(res.assessment.questions.length).fill(-1));
        setTimeLeft(res.assessment.timeLimitSeconds);
        setPhase('quiz');
        startTimeRef.current = Date.now();
      }
    } catch (err) {
      toast.error((err as Error).message);
      onOpenChange(false);
    }
  }, [token, jobId, onOpenChange]);

  useEffect(() => {
    if (open) loadAssessment();
  }, [open, loadAssessment]);

  const handleSubmit = useCallback(async (auto = false) => {
    if (submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);

    const unanswered = answers.filter(a => a === -1).length;
    if (unanswered > 0 && !auto) {
      toast.warning(`${unanswered} question(s) unanswered. Submitting anyway.`);
    }

    try {
      const res = await api.submitAssessment(token, jobId, answers, timeTaken);
      setResult({
        passed: res.passed,
        score: res.score,
        correctCount: res.correctCount,
        totalQuestions: res.totalQuestions,
        results: res.results,
        message: res.message,
      });
      setPhase('result');
      if (res.passed) {
        toast.success(res.message);
        onAssessmentComplete();
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }, [submitting, answers, jobId, token, onAssessmentComplete]);

  // Timer
  useEffect(() => {
    if (phase !== 'quiz' || timeLeft <= 0) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, handleSubmit]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = assessment ? Math.round(((currentQ + 1) / assessment.questions.length) * 100) : 0;
  const timePercent = assessment ? Math.round((timeLeft / assessment.timeLimitSeconds) * 100) : 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        {/* Loading Phase */}
        {phase === 'loading' && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
            <p className="text-sm text-muted-foreground">Generating assessment questions...</p>
          </div>
        )}

        {/* Quiz Phase */}
        {phase === 'quiz' && assessment && (
          <>
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    Eligibility Assessment
                  </DialogTitle>
                  <DialogDescription className="mt-1">
                    {jobTitle} &middot; {assessment.domain.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </DialogDescription>
                </div>
                <div className={`flex items-center gap-1.5 text-sm font-mono px-3 py-1.5 rounded-lg ${
                  timeLeft <= 30 ? 'bg-red-50 text-red-600 animate-pulse' : timeLeft <= 60 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
                }`}>
                  <Timer className="w-4 h-4" />
                  {formatTime(timeLeft)}
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 flex-1 overflow-hidden">
              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Question {currentQ + 1} of {assessment.questions.length}</span>
                  <span>{progressPercent}% complete</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
                <Progress value={timePercent} className={`h-1 ${timeLeft <= 30 ? '[&>div]:bg-red-500' : timeLeft <= 60 ? '[&>div]:bg-amber-500' : ''}`} />
              </div>

              {/* Question */}
              <div className="bg-slate-50 rounded-lg p-5 border">
                <p className="font-medium text-sm leading-relaxed">
                  {assessment.questions[currentQ].question}
                </p>
              </div>

              {/* Options */}
              <div className="grid gap-2">
                {assessment.questions[currentQ].options.map((option, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const next = [...answers];
                      next[currentQ] = idx;
                      setAnswers(next);
                    }}
                    className={`flex items-center gap-3 p-3.5 rounded-lg border-2 text-left text-sm transition-all ${
                      answers[currentQ] === idx
                        ? 'border-primary bg-primary/5 font-medium'
                        : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                      answers[currentQ] === idx
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-slate-300 text-slate-400'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                ))}
              </div>

              {/* Navigation dots */}
              <div className="flex items-center justify-center gap-1.5">
                {assessment.questions.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentQ(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      idx === currentQ
                        ? 'bg-primary scale-125'
                        : answers[idx] >= 0
                          ? 'bg-primary/40'
                          : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between pt-3 border-t mt-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                disabled={currentQ === 0}
              >
                Previous
              </Button>
              <div className="flex gap-2">
                {currentQ < assessment.questions.length - 1 ? (
                  <Button size="sm" onClick={() => setCurrentQ(currentQ + 1)}>
                    Next <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => handleSubmit(false)} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Assessment'}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}

        {/* Result Phase */}
        {phase === 'result' && result && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {result.passed ? (
                  <><CheckCircle2 className="w-5 h-5 text-emerald-600" /> Assessment Passed</>
                ) : (
                  <><XCircle className="w-5 h-5 text-red-600" /> Assessment Not Cleared</>
                )}
              </DialogTitle>
              <DialogDescription>{result.message}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Score card */}
              <div className={`rounded-lg p-6 text-center ${
                result.passed ? 'bg-emerald-50' : 'bg-red-50'
              }`}>
                <p className="text-5xl font-bold mb-1">{result.score}%</p>
                <p className="text-sm text-muted-foreground">
                  {result.correctCount} out of {result.totalQuestions} correct
                </p>
                <div className="mt-3 flex justify-center gap-2">
                  <Badge className={result.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}>
                    {result.passed ? 'PASSED' : 'NOT PASSED'}
                  </Badge>
                  <Badge variant="outline">
                    Passing: 40%
                  </Badge>
                </div>
              </div>

              {/* Review answers if available */}
              {result.results.length > 0 && (
                <ScrollArea className="max-h-48">
                  <div className="space-y-2">
                    {result.results.map((r, i) => (
                      <div key={i} className={`flex items-start gap-2 p-2.5 rounded-lg text-xs ${
                        r.isCorrect ? 'bg-emerald-50/50' : 'bg-red-50/50'
                      }`}>
                        {r.isCorrect
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        }
                        <div>
                          <p className="font-medium">{r.question}</p>
                          {!r.isCorrect && (
                            <p className="text-muted-foreground mt-0.5">
                              Your answer: {r.selectedOption >= 0 ? String.fromCharCode(65 + r.selectedOption) : 'Unanswered'}
                              {' '}&middot; Correct: {String.fromCharCode(65 + r.correctOption)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              {/* Retry option for failed */}
              {!result.passed && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 text-sm text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="flex-1">You can retry the assessment. Questions will be randomized.</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t">
              {!result.passed && (
                <Button variant="outline" className="flex-1" onClick={loadAssessment}>
                  <RotateCcw className="w-4 h-4 mr-1.5" /> Retry Assessment
                </Button>
              )}
              <Button className="flex-1" onClick={() => onOpenChange(false)}>
                {result.passed ? 'Continue' : 'Close'}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}