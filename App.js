import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, View, Text, Pressable, StyleSheet, StatusBar, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUESTIONS = [
  { id: 1, level: 'Easy', type: 'Riddle', q: 'What has keys but cannot open locks?', a: ['A piano', 'A map', 'A clock', 'A book'], correct: 0, explain: 'A piano has musical keys, not door keys.' },
  { id: 2, level: 'Easy', type: 'Logic', q: 'Which month has 28 days?', a: ['February only', 'All of them', 'June', 'December'], correct: 1, explain: 'Every month has at least 28 days.' },
  { id: 3, level: 'Easy', type: 'Math', q: 'What is 12 × 3 − 6?', a: ['24', '30', '36', '18'], correct: 0, explain: '12 × 3 = 36, then 36 − 6 = 30. Wait — the correct answer is 30.', fix: 1 },
  { id: 4, level: 'Medium', type: 'Pattern', q: 'What comes next: 2, 4, 8, 16, ...?', a: ['20', '24', '32', '30'], correct: 2, explain: 'Each number doubles.' },
  { id: 5, level: 'Medium', type: 'Riddle', q: 'The more you take, the more you leave behind. What are they?', a: ['Coins', 'Footsteps', 'Photographs', 'Breaths'], correct: 1, explain: 'You leave footprints as you take steps.' },
  { id: 6, level: 'Medium', type: 'Logic', q: 'A farmer has 17 sheep. All but 9 run away. How many remain?', a: ['8', '9', '17', '0'], correct: 1, explain: '“All but 9” means 9 remain.' },
  { id: 7, level: 'Hard', type: 'Math', q: 'If 5 machines make 5 gadgets in 5 minutes, how long do 100 machines take to make 100 gadgets?', a: ['100 minutes', '20 minutes', '5 minutes', '1 minute'], correct: 2, explain: 'Each machine makes one gadget in 5 minutes.' },
  { id: 8, level: 'Hard', type: 'Tricky', q: 'You pass the person in second place in a race. What place are you in?', a: ['First', 'Second', 'Third', 'Last'], correct: 1, explain: 'You take the second-place position.' },
  { id: 9, level: 'Expert', type: 'Logic', q: 'Two fathers and two sons catch 3 fish. Each gets one fish. How is this possible?', a: ['One fish was shared', 'There are 3 people: grandfather, father, son', 'One person gets two', 'It is impossible'], correct: 1, explain: 'The grandfather, his son, and his grandson are three people.' },
  { id: 10, level: 'Expert', type: 'Riddle', q: 'I speak without a mouth and hear without ears. I have no body, but come alive with wind. What am I?', a: ['An echo', 'A cloud', 'A shadow', 'A whistle'], correct: 0, explain: 'An echo seems to speak, but has no physical body.' }
];

const LEVELS = ['Easy', 'Medium', 'Hard', 'Expert'];
const COLORS = { bg: '#0B1024', panel: '#151C38', panel2: '#20294B', purple: '#8B5CF6', cyan: '#35D5E8', orange: '#FFAA4C', white: '#F7F8FF', muted: '#9AA6C8', green: '#48D597', red: '#FF6B7A' };

