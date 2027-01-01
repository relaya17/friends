import type { SupportedLocaleCode } from "@friends/localization";

export interface GameExperienceCopy {
  readonly title: string;
  readonly description: string;
  readonly parentNotice: string;
  readonly signIn: string;
  readonly signInPrompt: string;
  readonly loading: string;
  readonly loadError: string;
  readonly childLabel: string;
  readonly selectedChild: string;
  readonly childPlaceholder: string;
  readonly noChildren: string;
  readonly chooseChild: string;
  readonly inactiveChild: string;
  readonly ageUnavailable: string;
  readonly settingsUnavailable: string;
  readonly contentBlocked: string;
  readonly approvalRequired: string;
  readonly gameNotAllowed: string;
  readonly dailyUsageUnavailable: string;
  readonly ageMismatch: string;
  readonly genericBlocked: string;
  readonly startGame: string;
  readonly gameTitle: string;
  readonly gameIntro: string;
  readonly tapPrompt: string;
  readonly progress: (found: number, total: number) => string;
  readonly itemLabels: readonly string[];
  readonly itemAriaLabel: (label: string) => string;
  readonly completed: string;
  readonly pause: string;
  readonly resume: string;
  readonly replay: string;
  readonly exit: string;
}

export const gameExperienceTranslations: Readonly<
  Record<SupportedLocaleCode, GameExperienceCopy>
