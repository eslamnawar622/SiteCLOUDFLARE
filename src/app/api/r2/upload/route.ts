import { requireAdmin } from "@/lib/admin-auth-server";
import { NextRequest, NextResponse } from "next/server";


export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ error: "حدّث الصفحة لاستخدام رفع الصور المحسّنة" }, { status: 410 });
}
