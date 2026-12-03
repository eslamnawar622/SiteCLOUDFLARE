export function adminSignInError(error: unknown): string {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  switch (code) {
    case 'auth/configuration-not-found':
      return 'خدمة تسجيل الدخول لهذا الموقع غير مهيأة بعد. يلزم إكمال إعدادها قبل دخول الإدارة.';
    case 'auth/unauthorized-domain':
      return 'عنوان المعاينة الحالي غير مصرح له بتسجيل الدخول. يلزم ضبط عنوان الموقع قبل المتابعة.';
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بحساب Google غير مفعّل لهذا الموقع بعد.';
    case 'auth/popup-blocked':
      return 'المتصفح منع نافذة تسجيل الدخول. افتح المعاينة في متصفح يسمح بالنوافذ المنبثقة وحاول مرة أخرى.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'لم يكتمل تسجيل الدخول. حاول مرة أخرى وأكمل نافذة Google.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بخدمة تسجيل الدخول. تحقق من الاتصال وحاول مرة أخرى.';
    default:
      return 'تعذر تسجيل الدخول. حاول مرة أخرى أو افتح المعاينة في متصفح آخر.';
  }
}