> = {
  en: {
    title: "Little adventures, made for little hands",
    description:
      "A gentle tap-and-discover game with no timers, penalties or reading required.",
    parentNotice:
      "Parent note: daily screen-time usage is not available yet. Games stay blocked whenever a daily limit is configured; no usage is estimated on this device.",
    signIn: "Sign in as a parent",
    signInPrompt: "A parent must sign in to choose a child profile.",
    loading: "Checking the parent account and profiles…",
    loadError: "We could not verify the parent account or load its profiles.",
    childLabel: "Choose a child profile",
    childPlaceholder: "Select a child",
    noChildren:
      "No child profile exists yet. Create a child profile in the parent area before playing.",
    chooseChild: "Choose a profile to check its game permissions.",
    selectedChild: "Selected child profile",
    inactiveChild: "This profile is inactive, so games are unavailable.",
    ageUnavailable:
      "A valid birth date is needed to check whether this game fits the child’s age.",
    settingsUnavailable:
      "Parental settings are not available for this profile, so the game is blocked.",
    contentBlocked: "A parent has blocked content for this profile.",
    approvalRequired: "A parent must approve new content before this game can start.",
    gameNotAllowed: "Games are not allowed in this profile’s parental settings.",
    dailyUsageUnavailable:
      "This profile has a daily time limit, but daily usage cannot be verified yet. The game is blocked for safety.",
    ageMismatch: "This game is not available for this age group.",
    genericBlocked: "The game is unavailable under the current parental settings.",
    startGame: "Start the game",
    gameTitle: "Tap & Discover",
    gameIntro: "Find the friendly surprises. Tap, touch or press Enter.",
    tapPrompt: "Discover a surprise",
    progress: (found, total) => `${found} of ${total} discovered`,
    itemLabels: ["Sun", "Rainbow", "Star", "Flower", "Moon", "Cloud"],
    itemAriaLabel: (label) => `Discover ${label}`,
    completed: "You found every little surprise. Wonderful exploring!",
    pause: "Pause",
    resume: "Keep playing",
    replay: "Play again",
    exit: "Leave game"
  },
  he: {
    title: "הרפתקאות קטנות לידיים קטנות",
    description:
      "משחק גילוי עדין בלי שעונים, עונשים או צורך בקריאה.",
    parentNotice:
      "לתשומת לב ההורה: עדיין אין נתוני שימוש יומיים. המשחקים חסומים כשמוגדרת מגבלת זמן יומית; לא ננחש שימוש במכשיר.",
    signIn: "כניסת הורה",
    signInPrompt: "הורה צריך להתחבר כדי לבחור פרופיל ילד.",
    loading: "בודקים את חשבון ההורה ואת הפרופילים…",
    loadError: "לא ניתן לאמת את חשבון ההורה או לטעון את הפרופילים.",
    childLabel: "בחירת פרופיל ילד",
    childPlaceholder: "בחירת ילד/ה",
    noChildren:
      "עדיין אין פרופיל ילד. יש ליצור פרופיל באזור ההורים לפני המשחק.",
    chooseChild: "יש לבחור פרופיל כדי לבדוק את הרשאות המשחק.",
    selectedChild: "פרופיל הילד שנבחר",
    inactiveChild: "הפרופיל אינו פעיל, ולכן המשחקים אינם זמינים.",
    ageUnavailable: "נדרש תאריך לידה תקין כדי לבדוק התאמה לגיל.",
    settingsUnavailable: "הגדרות בקרת ההורים אינן זמינות, ולכן המשחק חסום.",
    contentBlocked: "ההורה חסם תוכן בפרופיל הזה.",
    approvalRequired: "נדרש אישור הורה לתוכן חדש לפני הפעלת המשחק.",
    gameNotAllowed: "המשחקים אינם מותרים בהגדרות הפרופיל.",
    dailyUsageUnavailable:
      "מוגדרת לפרופיל מגבלת זמן יומית, אך אין עדיין אפשרות לאמת שימוש. המשחק חסום מטעמי בטיחות.",
    ageMismatch: "המשחק אינו זמין לקבוצת הגיל הזו.",
    genericBlocked: "המשחק אינו זמין לפי הגדרות בקרת ההורים.",
    startGame: "מתחילים לשחק",
    gameTitle: "נוגעים ומגלים",
    gameIntro: "מצאו את ההפתעות הידידותיות. געו, לחצו או הקישו Enter.",
    tapPrompt: "גלו הפתעה",
    progress: (found, total) => `התגלו ${found} מתוך ${total}`,
    itemLabels: ["שמש", "קשת", "כוכב", "פרח", "ירח", "ענן"],
    itemAriaLabel: (label) => `גילוי: ${label}`,
    completed: "מצאתם את כל ההפתעות הקטנות. איזו סקרנות נפלאה!",
    pause: "השהיה",
    resume: "ממשיכים לשחק",
    replay: "משחקים שוב",
    exit: "יציאה מהמשחק"
  },
  ar: {
    title: "مغامرات صغيرة للأيدي الصغيرة",
    description:
      "لعبة اكتشاف هادئة بلا مؤقتات أو عقوبات أو حاجة إلى القراءة.",
    parentNotice:
      "ملاحظة للأهل: بيانات الاستخدام اليومي غير متاحة بعد. تُحظر الألعاب عند ضبط حد يومي؛ ولا نخمن الاستخدام على هذا الجهاز.",
    signIn: "تسجيل دخول الأهل",
    signInPrompt: "يجب على أحد الوالدين تسجيل الدخول لاختيار ملف طفل.",
    loading: "جارٍ التحقق من حساب الأهل والملفات…",
    loadError: "تعذر التحقق من حساب الأهل أو تحميل ملفاته.",
    childLabel: "اختيار ملف الطفل",
    childPlaceholder: "اختاروا طفلًا",
    noChildren:
      "لا يوجد ملف طفل بعد. أنشئوا ملفًا في منطقة الأهل قبل اللعب.",
    chooseChild: "اختاروا ملفًا للتحقق من أذونات اللعبة.",
    selectedChild: "ملف الطفل المحدد",
    inactiveChild: "هذا الملف غير نشط، لذا الألعاب غير متاحة.",
    ageUnavailable: "نحتاج إلى تاريخ ميلاد صحيح للتحقق من ملاءمة العمر.",
    settingsUnavailable: "إعدادات الأهل غير متاحة، لذا اللعبة محظورة.",
    contentBlocked: "حظر الأهل المحتوى لهذا الملف.",
    approvalRequired: "يجب أن يوافق الأهل على المحتوى الجديد قبل بدء اللعبة.",
    gameNotAllowed: "الألعاب غير مسموح بها في إعدادات هذا الملف.",
    dailyUsageUnavailable:
      "تم ضبط حد يومي لهذا الملف، لكن لا يمكن التحقق من الاستخدام بعد. اللعبة محظورة حفاظًا على السلامة.",
    ageMismatch: "هذه اللعبة غير متاحة لهذه الفئة العمرية.",
    genericBlocked: "اللعبة غير متاحة وفق إعدادات الأهل الحالية.",
    startGame: "ابدؤوا اللعب",
    gameTitle: "المس واكتشف",
    gameIntro: "اعثروا على المفاجآت الودودة. المسوا أو انقروا أو اضغطوا Enter.",
    tapPrompt: "اكتشفوا مفاجأة",
    progress: (found, total) => `اكتُشف ${found} من ${total}`,
    itemLabels: ["الشمس", "قوس قزح", "نجمة", "زهرة", "قمر", "سحابة"],
    itemAriaLabel: (label) => `اكتشف ${label}`,
    completed: "وجدتم كل المفاجآت الصغيرة. اكتشاف رائع!",
    pause: "إيقاف مؤقت",
    resume: "متابعة اللعب",
    replay: "العبوا مجددًا",
    exit: "مغادرة اللعبة"
  }
};

export function getGameAccessMessage(
  reason: string,
  copy: GameExperienceCopy
): string {
  switch (reason) {
    case "inactive-child":
      return copy.inactiveChild;
    case "child-age-unavailable":
      return copy.ageUnavailable;
    case "parental-settings-unavailable":
      return copy.settingsUnavailable;
    case "blocked":
      return copy.contentBlocked;
    case "parent-approval-required":
      return copy.approvalRequired;
    case "content-type-not-allowed":
      return copy.gameNotAllowed;
    case "daily-usage-unavailable":
      return copy.dailyUsageUnavailable;
    case "age-mismatch":
      return copy.ageMismatch;
    default:
      return copy.genericBlocked;
  }
}