export default function App() {
  const [screen, setScreen] = useState('home');
  const [level, setLevel] = useState('Easy');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet(['bb_best', 'bb_coins']).then(rows => {
      const values = Object.fromEntries(rows);
      setBest(Number(values.bb_best || 0));
      setCoins(Number(values.bb_coins || 0));
    }).catch(() => {});
  }, []);

  const deck = useMemo(() => QUESTIONS.filter(q => q.level === level), [level]);
  const question = deck[index];

  const startGame = (chosenLevel) => {
    setLevel(chosenLevel);
    setIndex(0); setSelected(null); setScore(0); setAnswered(false); setHintUsed(false);
    setScreen('game');
  };

  const answer = async (choice) => {
    if (answered || !question) return;
    setSelected(choice); setAnswered(true);
    const correctAnswer = question.fix ?? question.correct;
    if (choice === correctAnswer) {
      const nextScore = score + (hintUsed ? 5 : 10);
      const nextCoins = coins + (hintUsed ? 1 : 2);
      setScore(nextScore); setCoins(nextCoins); setStreak(streak + 1);
      await AsyncStorage.setItem('bb_coins', String(nextCoins)).catch(() => {});
    } else {
      setStreak(0);
    }
  };

  const finish = async () => {
    const total = score;
    const newBest = Math.max(best, total);
    setBest(newBest);
    await AsyncStorage.setItem('bb_best', String(newBest)).catch(() => {});
    setScreen('result');
  };

  const nextQuestion = () => {
    if (index + 1 >= deck.length) { finish(); return; }
    setIndex(index + 1); setSelected(null); setAnswered(false); setHintUsed(false);
  };

  const hint = () => {
    if (answered || hintUsed || coins < 3) return;
    setCoins(coins - 3); setHintUsed(true);
    AsyncStorage.setItem('bb_coins', String(coins - 3)).catch(() => {});
  };

  const Header = () => (
    <View style={styles.header}>
      <View style={styles.brandMark}><Text style={styles.brandIcon}>⚡</Text></View>
      <View style={{ flex: 1 }}><Text style={styles.brand}>BRAIN <Text style={{ color: COLORS.cyan }}>BLITZ</Text></Text><Text style={styles.tagline}>THINK FAST. PLAY SMART.</Text></View>
      <View style={styles.coinPill}><Text style={styles.coinText}>◆ {coins}</Text></View>
    </View>
  );

  if (screen === 'home') return (
    <SafeAreaView style={styles.safe}><StatusBar barStyle="light-content" backgroundColor={COLORS.bg} /><Header />
      <ScrollView contentContainerStyle={styles.homeContent}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>YOUR DAILY BRAIN WORKOUT</Text>
          <Text style={styles.heroTitle}>Ready to{"\n"}<Text style={{ color: COLORS.cyan }}>outsmart</Text> the rest?</Text>
          <Text style={styles.heroSub}>Challenge your mind with clever riddles, logic puzzles and tricky questions.</Text>
          <Pressable style={styles.primaryBtn} onPress={() => setScreen('levels')}><Text style={styles.primaryText}>PLAY NOW  →</Text></Pressable>
          <Text style={styles.heroFoot}>✦  PLAY OFFLINE  ·  NO SIGN-UP NEEDED</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statCard}><Text style={styles.statIcon}>🏆</Text><Text style={styles.statValue}>{best}</Text><Text style={styles.statLabel}>BEST SCORE</Text></View>
          <View style={styles.statCard}><Text style={styles.statIcon}>🔥</Text><Text style={styles.statValue}>{streak}</Text><Text style={styles.statLabel}>CURRENT STREAK</Text></View>
          <View style={styles.statCard}><Text style={styles.statIcon}>🪙</Text><Text style={styles.statValue}>{coins}</Text><Text style={styles.statLabel}>BRAIN COINS</Text></View>
        </View>
        <Text style={styles.sectionTitle}>HOW TO PLAY</Text>
        <View style={styles.infoCard}><Text style={styles.infoEmoji}>🧠</Text><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Think it through</Text><Text style={styles.infoText}>Choose the right answer. Earn points and coins for every correct response.</Text></View></View>
        <View style={styles.infoCard}><Text style={styles.infoEmoji}>💡</Text><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Use a hint</Text><Text style={styles.infoText}>Spend 3 coins when you need a little nudge.</Text></View></View>
      </ScrollView>
    </SafeAreaView>
  );

  if (screen === 'levels') return (
    <SafeAreaView style={styles.safe}><Header /><View style={styles.screenPad}>
      <Pressable onPress={() => setScreen('home')}><Text style={styles.back}>← BACK</Text></Pressable>
      <Text style={styles.pageTitle}>Choose your challenge</Text><Text style={styles.pageSub}>Every level brings a new test for your brain.</Text>
      {LEVELS.map((item, i) => <Pressable key={item} onPress={() => startGame(item)} style={styles.levelCard}>
        <View style={[styles.levelNum, { backgroundColor: [COLORS.green, COLORS.cyan, COLORS.orange, COLORS.purple][i] }]}><Text style={styles.levelNumText}>{['01','02','03','04'][i]}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.levelName}>{item}</Text><Text style={styles.levelDesc}>{['Warm up your mind','Put your thinking to work','Think beyond the obvious','Only the sharpest survive'][i]}</Text></View><Text style={styles.chevron}>›</Text>
      </Pressable>)}
    </View></SafeAreaView>
  );

  if (screen === 'game' && question) {
    const correctAnswer = question.fix ?? question.correct;
    return <SafeAreaView style={styles.safe}><Header /><View style={styles.screenPad}>
      <View style={styles.gameTop}><Pressable onPress={() => setScreen('levels')}><Text style={styles.back}>✕ EXIT</Text></Pressable><Text style={styles.progress}>QUESTION {index + 1} / {deck.length}</Text></View>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: ((index + 1) / deck.length * 100) + '%' }]} /></View>
      <View style={styles.questionMeta}><Text style={styles.typePill}>{question.type.toUpperCase()}</Text><Text style={styles.levelPill}>{level.toUpperCase()}</Text></View>
      <Text style={styles.questionTitle}>{question.q}</Text>
      <View style={{ gap: 12, marginTop: 24 }}>{question.a.map((option, i) => {
        const isCorrect = answered && i === correctAnswer;
        const isWrong = answered && selected === i && i !== correctAnswer;
        return <Pressable key={option} disabled={answered} onPress={() => answer(i)} style={[styles.answerCard, isCorrect && styles.answerCorrect, isWrong && styles.answerWrong]}>
          <Text style={[styles.answerLetter, isCorrect && { color: COLORS.green }]}>{String.fromCharCode(65 + i)}</Text><Text style={styles.answerText}>{option}</Text>
          {isCorrect ? <Text style={styles.answerMark}>✓</Text> : isWrong ? <Text style={styles.answerMark}>×</Text> : null}
        </Pressable>;
      })}</View>
      {answered ? <View style={styles.explainBox}><Text style={styles.explainTitle}>{selected === correctAnswer ? '✨ CORRECT!' : '💭 NOT QUITE!'}</Text><Text style={styles.explainText}>{question.explain}</Text></View> : <Pressable onPress={hint} disabled={hintUsed || coins < 3} style={[styles.hintBtn, (hintUsed || coins < 3) && { opacity: 0.45 }]}><Text style={styles.hintText}>💡  {hintUsed ? 'HINT USED' : 'USE A HINT  ·  3 COINS'}</Text></Pressable>}
      {answered && <Pressable style={styles.primaryBtn} onPress={nextQuestion}><Text style={styles.primaryText}>{index + 1 === deck.length ? 'SEE RESULTS  →' : 'NEXT QUESTION  →'}</Text></Pressable>}
    </View></SafeAreaView>;
  }

  if (screen === 'result') return <SafeAreaView style={styles.safe}><Header /><View style={[styles.screenPad, { alignItems: 'center', justifyContent: 'center', flex: 1 }]}>
    <Text style={{ fontSize: 62 }}>🏆</Text><Text style={styles.pageTitle}>Challenge complete!</Text><Text style={styles.pageSub}>You finished the {level} round.</Text>
    <View style={styles.resultCard}><Text style={styles.statLabel}>YOUR SCORE</Text><Text style={styles.resultScore}>{score}</Text><Text style={styles.resultBest}>PERSONAL BEST: {best}</Text></View>
    <Pressable style={[styles.primaryBtn, { width: '100%' }]} onPress={() => startGame(level)}><Text style={styles.primaryText}>PLAY AGAIN  ↻</Text></Pressable>
    <Pressable style={[styles.secondaryBtn, { width: '100%' }]} onPress={() => setScreen('levels')}><Text style={styles.secondaryText}>CHOOSE ANOTHER LEVEL</Text></Pressable>
    <Pressable onPress={() => setScreen('home')}><Text style={[styles.back, { marginTop: 24 }]}>BACK TO HOME</Text></Pressable>
  </View></SafeAreaView>;

  return <SafeAreaView style={styles.safe}><Text style={styles.pageTitle}>Loading challenge…</Text></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 12, paddingBottom: 16, gap: 12 },
  brandMark: { width: 44, height: 44, borderRadius: 15, backgroundColor: COLORS.purple, alignItems: 'center', justifyContent: 'center' },
  brandIcon: { fontSize: 24, color: '#fff' },
  brand: { color: COLORS.white, fontWeight: '900', fontSize: 19, letterSpacing: 1.5 },
  tagline: { color: COLORS.muted, fontSize: 8, letterSpacing: 2, marginTop: 2 },
  coinPill: { backgroundColor: COLORS.panel2, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  coinText: { color: COLORS.orange, fontWeight: '800' },
  homeContent: { paddingHorizontal: 20, paddingBottom: 30 },
  hero: { backgroundColor: COLORS.panel, borderRadius: 26, padding: 23, marginTop: 6, borderWidth: 1, borderColor: '#28345E' },
  eyebrow: { color: COLORS.cyan, fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: COLORS.white, fontSize: 35, lineHeight: 41, fontWeight: '900', marginTop: 17 },
  heroSub: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 13 },
  primaryBtn: { backgroundColor: COLORS.purple, borderRadius: 15, paddingVertical: 17, alignItems: 'center', marginTop: 23 },
  primaryText: { color: '#fff', fontWeight: '900', letterSpacing: 1, fontSize: 13 },
  heroFoot: { color: COLORS.muted, fontSize: 9, textAlign: 'center', marginTop: 16, letterSpacing: 1 },
  statsRow: { flexDirection: 'row', gap: 9, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: COLORS.panel, borderRadius: 17, paddingVertical: 14, alignItems: 'center' },
  statIcon: { fontSize: 18 }, statValue: { color: COLORS.white, fontSize: 19, fontWeight: '900', marginTop: 5 }, statLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  sectionTitle: { color: COLORS.white, fontSize: 13, fontWeight: '900', letterSpacing: 1.2, marginTop: 26, marginBottom: 12 },
  infoCard: { backgroundColor: COLORS.panel, borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 10 },
  infoEmoji: { fontSize: 27 }, infoTitle: { color: COLORS.white, fontWeight: '800', fontSize: 13 }, infoText: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginTop: 4 },
  screenPad: { paddingHorizontal: 22, paddingTop: 8, flex: 1 },
  back: { color: COLORS.cyan, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  pageTitle: { color: COLORS.white, fontSize: 27, fontWeight: '900', marginTop: 24 },
  pageSub: { color: COLORS.muted, fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 23 },
  levelCard: { backgroundColor: COLORS.panel, borderRadius: 17, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 12, borderWidth: 1, borderColor: '#263257' },
  levelNum: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, levelNumText: { color: COLORS.bg, fontWeight: '900' },
  levelName: { color: COLORS.white, fontWeight: '900', fontSize: 15 }, levelDesc: { color: COLORS.muted, fontSize: 11, marginTop: 4 }, chevron: { color: COLORS.muted, fontSize: 29 },
  gameTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }, progress: { color: COLORS.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  progressTrack: { height: 6, backgroundColor: COLORS.panel2, borderRadius: 5, marginTop: 16, overflow: 'hidden' }, progressFill: { height: 6, backgroundColor: COLORS.cyan, borderRadius: 5 },
  questionMeta: { flexDirection: 'row', gap: 8, marginTop: 28 }, typePill: { color: COLORS.cyan, backgroundColor: '#153B51', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, fontSize: 9, fontWeight: '900' }, levelPill: { color: COLORS.orange, backgroundColor: '#49351F', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, fontSize: 9, fontWeight: '900' },
  questionTitle: { color: COLORS.white, fontSize: 25, lineHeight: 34, fontWeight: '900', marginTop: 20 },
  answerCard: { backgroundColor: COLORS.panel, borderWidth: 1, borderColor: '#2A355C', borderRadius: 15, minHeight: 58, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 13 },
  answerCorrect: { borderColor: COLORS.green, backgroundColor: '#143A39' }, answerWrong: { borderColor: COLORS.red, backgroundColor: '#402536' },
  answerLetter: { color: COLORS.purple, fontWeight: '900', fontSize: 14, width: 20 }, answerText: { color: COLORS.white, fontSize: 14, fontWeight: '600', flex: 1 }, answerMark: { color: COLORS.white, fontSize: 20, fontWeight: '900' },
  hintBtn: { borderWidth: 1, borderColor: COLORS.orange, borderRadius: 13, padding: 15, alignItems: 'center', marginTop: 22 }, hintText: { color: COLORS.orange, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  explainBox: { backgroundColor: COLORS.panel2, padding: 15, borderRadius: 14, marginTop: 18 }, explainTitle: { color: COLORS.cyan, fontSize: 11, fontWeight: '900', letterSpacing: 1 }, explainText: { color: COLORS.white, fontSize: 12, lineHeight: 18, marginTop: 6 },
  resultCard: { width: '100%', backgroundColor: COLORS.panel, borderRadius: 22, alignItems: 'center', padding: 28, marginVertical: 25 }, resultScore: { color: COLORS.cyan, fontSize: 56, fontWeight: '900', marginTop: 5 }, resultBest: { color: COLORS.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 5 },
  secondaryBtn: { borderWidth: 1, borderColor: '#49547B', borderRadius: 15, paddingVertical: 16, alignItems: 'center', marginTop: 12 }, secondaryText: { color: COLORS.white, fontWeight: '900', fontSize: 11, letterSpacing: 1 }
});