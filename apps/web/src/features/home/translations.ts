import type { SupportedLocaleCode } from "@friends/localization";
import type { HomeCategoryKey, HomeNavigationKey } from "./routes";

export interface HomeCopy {
  readonly brandName: string;
  readonly nav: Readonly<Record<HomeNavigationKey, string>>;
  readonly navigationLabel: string;
  readonly skipToContent: string;
  readonly backHome: string;
  readonly categoryKicker: string;
  readonly categoryComingTitle: string;
  readonly categoryComingText: string;
  readonly exploreMoreTitle: string;
  readonly switchLanguage: string;
  readonly menuLabel: string;
  readonly closeLabel: string;
  readonly login: string;
  readonly eyebrow: string;
  readonly heroTitle: string;
  readonly heroText: string;
  readonly explore: string;
  readonly heroTrustline: string;
  readonly parentsText: string;
  readonly exploreTitle: string;
  readonly exploreText: string;
  readonly categories: Readonly<Record<HomeCategoryKey, {
    readonly title: string;
    readonly description: string;
  }>>;
  readonly discover: string;
  readonly whyTitle: string;
  readonly whyText: string;
  readonly features: readonly {
    readonly icon: string;
    readonly title: string;
    readonly description: string;
  }[];
  readonly parentTitle: string;
  readonly parentText: string;
  readonly parentButton: string;
  readonly ctaTitle: string;
  readonly ctaText: string;
  readonly ctaButton: string;
  readonly footerText: string;
  readonly footerExplore: string;
  readonly footerFamily: string;
  readonly footerAbout: string;
  readonly footerSafety: string;
  readonly footerParents: string;
  readonly footerCopyright: string;
}

