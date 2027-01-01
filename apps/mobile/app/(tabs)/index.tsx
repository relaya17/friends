import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  View,
  StatusBar,
} from 'react-native';

const categories = [
  { id: 'music', emoji: '🎵', title: 'מוזיקה', subtitle: 'שירים וצלילים', color: '#FFE6A8' },
  { id: 'stories', emoji: '📚', title: 'סיפורים', subtitle: 'עולמות קטנים ודמיון', color: '#DCD5FF' },
  { id: 'games', emoji: '🧸', title: 'משחקים', subtitle: 'לגלות וללמוד', color: '#C9F0DF' },
  { id: 'calm', emoji: '🌙', title: 'רגעי שקט', subtitle: 'נרגעים ונרדמים', color: '#D5E8FF' },
];

export default function HomeScreen() {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedCategory = categories.find((item) => item.id === selected);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>FRIENDS ✨</Text>
          <Text style={styles.age}>עולם קטן לגילאי 0–3</Text>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.welcomeEmoji}>🌈</Text>
          <Text style={styles.greeting}>שלום, חברים קטנים!</Text>
          <Text style={styles.description}>
            כאן מחכים לכם שירים, סיפורים, משחקים ורגעים קסומים.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>מה מתחשק לנו היום?</Text>

        <View style={styles.grid}>
          {categories.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setSelected(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}: ${item.subtitle}`}
              style={({ pressed }) => [
                styles.category,
                { backgroundColor: item.color },
                selected === item.id && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.categoryEmoji}>{item.emoji}</Text>
              <Text style={styles.categoryTitle}>{item.title}</Text>
              <Text style={styles.categorySubtitle}>{item.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        {selectedCategory && (
          <View style={styles.selection}>
            <Text style={styles.selectionTitle}>
              {selectedCategory.emoji} בחרתם: {selectedCategory.title}
            </Text>
            <Text style={styles.selectionText}>
              אזור התוכן הזה נמצא בבנייה. בקרוב מחכים כאן דברים נפלאים!
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerEmoji}>💛</Text>
          <Text style={styles.footerText}>לומדים, משחקים וגדלים ביחד</Text>
          <Text style={styles.footerBrand}>FRIENDS</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFF9F0',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    fontSize: 27,
    fontWeight: '900',
    color: '#7456A6',
    letterSpacing: 1,
  },
  age: {
    marginTop: 5,
    fontSize: 14,
    color: '#81758D',
  },
  welcome: {
    width: '100%',
    backgroundColor: '#F0E9FF',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeEmoji: {
    fontSize: 54,
    marginBottom: 8,
  },
  greeting: {
    fontSize: 27,
    fontWeight: '900',
    color: '#59447F',
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 25,
    color: '#665B76',
    textAlign: 'center',
    marginTop: 10,
  },
  sectionTitle: {
    width: '100%',
    textAlign: 'right',
    fontSize: 21,
    fontWeight: '800',
    color: '#42394F',
    marginBottom: 16,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  category: {
    width: '48%',
    minHeight: 155,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#7456A6',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  categoryEmoji: {
    fontSize: 43,
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#393344',
  },
  categorySubtitle: {
    fontSize: 12,
    color: '#5F5669',
    marginTop: 5,
    textAlign: 'center',
  },
  selection: {
    width: '100%',
    marginTop: 22,
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    alignItems: 'center',
  },
  selectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#59447F',
    textAlign: 'center',
  },
  selectionText: {
    fontSize: 14,
    color: '#6B6473',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  footer: {
    alignItems: 'center',
    marginTop: 34,
  },
  footerEmoji: {
    fontSize: 28,
  },
  footerText: {
    fontSize: 15,
    color: '#81758D',
    marginTop: 6,
  },
  footerBrand: {
    fontSize: 12,
    fontWeight: '900',
    color: '#A18DBD',
    marginTop: 12,
    letterSpacing: 2,
  },
});
