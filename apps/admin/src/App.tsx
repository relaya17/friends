import { useState } from "react";
import {
  AppBar, Avatar, Box, Button, Card, CardContent, Chip, Container,
  Divider, Grid, Stack, Toolbar, Typography, TextField,
  Table, TableBody, TableCell, TableHead, TableRow
} from "@mui/material";

const sections = ["סקירה כללית", "ניהול תוכן", "אישורי תוכן", "משתמשים", "דוחות"] as const;
type Section = typeof sections[number];

type ContentItem = {
  id: number;
  title: string;
  type: string;
  status: string;
};

const PENDING = "ממתין לאישור";
const APPROVED = "מאושר";
const REJECTED = "נדחה";

export default function App() {
  const [section, setSection] = useState<Section>("סקירה כללית");
  const [items, setItems] = useState<ContentItem[]>([
    { id: 1, title: "שיר בוקר שמח", type: "מוזיקה", status: PENDING },
    { id: 2, title: "סיפור לפני השינה", type: "סיפור", status: APPROVED },
    { id: 3, title: "משחק צבעים ראשון", type: "משחק", status: PENDING }
  ]);
  const [newTitle, setNewTitle] = useState("");

  const pendingCount = items.filter(item => item.status === PENDING).length;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f7f8fc" }}>
      <AppBar position="sticky" color="inherit" elevation={0}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography sx={{ fontWeight: 900 }} color="primary">
            FRIENDS. / ADMIN
          </Typography>
          <Stack sx={{ flexDirection: "row", gap: 1, alignItems: "center" }}>
            <Chip label="מערכת ניהול" color="primary" />
            <Avatar>F</Avatar>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          מרכז הניהול של FRIENDS
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          ניהול התוכן, המשתמשים והפעילות בפלטפורמת FRIENDS.
        </Typography>

        <Stack sx={{ flexDirection: "row", gap: 1, flexWrap: "wrap", mb: 4 }}>
          {sections.map(item => (
            <Button
              key={item}
              variant={section === item ? "contained" : "outlined"}
              onClick={() => setSection(item)}
            >
              {item}
            </Button>
          ))}
        </Stack>

        {section === "סקירה כללית" && (
          <Grid container spacing={2}>
            {[
              ["🎵", "פריטי תוכן במערכת", String(items.length)],
              ["⏳", "ממתינים לאישור", String(pendingCount)],
              ["✓", "תכנים מאושרים", String(items.filter(item => item.status === APPROVED).length)],
              ["📊", "דוחות פעילות", "טרם חובר"]
            ].map(([icon, label, value]) => (
              <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Typography sx={{ fontSize: 30 }}>{icon}</Typography>
                    <Typography color="text.secondary">{label}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900 }}>{value}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {section === "ניהול תוכן" && (
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                קטלוג התוכן
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  label="שם התוכן החדש"
                  value={newTitle}
                  onChange={event => setNewTitle(event.target.value)}
                />
                <Button
                  variant="contained"
                  onClick={() => {
                    if (newTitle.trim()) {
                      setItems(current => [
                        ...current,
                        {
                          id: Math.max(0, ...current.map(item => item.id)) + 1,
                          title: newTitle.trim(),
                          type: "תוכן חדש",
                          status: PENDING
                        }
                      ]);
                      setNewTitle("");
                    }
                  }}
                >
                  הוספת תוכן
                </Button>
              </Stack>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>שם התוכן</TableCell>
                    <TableCell>סוג</TableCell>
                    <TableCell>סטטוס</TableCell>
                    <TableCell>פעולות</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map(item => (
                    <TableRow key={item.id}>
                      <TableCell>{item.title}</TableCell>
                      <TableCell>{item.type}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={item.status}
                          color={item.status === APPROVED ? "success" : item.status === REJECTED ? "error" : "warning"}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          onClick={() => setItems(current =>
                            current.map(entry => entry.id === item.id
                              ? { ...entry, status: APPROVED }
                              : entry)
                          )}
                        >
                          אישור
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() => setItems(current =>
                            current.filter(entry => entry.id !== item.id)
                          )}
                        >
                          מחיקה
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {section === "אישורי תוכן" && (
          <Card>
            <CardContent>
              <Typography sx={{ fontWeight: 800, mb: 2 }}>
                תכנים הממתינים לאישור
              </Typography>
              {items.filter(item => item.status === PENDING).map(item => (
                <Stack key={item.id} sx={{ flexDirection: "row", alignItems: "center", gap: 2, py: 1 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 700 }}>{item.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{item.type}</Typography>
                  </Box>
                  <Button onClick={() => setItems(current =>
                    current.map(entry => entry.id === item.id
                      ? { ...entry, status: APPROVED }
                      : entry)
                  )}>
                    אישור
                  </Button>
                  <Button color="error" onClick={() => setItems(current =>
                    current.map(entry => entry.id === item.id
                      ? { ...entry, status: REJECTED }
                      : entry)
                  )}>
                    דחייה
                  </Button>
                </Stack>
              ))}
              {pendingCount === 0 && (
                <Typography color="text.secondary">
                  אין תכנים שממתינים לאישור.
                </Typography>
              )}
            </CardContent>
          </Card>
        )}

        {section === "משתמשים" && (
          <Card>
            <CardContent>
              <Typography sx={{ fontWeight: 800 }}>
                ניהול משתמשים וחשבונות הורים
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                ממשק המשתמשים ממתין לחיבור למערכת הזהויות, האימות ומסד הנתונים.
              </Typography>
              <Chip
                label="טרם חובר למערכת"
                color="warning"
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        )}

        {section === "דוחות" && (
          <Card>
            <CardContent>
              <Typography sx={{ fontWeight: 800 }}>
                דוחות ונתוני פעילות
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                אזור הדוחות יתחבר בהמשך למערכת Analytics. כרגע לא מוצגים נתוני פעילות אמיתיים.
              </Typography>
              <Chip
                label="ממתין לחיבור Analytics"
                color="warning"
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        )}

        <Divider sx={{ my: 4 }} />
        <Typography variant="caption" color="text.secondary">
          FRIENDS · מערכת ניהול פנימית. נתוני הדוגמה בממשק אינם נתוני ייצור.
        </Typography>
      </Container>
    </Box>
  );
}