export const homeTranslations: Readonly<Record<SupportedLocaleCode, HomeCopy>> = {
  en: {
    brandName: "Shosha",
    nav: {
      home: "Home",
      music: "Music",
      videos: "Videos",
      stories: "Stories",
      games: "Games",
      sleep: "Sleep"
    },
    navigationLabel: "Main navigation",
    skipToContent: "Skip to main content",
    backHome: "Back to Shosha home",
    categoryKicker: "A Shosha world for ages 0–3",
    categoryComingTitle: "More little adventures are on the way",
    categoryComingText:
      "We are preparing age-appropriate songs, stories, videos and activities for this section.",
    exploreMoreTitle: "Explore another little world",
    switchLanguage: "Change language",
    menuLabel: "Open navigation menu",
    closeLabel: "Close navigation menu",
    login: "For Parents",
    eyebrow: "A little world full of wonder",
    heroTitle: "Big smiles for little listeners.",
    heroText:
      "A joyful world of music, stories and playful discovery, created especially for babies and toddlers.",
    explore: "Explore the world",
    heroTrustline: "Made for little ones. Designed with parents in mind.",
    parentsText:
      "A thoughtful entertainment experience for ages 0–3, with parent-managed profiles and a focus on safe, age-appropriate discovery.",
    exploreTitle: "A world of little adventures",
    exploreText: "Choose a moment. Find something wonderful.",
    categories: {
      music: { title: "Music & Songs", description: "Sing, move and discover joyful melodies." },
      videos: { title: "Videos", description: "Colorful animated moments and gentle adventures." },
      stories: { title: "Musical Stories", description: "Little stories filled with sounds and imagination." },
      games: { title: "Little Games", description: "Simple playful activities made for tiny hands." },
      sleep: { title: "Sleep & Relax", description: "Gentle sounds and calming bedtime music." },
      play: { title: "Play & Create", description: "Explore sounds, rhythm and first musical notes." }
    },
    discover: "Discover",
    whyTitle: "A happy place to grow and explore",
    whyText:
      "Shosha brings music, imagination and discovery together in one welcoming place for little ones and their families.",
    features: [
      { icon: "👶", title: "Made for ages 0–3", description: "Content designed around the earliest years." },
      { icon: "👨‍👩‍👧‍👦", title: "Parent-centered", description: "Parents manage accounts and child profiles." },
      { icon: "🌍", title: "A world without borders", description: "A platform designed for languages and families around the world." },
      { icon: "🔒", title: "Privacy matters", description: "Child safety and privacy are part of the foundation." }
    ],
    parentTitle: "Their little world. Your peace of mind.",
    parentText:
      "Parents are at the heart of Shosha. Manage your family experience and discover content together.",
    parentButton: "Explore the parents' area",
    ctaTitle: "Let the little adventures begin.",
    ctaText: "Come discover the world of Shosha.",
    ctaButton: "Explore Shosha",
    footerText: "A world of music, stories and joy for little ones.",
    footerExplore: "Explore",
    footerFamily: "For families",
    footerAbout: "About Shosha",
    footerSafety: "Safety & Privacy",
    footerParents: "Parents",
    footerCopyright: "© 2027 Shosha. All rights reserved."
  },
  he: {
    brandName: "שושה",
    nav: {
      home: "בית",
      music: "מוזיקה",
      videos: "סרטונים",
      stories: "סיפורים",
      games: "משחקים",
      sleep: "שינה"
    },
    navigationLabel: "ניווט ראשי",
    skipToContent: "דילוג לתוכן הראשי",
    backHome: "חזרה לעמוד הבית של שושה",
    categoryKicker: "העולם של שושה לגילאי 0–3",
    categoryComingTitle: "עוד הרפתקאות קטנות בדרך",
    categoryComingText:
      "אנחנו מכינים לאזור הזה שירים, סיפורים, סרטונים ופעילויות המותאמים לגיל.",
    exploreMoreTitle: "גלו עולם קטן נוסף",
    switchLanguage: "שינוי שפה",
    menuLabel: "פתיחת תפריט ניווט",
    closeLabel: "סגירת תפריט ניווט",
    login: "להורים",
    eyebrow: "עולם קטן ומלא פלאים",
    heroTitle: "חיוכים גדולים לאוזניים קטנות.",
    heroText:
      "עולם שמח של מוזיקה, סיפורים וגילויים דרך משחק, שנוצר במיוחד לתינוקות ולפעוטות.",
    explore: "בואו לגלות",
    heroTrustline: "נוצר לקטנטנים. עם מחשבה על ההורים.",
    parentsText:
      "חוויית בידור לגילאי 0–3, עם פרופילים המנוהלים על ידי ההורים ודגש על תוכן בטוח ומותאם גיל.",
    exploreTitle: "עולם של הרפתקאות קטנות",
    exploreText: "בחרו רגע קטן וגלו משהו נפלא.",
    categories: {
      music: { title: "מוזיקה ושירים", description: "שירים שמחים, מנגינות וקצב." },
      videos: { title: "סרטונים", description: "רגעים מונפשים צבעוניים והרפתקאות עדינות." },
      stories: { title: "סיפורים מוזיקליים", description: "סיפורים קטנים מלאים בצלילים ודמיון." },
      games: { title: "משחקים לקטנטנים", description: "פעילויות משחק פשוטות לידיים קטנות." },
      sleep: { title: "שינה ורוגע", description: "צלילים נעימים ומוזיקה מרגיעה לפני השינה." },
      play: { title: "מנגנים ויוצרים", description: "מגלים צלילים, קצב ותווים ראשונים." }
    },
    discover: "לגלות",
    whyTitle: "מקום שמח לגדול ולגלות",
    whyText:
      "שושה מחברת מוזיקה, דמיון וגילוי במקום אחד, עבור הקטנטנים והמשפחות שלהם.",
    features: [
      { icon: "👶", title: "מותאם לגילאי 0–3", description: "תוכן שנוצר מתוך מחשבה על שנות החיים הראשונות." },
      { icon: "👨‍👩‍👧‍👦", title: "ההורים במרכז", description: "ההורים מנהלים את החשבון ואת פרופילי הילדים." },
      { icon: "🌍", title: "עולם ללא גבולות", description: "פלטפורמה שנבנית עבור שפות ומשפחות בכל העולם." },
      { icon: "🔒", title: "פרטיות חשובה", description: "בטיחות ילדים ופרטיות הן חלק מהיסודות שלנו." }
    ],
    parentTitle: "העולם הקטן שלהם. השקט הנפשי שלכם.",
    parentText:
      "ההורים נמצאים בלב שושה. מנהלים את חוויית המשפחה ומגלים יחד תכנים.",
    parentButton: "לאזור ההורים",
    ctaTitle: "בואו נתחיל הרפתקה קטנה.",
    ctaText: "בואו לגלות את העולם של שושה.",
    ctaButton: "גלו את שושה",
    footerText: "עולם של מוזיקה, סיפורים ושמחה לקטנטנים.",
    footerExplore: "לגלות",
    footerFamily: "למשפחות",
    footerAbout: "על שושה",
    footerSafety: "בטיחות ופרטיות",
    footerParents: "להורים",
    footerCopyright: "© 2027 שושה. כל הזכויות שמורות."
  },
  ar: {
    brandName: "شوشا",
    nav: {
      home: "الرئيسية",
      music: "الموسيقى",
      videos: "الفيديوهات",
      stories: "القصص",
      games: "الألعاب",
      sleep: "النوم"
    },
    navigationLabel: "التنقل الرئيسي",
    skipToContent: "تخطي إلى المحتوى الرئيسي",
    backHome: "العودة إلى الصفحة الرئيسية لشوشا",
    categoryKicker: "عالم شوشا للأعمار من 0 إلى 3",
    categoryComingTitle: "المزيد من المغامرات الصغيرة قريبًا",
    categoryComingText:
      "نحن نجهّز لهذا القسم أغاني وقصصًا وفيديوهات وأنشطة مناسبة للعمر.",
    exploreMoreTitle: "اكتشفوا عالمًا صغيرًا آخر",
    switchLanguage: "تغيير اللغة",
    menuLabel: "فتح قائمة التنقل",
    closeLabel: "إغلاق قائمة التنقل",
    login: "للأهل",
    eyebrow: "عالم صغير مليء بالعجائب",
    heroTitle: "ابتسامات كبيرة لآذان صغيرة.",
    heroText:
      "عالم مبهج من الموسيقى والقصص والاكتشاف باللعب، صُمم خصيصًا للأطفال الرضع والصغار.",
    explore: "اكتشفوا العالم",
    heroTrustline: "صُنع للصغار مع مراعاة احتياجات الأهل.",
    parentsText:
      "تجربة ترفيهية مدروسة للأعمار من 0 إلى 3 سنوات، مع ملفات يديرها الأهل ومحتوى آمن وملائم للعمر.",
    exploreTitle: "عالم من المغامرات الصغيرة",
    exploreText: "اختاروا لحظة واكتشفوا شيئًا رائعًا.",
    categories: {
      music: { title: "الموسيقى والأغاني", description: "غنّوا وتحركوا واكتشفوا ألحانًا مبهجة." },
      videos: { title: "الفيديوهات", description: "لحظات كرتونية ملوّنة ومغامرات هادئة." },
      stories: { title: "قصص موسيقية", description: "قصص صغيرة مليئة بالأصوات والخيال." },
      games: { title: "ألعاب للصغار", description: "أنشطة مرحة وبسيطة صُممت للأيدي الصغيرة." },
      sleep: { title: "النوم والاسترخاء", description: "أصوات لطيفة وموسيقى هادئة لوقت النوم." },
      play: { title: "اعزف وابتكر", description: "اكتشفوا الأصوات والإيقاع وأولى النغمات." }
    },
    discover: "اكتشفوا",
    whyTitle: "مكان سعيد للنمو والاكتشاف",
    whyText:
      "تجمع شوشا الموسيقى والخيال والاكتشاف في مكان مرح للصغار وعائلاتهم.",
    features: [
      { icon: "👶", title: "للأعمار من 0 إلى 3", description: "محتوى يراعي سنوات الطفولة الأولى." },
      { icon: "👨‍👩‍👧‍👦", title: "الأهل في المقام الأول", description: "يدير الأهل الحسابات وملفات الأطفال." },
      { icon: "🌍", title: "عالم بلا حدود", description: "منصة مصممة للغات والعائلات حول العالم." },
      { icon: "🔒", title: "الخصوصية مهمة", description: "سلامة الأطفال وخصوصيتهم أساس المنصة." }
    ],
    parentTitle: "عالمهم الصغير. وراحة بالكم.",
    parentText:
      "الأهل في قلب شوشا. أداروا تجربة عائلتكم واكتشفوا المحتوى معًا.",
    parentButton: "منطقة الأهل",
    ctaTitle: "لنبدأ المغامرات الصغيرة.",
    ctaText: "تعالوا لاكتشاف عالم شوشا.",
    ctaButton: "اكتشفوا شوشا",
    footerText: "عالم من الموسيقى والقصص والفرح للصغار.",
    footerExplore: "اكتشفوا",
    footerFamily: "للعائلات",
    footerAbout: "عن شوشا",
    footerSafety: "السلامة والخصوصية",
    footerParents: "الأهل",
    footerCopyright: "© 2027 شوشا. جميع الحقوق محفوظة."
  }
};
