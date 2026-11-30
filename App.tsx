import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const palette = {
  background: '#F6F8F5',
  surface: '#FFFFFF',
  text: '#17241F',
  muted: '#4C5B54',
  primary: '#176B52',
  primaryText: '#FFFFFF',
  border: '#CBD6CF',
  soft: '#E5F1EB',
  warning: '#FFF2D6',
};

const darkPalette = {
  background: '#101915',
  surface: '#1C2822',
  text: '#F4F8F5',
  muted: '#C4D0C8',
  primary: '#8DD8B5',
  primaryText: '#102219',
  border: '#52635A',
  soft: '#263D32',
  warning: '#45391F',
};

type Workout = {
  id: string;
  title: string;
  description: string;
  duration: number;
  level: string;
  exercises: string[];
  adaptations: string;
};

const workouts: Workout[] = [
  {
    id: 'mobility',
    title: 'Gentle mobility',
    description: 'A slow, feel-good session to move at your own pace.',
    duration: 10,
    level: 'Gentle · 10 min',
    exercises: ['Shoulder rolls', 'Seated reach', 'Wrist circles', 'Easy breathing'],
    adaptations: 'Do these seated or standing with support. Make movements smaller, skip anything uncomfortable, and take breaks whenever you need.',
  },
  {
    id: 'strength',
    title: 'Upper-body strength',
    description: 'Build strength with bodyweight or light equipment.',
    duration: 15,
    level: 'Steady · 15 min',
    exercises: ['Wall or seated press', 'Supported arm raises', 'Resistance-band pull', 'Rest and reset'],
    adaptations: 'Choose a seated or supported position. Use no equipment or a light band. Reduce repetitions or range of motion to suit you.',
  },
  {
    id: 'cardio',
    title: 'Choose-your-pace cardio',
    description: 'A flexible movement break with adjustable effort.',
    duration: 8,
    level: 'Flexible · 8 min',
    exercises: ['Easy warm-up', 'Your chosen movement', 'Pause or rest', 'Slow cool-down'],
    adaptations: 'Choose a movement that works for your body and equipment, such as arm movements, wheeling, or walking. Keep the effort comfortable.',
  },
];

type ButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  accessibilityHint?: string;
};

