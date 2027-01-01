import { useEffect, useState } from "react";
import {
  Alert, AppBar, Box, Button, Card, CardContent, Chip,
  CircularProgress, Divider, Drawer, Grid, List, ListItemButton,
  ListItemText, Stack, Toolbar, Typography
} from "@mui/material";

const sections = [
  { id: "dashboard", label: "לוח בקרה", icon: "📊" },
  { id: "himi", label: "חימי - מנהלת AI", icon: "✨" },
  { id: "parents", label: "הורים ומשפחות", icon: "👨‍👩‍👧" },
  { id: "children", label: "ילדים ופרופילים", icon: "🧒" },
  { id: "content", label: "ניהול תוכן", icon: "📚" },
  { id: "music", label: "מוזיקה", icon: "🎵" },
  { id: "video", label: "וידאו וסיפורים", icon: "🎬" },
  { id: "games", label: "משחקים", icon: "🎮" },
  { id: "marketing", label: "שיווק וצמיחה", icon: "📣" },
  { id: "finance", label: "כספים ומנויים", icon: "💳" },
  { id: "security", label: "אבטחה והרשאות", icon: "🛡️" },
  { id: "reports", label: "דוחות וניתוחים", icon: "📈" },
  { id: "settings", label: "הגדרות מערכת", icon: "⚙️" }
];

const descriptions: Record<string, string> = {
  parents: "ניהול חשבונות הורים, משפחות והרשאות.",
  children: "ניהול פרופילי ילדים והגדרות מותאמות גיל.",
  content: "יצירה, עריכה, אישור וניהול תכנים.",
  music: "ספריית שירים, פלייליסטים ותוכן מוזיקלי.",
  video: "סרטונים, סיפורים וניהול מדיה.",
  games: "משחקים, פעילויות ותוכן אינטראקטיבי.",
  marketing: "קמפיינים, SEO, צמיחה וערוצי שיווק.",
  finance: "הכנסות, הוצאות, מנויים ותחזיות.",
  security: "ניטור, הרשאות, אירועי אבטחה וביקורת.",
  reports: "דוחות פעילות, שימוש וביצועי המערכת.",
  settings: "הגדרות כלליות, חיבורים ותצורת המערכת."
};

