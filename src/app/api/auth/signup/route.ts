import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, password, role, ...profileData } = body;

    if (!email || !name || !password || !role) {
      return NextResponse.json({ error: 'Email, name, password, and role are required' }, { status: 400 });
    }

    const validRoles = ['STUDENT', 'TPO', 'RECRUITER'];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: 'Invalid role. Must be STUDENT, TPO, or RECRUITER' }, { status: 400 });
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: { email, name, password: hashedPassword, role },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    // Create role-specific profile
    let studentProfile = null;
    let recruiterProfile = null;

    if (role === 'STUDENT') {
      studentProfile = await db.studentProfile.create({
        data: {
          userId: user.id,
          rollNo: profileData.rollNo || 'NA',
          branch: profileData.branch || 'CSE',
          cgpa: profileData.cgpa || 0,
          backlogs: profileData.backlogs || 0,
          semester: profileData.semester || 1,
          phone: profileData.phone || null,
        },
      });
    } else if (role === 'RECRUITER') {
      recruiterProfile = await db.recruiterProfile.create({
        data: {
          userId: user.id,
          company: profileData.company || 'Unknown',
          designation: profileData.designation || null,
          phone: profileData.phone || null,
        },
      });
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });

    return NextResponse.json({
      user: {
        ...user,
        studentProfile,
        recruiterProfile,
      },
      token,
    }, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}