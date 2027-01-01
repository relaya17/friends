import type { SupportedLocaleCode } from "@friends/localization";

export interface AuthCopy {
  readonly brandName: string;
  readonly title: string;
  readonly subtitle: string;
  readonly login: string;
  readonly register: string;
  readonly reset: string;
  readonly email: string;
  readonly password: string;
  readonly google: string;
  readonly forgot: string;
  readonly switchLogin: string;
  readonly switchRegister: string;
  readonly submitLogin: string;
  readonly submitRegister: string;
  readonly submitReset: string;
  readonly back: string;
  readonly working: string;
  readonly resetSent: string;
  readonly registered: string;
  readonly loginSuccess: string;
  readonly genericError: string;
  readonly accountInactive: string;
  readonly emailInUse: string;
  readonly invalidCredentials: string;
  readonly weakPassword: string;
  readonly popupClosed: string;
  readonly emailAlreadyUsed: string;
  readonly close: string;
}

export const authTranslations: Readonly<Record<SupportedLocaleCode, AuthCopy>> = {
  en: {
    brandName: "Shosha",
    title: "Welcome to Shosha",
    subtitle: "Your parents' personal area",
    login: "Sign in",
    register: "Create parent account",
    reset: "Reset password",
    email: "Email address",
    password: "Password",
    google: "Continue with Google",
    forgot: "Forgot password?",
    switchLogin: "Already have an account? Sign in",
    switchRegister: "No account? Create one",
    submitLogin: "Sign in",
    submitRegister: "Create account",
    submitReset: "Send reset link",
    back: "Back to sign in",
    working: "Please wait...",
    resetSent: "If the address is registered, a password reset link has been sent.",
    registered: "The account was created successfully.",
    loginSuccess: "You are signed in!",
    genericError: "Unable to complete the request. Check the details and try again.",
    accountInactive: "This account is not active. Please contact support.",
    emailInUse: "This email is linked to another account.",
    invalidCredentials: "The email or password is incorrect.",
    weakPassword: "Password must contain at least 6 characters.",
    popupClosed: "The Google sign-in window was closed.",
    emailAlreadyUsed: "This email is already registered. Try signing in.",
    close: "Close"
  },
  he: {
    brandName: "שושה",
    title: "ברוכים הבאים לשושה",
    subtitle: "האזור האישי של ההורים",
    login: "התחברות",
    register: "יצירת חשבון הורים",
    reset: "איפוס סיסמה",
    email: "כתובת אימייל",
    password: "סיסמה",
    google: "המשך באמצעות Google",
    forgot: "שכחתי סיסמה",
    switchLogin: "כבר יש לך חשבון? התחברות",
    switchRegister: "אין לך חשבון? הרשמה",
    submitLogin: "כניסה לחשבון",
    submitRegister: "יצירת חשבון",
    submitReset: "שליחת קישור לאיפוס",
    back: "חזרה להתחברות",
    working: "נא להמתין...",
    resetSent: "אם הכתובת רשומה, נשלח אליה קישור לאיפוס סיסמה.",
    registered: "החשבון נוצר בהצלחה.",
    loginSuccess: "התחברת בהצלחה!",
    genericError: "לא ניתן להשלים את הפעולה. בדקו את הפרטים ונסו שוב.",
    accountInactive: "החשבון אינו פעיל. יש לפנות לתמיכה.",
    emailInUse: "כתובת האימייל משויכת לחשבון אחר.",
    invalidCredentials: "האימייל או הסיסמה אינם נכונים.",
    weakPassword: "הסיסמה חייבת להכיל לפחות 6 תווים.",
    popupClosed: "חלון Google נסגר לפני השלמת ההתחברות.",
    emailAlreadyUsed: "כתובת האימייל כבר רשומה. נסו להתחבר.",
    close: "סגירה"
  },
  ar: {
    brandName: "شوشا",
    title: "مرحبًا بكم في شوشا",
    subtitle: "المنطقة الشخصية للأهل",
    login: "تسجيل الدخول",
    register: "إنشاء حساب للأهل",
    reset: "إعادة تعيين كلمة المرور",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    google: "المتابعة باستخدام Google",
    forgot: "هل نسيت كلمة المرور؟",
    switchLogin: "لديك حساب؟ سجّل الدخول",
    switchRegister: "ليس لديك حساب؟ أنشئ حسابًا",
    submitLogin: "تسجيل الدخول",
    submitRegister: "إنشاء حساب",
    submitReset: "إرسال رابط إعادة التعيين",
    back: "العودة إلى تسجيل الدخول",
    working: "يرجى الانتظار...",
    resetSent: "إذا كان البريد مسجلًا، فسيصلك رابط لإعادة تعيين كلمة المرور.",
    registered: "تم إنشاء الحساب بنجاح.",
    loginSuccess: "تم تسجيل الدخول بنجاح!",
    genericError: "تعذّر إكمال الطلب. تحقّق من البيانات وحاول مرة أخرى.",
    accountInactive: "هذا الحساب غير نشط. يرجى التواصل مع الدعم.",
    emailInUse: "هذا البريد الإلكتروني مرتبط بحساب آخر.",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    weakPassword: "يجب ألا تقل كلمة المرور عن 6 أحرف.",
    popupClosed: "أُغلقت نافذة تسجيل الدخول باستخدام Google.",
    emailAlreadyUsed: "هذا البريد مسجل بالفعل. حاول تسجيل الدخول.",
    close: "إغلاق"
  }
};
