import { requireAdmin } from '@/lib/admin-auth-server';
export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return Response.json({ error: 'حدّث الصفحة واستخدم رفع الملف التلقائي لتجهيز النسخ وحفظ الأصل بأمان.' },
    { status: 410, headers: { 'Cache-Control': 'private, no-store' } });
}
