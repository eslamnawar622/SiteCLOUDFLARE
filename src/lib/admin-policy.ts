// Only the existing project owner is authorized. Client accounts must be added
// deliberately here AND in firestore.rules after the owner approves them.
export const ADMIN_EMAILS: readonly string[] = ['nawareslam330@gmail.com'];
export const FIREBASE_PROJECT_ID = 'axis-design-studio';

export function isAdminIdentity(email: unknown, verified: unknown, provider: unknown) {
  return typeof email === 'string' && verified === true && provider === 'google.com'
    && ADMIN_EMAILS.includes(email.toLowerCase());
}
