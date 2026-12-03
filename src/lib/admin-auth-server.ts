import { createRemoteJWKSet, jwtVerify } from 'jose';
import { NextResponse } from 'next/server';
import { FIREBASE_PROJECT_ID, isAdminIdentity } from './admin-policy';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

export async function requireAdmin(request: Request): Promise<NextResponse | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/)?.[1];
  if (!token) return NextResponse.json({error: 'تسجيل الدخول مطلوب'}, {status: 401});
  try {
    const {payload} = await jwtVerify(token, keys, {
      algorithms: ['RS256'], audience: FIREBASE_PROJECT_ID,
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      requiredClaims: ['exp', 'iat', 'sub', 'auth_time'],
    });
    const firebase = payload.firebase as {sign_in_provider?: string} | undefined;
    if (!payload.sub || payload.sub.length > 128 || !isAdminIdentity(payload.email, payload.email_verified, firebase?.sign_in_provider)) {
      return NextResponse.json({error: 'الحساب غير مصرح له بالإدارة'}, {status: 403});
    }
    return null;
  } catch {
    return NextResponse.json({error: 'الجلسة غير صالحة، سجّل الدخول مرة أخرى'}, {status: 401});
  }
}
