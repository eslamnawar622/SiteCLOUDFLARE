'use client';
import { getAuth } from 'firebase/auth';
import { app } from './firebase';

export async function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const user = getAuth(app).currentUser;
  if (!user) throw new Error('تسجيل الدخول مطلوب');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${await user.getIdToken()}`);
  return fetch(input, {...init, headers});
}
