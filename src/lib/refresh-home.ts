export async function refreshHomeAfterSave(): Promise<void> {
  if (typeof window === "undefined") return;
  // Only notify after Firestore commits, never on transaction retries.
  // A failure here must not make the editor retry an already committed write.
  try {
    const { adminFetch } = await import("@/lib/admin-auth-client");
    const response = await adminFetch("/api/admin/refresh-home", {
      method: "POST", keepalive: true, signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Homepage refresh failed: " + response.status);
  } catch (error) {
    console.error(error);
    window.alert("تم حفظ التعديل، لكن تعذّر تحديث نسخة الصفحة الرئيسية فورًا. لا تحتاج لإعادة الحفظ.");
  }
}
