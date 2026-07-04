import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';

export async function withAuth(
  request: Request,
  handler: (payload: { userId: string; email: string; role: string }, request: Request) => Promise<NextResponse>,
  allowedRoles?: string[]
): Promise<NextResponse> {
  const token = extractToken(request);
  if (!token) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  if (allowedRoles && !allowedRoles.includes(payload.role)) {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  return handler(payload, request);
}