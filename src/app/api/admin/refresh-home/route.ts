import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth-server";

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  // Fixed target only. Never accept a path or content from the caller.
  revalidatePath("/");
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