const available = new Set(["parents", "children"]);

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [server, setServer] = useState<"checking" | "online" | "offline">("checking");
  const [checkedAt, setCheckedAt] = useState("");

  async function checkServer() {
    setServer("checking");
    try {
      const response = await fetch("/api/health");
      if (!response.ok) throw new Error("Server unavailable");
      setServer("online");
    } catch {
      setServer("offline");
    }
    setCheckedAt(new Date().toLocaleTimeString("he-IL"));
  }

  useEffect(() => {
    void checkServer();
  }, []);

  const current = sections.find((item) => item.id === active) ?? { id: "dashboard", label: "לוח בקרה", icon: "📊" };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F7F5FB" }}>
      <AppBar position="fixed" elevation={0}
        sx={{ bgcolor: "#fff", color: "#29213D", borderBottom: "1px solid #EAE5F1", zIndex: 1201 }}>
        <Toolbar sx={{ minHeight: 72 }}>
          <Typography variant="h5" sx={{ fontWeight: 900 }} color="#7156B5">
            FRIENDS
          </Typography>
          <Typography sx={{ mx: 2, color: "#9188A2" }}>|</Typography>
          <Typography sx={{ fontWeight: 700 }}>מרכז הניהול</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Chip label="ADMIN" size="small" sx={{ fontWeight: 800, bgcolor: "#F0EAFB", color: "#7156B5" }} />
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" anchor="right"
        sx={{
          width: 260, flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 260, boxSizing: "border-box", top: 72,
            height: "calc(100% - 72px)", bgcolor: "#fff",
            borderLeft: "1px solid #EAE5F1", borderRight: 0
          }
        }}>
        <Box sx={{ p: 2 }}>
          <Typography variant="overline" color="text.secondary">ניהול הפלטפורמה</Typography>
        </Box>
        <List sx={{ px: 1 }}>
          {sections.map((item) => (
            <ListItemButton key={item.id} selected={active === item.id}
              onClick={() => setActive(item.id)}
              sx={{
                borderRadius: 2, mb: .5, minHeight: 46,
                "&.Mui-selected": { bgcolor: "#F0EAFB", color: "#6547A8" },
                "&.Mui-selected:hover": { bgcolor: "#E9E0F8" }
              }}>
              <Typography sx={{ ml: 1.5, fontSize: 19 }}>{item.icon}</Typography>
              <ListItemText primary={item.label}
                slotProps={{ primary: { sx: { fontSize: 14, fontWeight: active === item.id ? 800 : 500 } } }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: "auto", p: 2 }}>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="caption" color="text.secondary">FRIENDS Admin · גרסת פיתוח</Typography>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, mt: "72px", minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900 }} color="#302644">
              {current.icon} {current.label}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: .5 }}>
              {active === "dashboard" ? "תמונת מצב של פלטפורמת FRIENDS" : descriptions[active] ?? "מרכז הניהול של FRIENDS"}
            </Typography>
          </Box>
          <Chip
            label={server === "online" ? "השרת מחובר" : server === "offline" ? "השרת לא זמין" : "בודק חיבור"}
            color={server === "online" ? "success" : server === "offline" ? "error" : "default"}
            icon={server === "checking" ? <CircularProgress size={13} /> : undefined}
          />
        </Stack>

        {active === "dashboard" && (
          <Stack spacing={3}>
            <Alert severity={server === "online" ? "success" : server === "offline" ? "warning" : "info"}>
              {server === "online"
                ? "התקבלה תשובה תקינה משרת FRIENDS."
                : server === "offline"
                  ? "לא ניתן להתחבר לשרת. ודאי שהוא פועל בפורט 3001."
                  : "מתבצעת בדיקת חיבור לשרת..."}
              {checkedAt && ` בדיקה אחרונה: ${checkedAt}`}
              <Button size="small" onClick={() => void checkServer()} sx={{ mr: 1 }}>בדיקה חוזרת</Button>
            </Alert>
            <Grid container spacing={2}>
              {[
                ["👨‍👩‍👧", "משפחות והורים", "API קיים"],
                ["🧒", "פרופילי ילדים", "API קיים"],
                ["🎵", "מוזיקה", "ממתין לפיתוח API"],
                ["🎬", "וידאו", "ממתין לפיתוח API"],
                ["🎮", "משחקים", "ממתין לפיתוח API"],
                ["✨", "חימי AI", "ממתין לחיבור מודל"]
              ].map(([icon, title, status]) => (
                <Grid key={title} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card sx={{ borderRadius: 3, height: "100%" }}>
                    <CardContent>
                      <Typography sx={{ fontSize: 28 }}>{icon}</Typography>
                      <Typography sx={{ fontWeight: 800, mt: 1 }}>{title}</Typography>
                      <Chip size="small" label={status}
                        color={status === "API קיים" ? "success" : "default"} sx={{ mt: 1 }} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>מצב המערכת</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  הנתונים במסך זה מציגים מצב חיבורים בלבד. נתוני משתמשים, הכנסות ופעילות יוצגו לאחר חיבור למקורות הנתונים האמיתיים.
                </Typography>
              </CardContent>
            </Card>
          </Stack>
        )}

        {active === "himi" && (
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 900 }}>✨ חימי, מנהלת FRIENDS</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                מנהלת AI מרכזית שתתאם בין מומחים בתחומי הפיתוח, השיווק, התוכן, העיצוב, הכספים והאבטחה.
              </Typography>
              <Alert severity="warning" sx={{ my: 3 }}>
                מנוע AI עדיין אינו מחובר. חימי לא תציג תשובות מדומות ולא תבצע פעולות עד לחיבור ספק AI והרשאות מתאימות.
              </Alert>
              <Typography sx={{ fontWeight: 800 }} gutterBottom>תחומי המומחיות המתוכננים</Typography>
              <Grid container spacing={1}>
                {["ניהול ותיאום", "פיתוח תוכנה", "אבטחת מידע", "שיווק ו-SEO", "תוכן ויצירה", "עיצוב ומדיה", "כספים ותחזיות", "ניהול מוצר"].map((role) => (
                  <Grid key={role} size={{ xs: 6, sm: 4, md: 3 }}>
                    <Chip label={role} sx={{ width: "100%", py: 2 }} />
                  </Grid>
                ))}
              </Grid>
              <Divider sx={{ my: 3 }} />
              <Typography sx={{ fontWeight: 800 }}>כללי הרשאות</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                פרסום, פריסה לייצור, הוצאות כספיות, מחיקה, שינוי הרשאות ושינויים קריטיים באבטחה ידרשו אישור מפורש.
              </Typography>
            </CardContent>
          </Card>
        )}

        {active !== "dashboard" && active !== "himi" && (
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>{current.label}</Typography>
                <Chip
                  label={available.has(active) ? "נתיבי API קיימים, נדרש חיבור והרשאות" : "ממתין לפיתוח"}
                  color={available.has(active) ? "success" : "default"}
                />
              </Stack>
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                {descriptions[active]}
              </Typography>
              <Alert severity="info" sx={{ mt: 3 }}>
                {available.has(active)
                  ? "השרת כולל נתיבים למשפחות, ילדים ובקרת הורים. המסך עדיין דורש חיבור מאובטח, טעינת נתונים ובדיקות הרשאה."
                  : "עדיין אין לשרת API ייעודי למודול הזה. הממשק יתחבר לאחר מימוש השירות בצד השרת."}
              </Alert>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}
