import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken, createSessionToken, SessionPayload } from './auth';
import { User } from '@/models/User';
import { connectToDatabase } from '@/lib/db/mongoose';

export async function getSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get('session')?.value;
  
  if (!token) {
    return null;
  }
  
  return verifySessionToken(token);
}

export async function requireSession(request: NextRequest): Promise<SessionPayload> {
  const session = await getSession(request);
  
  if (!session) {
    throw new Error('UNAUTHORIZED');
  }
  
  return session;
}

export async function refreshSession(request: NextRequest): Promise<SessionPayload | null> {
  const session = await getSession(request);
  
  if (!session) {
    return null;
  }
  
  await connectToDatabase();
  const user = await User.findById(session.userId);
  
  if (!user || !user.isActive) {
    return null;
  }
  
  return session;
}

export async function createSession(user: any): Promise<string> {
  return createSessionToken(user);
}

export async function destroySession(response: NextResponse): Promise<void> {
  response.cookies.delete('session');
}