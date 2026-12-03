'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { getAuth, GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { isAdminIdentity } from '@/lib/admin-policy';
import { adminSignInError } from '@/lib/admin-sign-in-error';

export default function AdminGate({children}: {children: ReactNode}) {
  const [state, setState] = useState<'loading' | 'signed-out' | 'allowed' | 'denied'>('loading');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => onIdTokenChanged(getAuth(app), async user => {
    if (!user) { setState('signed-out'); return; }
    try {
      const {claims} = await user.getIdTokenResult();
      const firebase = claims.firebase as {sign_in_provider?: string} | undefined;
      setEmail(user.email || '');
      setState(isAdminIdentity(user.email, user.emailVerified, firebase?.sign_in_provider) ? 'allowed' : 'denied');
    } catch { setState('signed-out'); setError('تعذر التحقق من الجلسة. حاول تسجيل الدخول مرة أخرى.'); }
  }), []);
  async function login() {
    setError(''); setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({prompt: 'select_account'});
      await signInWithPopup(getAuth(app), provider);
    } catch (error) { setError(adminSignInError(error)); }
    finally {setBusy(false);}
  }
  if (state === 'allowed') return <><div className="fixed bottom-4 left-4 z-[10000] rounded-xl bg-white p-3 shadow-lg text-slate-900 text-sm"><span>{email}</span><button className="mr-3 underline" onClick={() => signOut(getAuth(app))}>تسجيل الخروج</button></div>{children}</>;
  return <main className="min-h-[70vh] flex items-center justify-center p-6"><section className="w-full max-w-md rounded-2xl border border-slate-300 bg-white text-slate-900 p-8 text-center shadow-sm"><h1 className="text-2xl font-bold mb-4">إدارة موقع أكسيس</h1>{state === 'loading' ? <p role="status">جاري التحقق من تسجيل الدخول…</p> : <><p className="mb-6">{state === 'denied' ? 'الحساب الحالي ليس لديه صلاحية إدارة الموقع.' : 'سجّل الدخول بحساب Google المصرح له بإدارة الموقع.'}</p>{error && <p role="alert" className="text-red-700 mb-4">{error}</p>}{state === 'denied' && <button className="block mx-auto mb-4 underline" onClick={() => signOut(getAuth(app))}>الخروج وتغيير الحساب</button>}<button disabled={busy} onClick={login} className="rounded-xl bg-blue-700 px-6 py-3 text-white disabled:opacity-50">{busy ? 'جاري الدخول…' : 'الدخول باستخدام Google'}</button></>}</section></main>;
}