function ActionButton({ label, onPress, secondary = false, accessibilityHint }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [tab, setTab] = useState<'home' | 'workouts' | 'profile'>('home');
  const [darkMode, setDarkMode] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const colors = darkMode ? darkPalette : palette;

  useEffect(() => {
    if (!isRunning) return undefined;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return undefined;
    }
    const timer = setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const startWorkout = (workout: Workout) => {
    setActiveWorkout(workout);
    setSecondsLeft(workout.duration * 60);
    setIsRunning(true);
    setTab('home');
  };

  const finishWorkout = () => {
    setIsRunning(false);
    setActiveWorkout(null);
    setSecondsLeft(0);
    setCompleted((count) => count + 1);
  };

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const textStyle = largeText ? styles.largeText : undefined;
  const headingStyle = largeText ? styles.largeHeading : undefined;

  const pageStyle = [styles.page, { backgroundColor: colors.background }];
  const cardStyle = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];
  const titleStyle = [styles.title, { color: colors.text }, headingStyle];
  const bodyStyle = [styles.body, { color: colors.muted }, textStyle];

  const renderWorkoutCard = (workout: Workout) => (
    <View key={workout.id} style={cardStyle}>
      <Text style={[styles.eyebrow, { color: colors.primary }]}>{workout.level}</Text>
      <Text style={[styles.cardTitle, { color: colors.text }, headingStyle]}>{workout.title}</Text>
      <Text style={bodyStyle}>{workout.description}</Text>
      <ActionButton
        label={`Start ${workout.title}`}
        onPress={() => startWorkout(workout)}
        accessibilityHint={`Starts a ${workout.duration} minute adaptable workout`}
      />
    </View>
  );

  const renderHome = () => (
    <>
      <View style={[styles.hero, { backgroundColor: colors.soft }]}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>MOVE YOUR WAY</Text>
        <Text style={[styles.title, { color: colors.text }, headingStyle]}>Fitness that fits you.</Text>
        <Text style={[styles.body, { color: colors.muted }, textStyle]}>
          Flexible workouts, thoughtful adaptations, and progress on your terms.
        </Text>
      </View>
      {activeWorkout ? (
        <View style={cardStyle} accessibilityLiveRegion="polite">
          <Text style={[styles.eyebrow, { color: colors.primary }]}>YOUR SESSION</Text>
          <Text style={[styles.cardTitle, { color: colors.text }, headingStyle]}>{activeWorkout.title}</Text>
          <Text
            style={[styles.timer, { color: colors.text }]}
            accessibilityLabel={`${Math.floor(secondsLeft / 60)} minutes and ${secondsLeft % 60} seconds remaining`}
          >
            {formatTime(secondsLeft)}
          </Text>
          <Text style={bodyStyle}>Take your time. You can pause or stop whenever you need.</Text>
          <View style={styles.buttonRow}>
            <View style={styles.flexButton}>
              <ActionButton
                label={isRunning ? 'Pause timer' : 'Resume timer'}
                onPress={() => setIsRunning((running) => !running)}
              />
            </View>
            <View style={styles.flexButton}>
              <ActionButton label="End session" onPress={finishWorkout} secondary />
            </View>
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Today’s plan</Text>
          {activeWorkout.exercises.map((exercise, index) => (
            <Text key={exercise} style={[styles.listItem, { color: colors.text }, textStyle]}>
              {index + 1}. {exercise}
            </Text>
          ))}
          <Text style={[styles.adaptation, { color: colors.text, backgroundColor: colors.soft }]}>
            Adapt it: {activeWorkout.adaptations}
          </Text>
        </View>
      ) : (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text }, headingStyle]}>A good place to start</Text>
          {renderWorkoutCard(workouts[0])}
          <View style={[styles.note, { backgroundColor: colors.warning, borderColor: colors.border }]}>
            <Text style={[styles.noteTitle, { color: colors.text }]}>Your body, your choices</Text>
            <Text style={[styles.body, { color: colors.text }, textStyle]}>
              Stop if you feel pain, dizziness, or unwell. These general fitness ideas are not medical advice. Ask a qualified health professional about activities that are right for you.
            </Text>
          </View>
        </>
      )}
    </>
  );

  const renderWorkouts = () => (
    <>
      <Text style={[styles.title, { color: colors.text }, headingStyle]}>Workout library</Text>
      <Text style={[styles.body, { color: colors.muted }, textStyle]}>
        Every session can be adapted. Choose what feels manageable today.
      </Text>
      {workouts.map(renderWorkoutCard)}
    </>
  );

  const renderProfile = () => (
    <>
      <Text style={[styles.title, { color: colors.text }, headingStyle]}>Your settings</Text>
      <Text style={[styles.body, { color: colors.muted }, textStyle]}>
        Make the app more comfortable for you. These settings stay on this screen for now.
      </Text>
      <View style={cardStyle}>
        <Text style={[styles.cardTitle, { color: colors.text }, headingStyle]}>Accessibility</Text>
        <Text style={bodyStyle}>High contrast is always on. You can also adjust text size and theme.</Text>
        <ActionButton
          label={`Large text: ${largeText ? 'on' : 'off'}`}
          onPress={() => setLargeText((value) => !value)}
          secondary
          accessibilityHint="Changes text size throughout the app"
        />
        <ActionButton
          label={`Dark theme: ${darkMode ? 'on' : 'off'}`}
          onPress={() => setDarkMode((value) => !value)}
          secondary
          accessibilityHint="Changes the app color theme"
        />
      </View>
      <View style={cardStyle}>
        <Text style={[styles.cardTitle, { color: colors.text }, headingStyle]}>Your progress</Text>
        <Text style={[styles.progressNumber, { color: colors.primary }]}>{completed}</Text>
        <Text style={bodyStyle}>sessions completed this visit</Text>
        <Text style={[styles.body, { color: colors.muted }, textStyle]}>
          Progress is personal. Rest days count, too.
        </Text>
      </View>
      <View style={[styles.note, { backgroundColor: colors.warning, borderColor: colors.border }]}>
        <Text style={[styles.noteTitle, { color: colors.text }]}>Safety first</Text>
        <Text style={[styles.body, { color: colors.text }, textStyle]}>
          This app offers general fitness suggestions, not diagnosis or treatment. Adapt or skip any movement, and seek professional guidance when needed.
        </Text>
      </View>
    </>
  );

  return (
    <View style={pageStyle}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <View style={styles.header}>
        <Text style={[styles.brand, { color: colors.primary }]}>Dis-ability</Text>
        <Text style={[styles.headerTagline, { color: colors.muted }]}>Fitness on your terms</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        accessible={false}
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'home' ? renderHome() : tab === 'workouts' ? renderWorkouts() : renderProfile()}
      </ScrollView>
      <View style={[styles.navigation, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {([
          ['home', 'Home'],
          ['workouts', 'Workouts'],
          ['profile', 'Settings'],
        ] as const).map(([key, label]) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            accessibilityLabel={label}
            onPress={() => setTab(key)}
            style={styles.navItem}
          >
            <Text style={[styles.navText, { color: tab === key ? colors.primary : colors.muted }, tab === key && styles.navActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 54 },
  header: { paddingHorizontal: 22, paddingBottom: 10 },
  brand: { fontSize: 22, fontWeight: '800', letterSpacing: 0.2 },
  headerTagline: { fontSize: 14, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 28, gap: 14 },
  hero: { borderRadius: 22, padding: 22, gap: 10, marginBottom: 4 },
  title: { fontSize: 30, fontWeight: '800', lineHeight: 36 },
  largeHeading: { fontSize: 35, lineHeight: 42 },
  eyebrow: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  body: { fontSize: 16, lineHeight: 24 },
  largeText: { fontSize: 19, lineHeight: 29 },
  sectionTitle: { fontSize: 22, fontWeight: '800', marginTop: 8 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18, gap: 12 },
  cardTitle: { fontSize: 21, fontWeight: '800', lineHeight: 27 },
  button: {
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  secondaryButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.primary },
  buttonText: { color: palette.primaryText, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  secondaryButtonText: { color: palette.primary, },
  pressed: { opacity: 0.72 },
  note: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 8 },
  noteTitle: { fontSize: 18, fontWeight: '800' },
  timer: { fontSize: 48, fontWeight: '800', fontVariant: ['tabular-nums'] },
  buttonRow: { flexDirection: 'row', gap: 10 },
  flexButton: { flex: 1 },
  listItem: { fontSize: 16, lineHeight: 24 },
  adaptation: { fontSize: 15, lineHeight: 23, padding: 12, borderRadius: 12, overflow: 'hidden' },
  progressNumber: { fontSize: 42, fontWeight: '800' },
  navigation: { flexDirection: 'row', borderTopWidth: 1, paddingBottom: 12, paddingTop: 10 },
  navItem: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  navText: { fontSize: 15, fontWeight: '700', paddingVertical: 8, paddingHorizontal: 10 },
  navActive: { textDecorationLine: 'underline', textDecorationStyle: 'solid' },
});
