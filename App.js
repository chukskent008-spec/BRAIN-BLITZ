import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, View, Text, Pressable, StyleSheet, StatusBar, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUESTIONS = [
  { id: 1, level: 'Easy', type: 'Riddle', q: 'What has keys but cannot open locks?', a: ['A piano', 'A map', 'A clock', 'A book'], correct: 0, explain: 'A piano has musical keys, not door keys.' },
  { id: 2, level: 'Easy', type: 'Logic', q: 'Which month has 28 days?', a: ['February only', 'All of them', 'June', 'December'], correct: 1, explain: 'Every month has at least 28 days.' },
  { id: 3, level: 'Easy', type: 'Math', q: 'What is 12 × 3 − 6?', a: ['24', '30', '36', '18'], correct: 1, explain: '12 × 3 = 36, then 36 − 6 = 30.' },
  { id: 4, level: 'Medium', type: 'Pattern', q: 'What comes next: 2, 4, 8, 16, ...?', a: ['20', '24', '32', '30'], correct: 2, explain: 'Each number doubles.' },
  { id: 5, level: 'Medium', type: 'Riddle', q: 'The more you take, the more you leave behind. What are they?', a: ['Coins', 'Footsteps', 'Photographs', 'Breaths'], correct: 1, explain: 'You leave footprints as you take steps.' },
  { id: 6, level: 'Medium', type: 'Logic', q: 'A farmer has 17 sheep. All but 9 run away. How many remain?', a: ['8', '9', '17', '0'], correct: 1, explain: '“All but 9” means 9 remain.' },
  { id: 7, level: 'Hard', type: 'Math', q: 'If 5 machines make 5 gadgets in 5 minutes, how long do 100 machines take to make 100 gadgets?', a: ['100 minutes', '20 minutes', '5 minutes', '1 minute'], correct: 2, explain: 'Each machine makes one gadget in 5 minutes.' },
  { id: 8, level: 'Hard', type: 'Tricky', q: 'You pass the person in second place in a race. What place are you in?', a: ['First', 'Second', 'Third', 'Last'], correct: 1, explain: 'You take the second-place position.' },
  { id: 9, level: 'Expert', type: 'Logic', q: 'Two fathers and two sons catch 3 fish. Each gets one fish. How is this possible?', a: ['One fish was shared', 'There are 3 people: grandfather, father, son', 'One person gets two', 'It is impossible'], correct: 1, explain: 'The grandfather, his son, and his grandson are three people.' },
  { id: 10, level: 'Expert', type: 'Riddle', q: 'I speak without a mouth and hear without ears. I have no body, but come alive with wind. What am I?', a: ['An echo', 'A cloud', 'A shadow', 'A whistle'], correct: 0, explain: 'An echo seems to speak, but has no physical body.' },

  { id: 11, level: 'Easy', type: 'Riddle', q: 'What gets wetter the more it dries?', a: ['A towel', 'A sponge', 'A cloud', 'A river'], correct: 0, explain: 'A towel absorbs water while drying something.' },
  { id: 12, level: 'Easy', type: 'Logic', q: 'How many sides does a triangle have?', a: ['2', '3', '4', '5'], correct: 1, explain: 'A triangle has three sides.' },
  { id: 13, level: 'Easy', type: 'Math', q: 'What is 15 + 27?', a: ['32', '40', '42', '45'], correct: 2, explain: '15 + 27 = 42.' },
  { id: 14, level: 'Easy', type: 'Riddle', q: 'What has a face and two hands but no arms or legs?', a: ['A doll', 'A clock', 'A robot', 'A statue'], correct: 1, explain: 'A clock has a face and hands.' },
  { id: 15, level: 'Easy', type: 'Pattern', q: 'What comes next: 5, 10, 15, 20, ...?', a: ['22', '24', '25', '30'], correct: 2, explain: 'The sequence increases by 5 each time.' },
  { id: 16, level: 'Easy', type: 'Logic', q: 'Which is heavier: 1 kilogram of iron or 1 kilogram of cotton?', a: ['Iron', 'Cotton', 'They weigh the same', 'Cannot tell'], correct: 2, explain: 'Both weigh exactly one kilogram.' },
  { id: 17, level: 'Easy', type: 'Math', q: 'What is half of 90?', a: ['40', '45', '50', '55'], correct: 1, explain: '90 divided by 2 is 45.' },
  { id: 18, level: 'Medium', type: 'Pattern', q: 'What comes next: 1, 4, 9, 16, ...?', a: ['20', '24', '25', '36'], correct: 2, explain: 'These are square numbers: 1², 2², 3², 4², then 5².' },
  { id: 19, level: 'Medium', type: 'Math', q: 'A shirt costs ₦4,000 after a ₦1,000 discount. What was its original price?', a: ['₦3,000', '₦4,500', '₦5,000', '₦6,000'], correct: 2, explain: 'Add the ₦1,000 discount to ₦4,000.' },
  { id: 20, level: 'Medium', type: 'Logic', q: 'If yesterday was Monday, what day is tomorrow?', a: ['Tuesday', 'Wednesday', 'Thursday', 'Sunday'], correct: 1, explain: 'If yesterday was Monday, today is Tuesday and tomorrow is Wednesday.' },
  { id: 21, level: 'Medium', type: 'Riddle', q: 'What has many teeth but cannot bite?', a: ['A shark', 'A comb', 'A crocodile', 'A zipper'], correct: 1, explain: 'A comb has teeth used to arrange hair.' },
  { id: 22, level: 'Medium', type: 'Math', q: 'A dozen eggs costs ₦2,400. How much do 3 eggs cost at the same rate?', a: ['₦400', '₦500', '₦600', '₦800'], correct: 2, explain: '₦2,400 divided by 12 is ₦200 each; 3 cost ₦600.' },
  { id: 23, level: 'Medium', type: 'Tricky', q: 'A plane crashes on the border of two countries. Where do they bury the survivors?', a: ['In country A', 'In country B', 'At the border', 'They do not bury survivors'], correct: 3, explain: 'Survivors are alive; they are not buried.' },
  { id: 24, level: 'Medium', type: 'Pattern', q: 'Find the missing number: 3, 6, 12, 24, __.', a: ['30', '36', '42', '48'], correct: 3, explain: 'Each number is multiplied by 2.' },
  { id: 25, level: 'Hard', type: 'Logic', q: 'A clock shows 3:15. What is the smaller angle between its hands?', a: ['0°', '7.5°', '15°', '30°'], correct: 1, explain: 'At 3:15 the minute hand is at 90° and the hour hand at 97.5°, so the gap is 7.5°.' },
  { id: 26, level: 'Hard', type: 'Math', q: 'If 3 notebooks cost ₦900, how much do 7 notebooks cost at the same price?', a: ['₦1,800', '₦2,000', '₦2,100', '₦2,400'], correct: 2, explain: 'One notebook costs ₦300, so 7 cost ₦2,100.' },
  { id: 27, level: 'Hard', type: 'Pattern', q: 'What comes next: 2, 6, 12, 20, 30, ...?', a: ['36', '40', '42', '44'], correct: 2, explain: 'The differences are 4, 6, 8, 10, then 12.' },
  { id: 28, level: 'Hard', type: 'Logic', q: 'You have it 3 switches outside a closed room and one bulb inside. You may enter the room once. How can you identify the switch?', a: ['Turn all on', 'Use heat: leave one on, turn it off, turn another on', 'Guess', 'Impossible'], correct: 1, explain: 'The lit bulb belongs to the on switch; a warm unlit bulb belongs to the switch turned off; the cold bulb belongs to the untouched switch.' },
  { id: 29, level: 'Hard', type: 'Math', q: 'What is 25% of 360?', a: ['45', '60', '90', '120'], correct: 2, explain: '25% is one quarter; 360 divided by 4 is 90.' },
  { id: 30, level: 'Hard', type: 'Tricky', q: 'A man has 4 daughters. Each daughter has one brother. How many children does he have?', a: ['4', '5', '8', '9'], correct: 1, explain: 'All four daughters share the same one brother: 5 children total.' },
  { id: 31, level: 'Hard', type: 'Logic', q: 'You are in a dark room with a candle, a lamp and a fireplace. You have one match. What do you light first?', a: ['The candle', 'The lamp', 'The fireplace', 'The match'], correct: 3, explain: 'You must light the match first.' },
  { id: 32, level: 'Hard', type: 'Pattern', q: 'Which number does not belong: 4, 9, 16, 20, 25?', a: ['4', '9', '20', '25'], correct: 2, explain: 'The others are perfect squares; 20 is not.' },
  { id: 33, level: 'Expert', type: 'Logic', q: 'A drawer contains 10 black socks and 10 white socks. In complete darkness, how many socks must you take to guarantee a matching pair?', a: ['2', '3', '10', '11'], correct: 1, explain: 'With two colours, three socks guarantee at least two of one colour.' },
  { id: 34, level: 'Expert', type: 'Math', q: 'A number is doubled, then 10 is added. The result is 34. What was the number?', a: ['10', '12', '14', '16'], correct: 1, explain: '34 − 10 = 24, and 24 ÷ 2 = 12.' },
  { id: 35, level: 'Expert', type: 'Logic', q: 'You have two ropes. Each takes exactly one hour to burn, but they burn unevenly. How can you measure 45 minutes?', a: ['Light one end of each', 'Light both ends of rope one and one end of rope two; when rope one finishes, light the other end of rope two', 'Cut both in half', 'Not possible'], correct: 1, explain: 'Rope one finishes in 30 minutes. Rope two then has 30 minutes of burn-time left; lighting its other end makes it finish in 15 more minutes.' },
  { id: 36, level: 'Expert', type: 'Pattern', q: 'What comes next: 1, 1, 2, 3, 5, 8, ...?', a: ['11', '12', '13', '15'], correct: 2, explain: 'Each term is the sum of the two before it: 5 + 8 = 13.' },
  { id: 37, level: 'Expert', type: 'Math', q: 'If  x + 1/x = 3, what is x² + 1/x²?', a: ['5', '7', '9', '11'], correct: 1, explain: 'Squaring gives x² + 2 + 1/x² = 9, so the answer is 7.' },
  { id: 38, level: 'Expert', type: 'Logic', q: 'There are 6 glasses in a row: the first 3 are full and the next 3 are empty. Move only one glass to make them alternate full, empty, full, empty, full, empty.', a: ['Move glass 1', 'Pour glass 2 into glass 5', 'Swap glasses 3 and 4', 'Move glass 6'], correct: 1, explain: 'Pick up the second full glass and pour its contents into the fifth empty glass, then put it back.' },
  { id: 39, level: 'Expert', type: 'Tricky', q: 'A woman has two coins that add up to ₦30. One of them is not a ₦10 coin. What are the coins?', a: ['₦10 and ₦20', '₦5 and ₦25', '₦15 and ₦15', 'Two ₦10 coins'], correct: 0, explain: 'One coin is not ₦10; the other one is. The pair is ₦10 and ₦20.' },
  { id: 40, level: 'Expert', type: 'Math', q: 'A tank is half full. After adding 20 litres, it is three-quarters full. What is the tank capacity?', a: ['40 litres', '60 litres', '80 litres', '100 litres'], correct: 2, explain: 'The added 20 litres represents one-quarter of the tank, so capacity is 80 litres.' }

];

function buildGeneratedQuestions() {
  const generated = [];
  let id = 41;
  const levels = [
    { name: 'Easy', min: 2, max: 20 },
    { name: 'Medium', min: 12, max: 60 },
    { name: 'Hard', min: 25, max: 140 },
    { name: 'Expert', min: 50, max: 300 }
  ];

  const makeOptions = (answer, seed) => {
    const candidates = [answer, answer + (seed % 7 + 2), Math.max(0, answer - (seed % 5 + 1)), answer + (seed % 11 + 9)];
    const unique = [...new Set(candidates)];
    while (unique.length < 4) unique.push(answer + unique.length * 13 + seed);
    const shift = seed % 4;
    const options = unique.slice(0, 4);
    for (let i = 0; i < shift; i++) options.push(options.shift());
    return { options: options.map(String), correct: options.indexOf(answer) };
  };

  levels.forEach((level, levelIndex) => {
    for (let i = 0; i < 240; i++) {
      const n = level.min + ((i * 7 + levelIndex * 11) % (level.max - level.min + 1));
      const m = level.min + ((i * 5 + levelIndex * 13 + 3) % (level.max - level.min + 1));
      const op = i % 4;
      let answer, question, explain, type = 'Math';
      if (op === 0) {
        answer = n + m; question = 'What is ' + n + ' + ' + m + '?'; explain = n + ' + ' + m + ' = ' + answer + '.';
      } else if (op === 1) {
        const larger = Math.max(n, m), smaller = Math.min(n, m);
        answer = larger - smaller; question = 'Calculate ' + larger + ' − ' + smaller + '.'; explain = larger + ' − ' + smaller + ' = ' + answer + '.';
      } else if (op === 2) {
        const a = 2 + (i % 9), b = 2 + ((i * 3) % 9);
        answer = a * b; question = 'A puzzle has ' + a + ' rows with ' + b + ' pieces in each row. How many pieces are there?'; explain = a + ' × ' + b + ' = ' + answer + '.';
      } else {
        const divisor = 2 + (i % 8); answer = divisor * (2 + (i % 12));
        question = answer + ' items are shared equally among ' + divisor + ' people. How many does each person get?';
        answer = answer / divisor; explain = 'Divide ' + (answer * divisor) + ' by ' + divisor + ' to get ' + answer + '.';
      }
      let built = makeOptions(answer, id);
      generated.push({ id: id++, level: level.name, type, q: question, a: built.options, correct: built.correct, explain });

      const step = 2 + (i % (levelIndex + 4));
      const start = 1 + ((i * 3 + levelIndex * 5) % 25);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      answer = start + step * 4;
      built = makeOptions(answer, id);
      generated.push({ id: id++, level: level.name, type: 'Pattern', q: 'Find the next number: ' + seq.join(', ') + ', __.', a: built.options, correct: built.correct, explain: 'The sequence increases by ' + step + ' each time, so the next number is ' + answer + '.' });

      const total = 10 + ((i * 9 + levelIndex * 7) % 80);
      const removed = 1 + ((i * 3 + 2) % Math.max(2, Math.floor(total / 2)));
      const added = 1 + ((i * 5 + levelIndex) % 20);
      answer = total - removed + added;
      built = makeOptions(answer, id);
      generated.push({ id: id++, level: level.name, type: 'Logic', q: 'A game starts with ' + total + ' tokens. ' + removed + ' are used, then ' + added + ' more are earned. How many tokens are there now?', a: built.options, correct: built.correct, explain: total + ' − ' + removed + ' + ' + added + ' = ' + answer + '.' });

      const red = 2 + ((i * 5 + levelIndex * 3) % 18);
      const blue = 2 + ((i * 7 + levelIndex * 4) % 18);
      const taken = 1 + (i % Math.min(red, blue));
      answer = red + blue - taken;
      built = makeOptions(answer, id);
      generated.push({ id: id++, level: level.name, type: 'Tricky', q: 'A bag has ' + red + ' red counters and ' + blue + ' blue counters. You take out ' + taken + ' counters. How many remain?', a: built.options, correct: built.correct, explain: 'There were ' + (red + blue) + ' counters. After taking ' + taken + ' away, ' + answer + ' remain.' });
    }
  });
  return generated;
}

const ALL_QUESTIONS = [...QUESTIONS, ...buildGeneratedQuestions()];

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
  const [roundSeed, setRoundSeed] = useState(0);
  const [clueUsed, setClueUsed] = useState(false);
  const [eliminateUsed, setEliminateUsed] = useState(false);
  const [hiddenOption, setHiddenOption] = useState(null);
  const [hintMessage, setHintMessage] = useState('');
  const [dailyStreak, setDailyStreak] = useState(0);
  const [dailyRewardText, setDailyRewardText] = useState('Your daily reward is loading...');

  useEffect(() => {
    const loadProgressAndDailyReward = async () => {
      try {
        const rows = await AsyncStorage.multiGet(['bb_best', 'bb_coins', 'bb_daily_last', 'bb_daily_streak']);
        const values = Object.fromEntries(rows);
        setBest(Number(values.bb_best || 0));
        let currentCoins = Number(values.bb_coins || 0);
        let currentStreak = Number(values.bb_daily_streak || 0);
        const now = new Date();
        const todayKey = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = [yesterday.getFullYear(), String(yesterday.getMonth() + 1).padStart(2, '0'), String(yesterday.getDate()).padStart(2, '0')].join('-');
        const lastClaim = values.bb_daily_last || '';
        if (lastClaim === todayKey) {
          setDailyStreak(currentStreak);
          setDailyRewardText('Already collected today. Come back tomorrow!');
        } else {
          currentStreak = lastClaim === yesterdayKey ? Math.min(currentStreak + 1, 7) : 1;
          const rewards = [5, 10, 15, 20, 25, 30, 50];
          const reward = rewards[currentStreak - 1];
          currentCoins += reward;
          setCoins(currentCoins);
          setDailyStreak(currentStreak);
          setDailyRewardText('+' + reward + ' Brain Coins collected today!');
          await AsyncStorage.multiSet([
            ['bb_coins', String(currentCoins)],
            ['bb_daily_last', todayKey],
            ['bb_daily_streak', String(currentStreak)]
          ]);
        }
        setCoins(currentCoins);
      } catch (error) {
        // Keep the game playable if local storage is temporarily unavailable.
      }
    };
    loadProgressAndDailyReward();
  }, []);

  const deck = useMemo(() => {
    const items = ALL_QUESTIONS.filter(q => q.level === level);
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [level, roundSeed]);
  const question = deck[index];

  const startGame = (chosenLevel) => {
    setLevel(chosenLevel);
    setRoundSeed(value => value + 1);
    setIndex(0); setSelected(null); setScore(0); setAnswered(false); setHintUsed(false);
    setClueUsed(false); setEliminateUsed(false); setHiddenOption(null); setHintMessage('');
    setStreak(0);
    setScreen('game');
  };

  const answer = async (choice) => {
    if (answered || !question) return;
    setSelected(choice); setAnswered(true);
    const correctAnswer = question.correct;
    if (choice === correctAnswer) {
      const nextScore = score + 10;
      const coinReward = { Easy: 2, Medium: 3, Hard: 5, Expert: 8 }[level] || 2;
      const nextCoins = coins + coinReward;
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
    const roundBonus = { Easy: 5, Medium: 10, Hard: 15, Expert: 20 }[level] || 5;
    const rewardedCoins = coins + roundBonus;
    setCoins(rewardedCoins);
    await AsyncStorage.setItem('bb_coins', String(rewardedCoins)).catch(() => {});
    setScreen('result');
  };

  const nextQuestion = () => {
    if (index + 1 >= deck.length) { finish(); return; }
    setIndex(index + 1); setSelected(null); setAnswered(false); setHintUsed(false);
    setClueUsed(false); setEliminateUsed(false); setHiddenOption(null); setHintMessage('');
  };

  const spendCoins = async (cost) => {
    if (coins < cost) return false;
    const nextCoins = coins - cost;
    setCoins(nextCoins);
    await AsyncStorage.setItem('bb_coins', String(nextCoins)).catch(() => {});
    return true;
  };

  const buyClue = async () => {
    if (answered || clueUsed || !(await spendCoins(5))) return;
    setClueUsed(true);
    const clues = { Math: 'Clue: Work through the numbers one step at a time.', Pattern: 'Clue: Look for the amount added or the rule that repeats.', Logic: 'Clue: Read every detail carefully and track what changes.', Riddle: 'Clue: Think beyond the most obvious meaning of the words.', Tricky: 'Clue: Pay close attention to exactly what the question asks.' };
    setHintMessage(clues[question.type] || 'Clue: Take another look at the important details.');
    setHintUsed(true);
  };

  const buyElimination = async () => {
    if (answered || eliminateUsed || coins < 8) return;
    const wrongIndex = question.a.findIndex((_, i) => i !== question.correct && i !== hiddenOption);
    if (wrongIndex < 0 || !(await spendCoins(8))) return;
    setEliminateUsed(true); setHiddenOption(wrongIndex); setHintUsed(true);
    setHintMessage('One incorrect option has been removed.');
  };

  const Header = () => (
    <View style={styles.header}>
      <View style={styles.brandLockup}>
        <View style={styles.brandMark}><Text style={styles.brandIcon}>⚡</Text></View>
        <View><Text style={styles.brand}>BRAIN <Text style={{ color: COLORS.cyan }}>BLITZ</Text></Text><Text style={styles.tagline}>THINK FAST. PLAY SMART.</Text></View>
      </View>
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
        <View style={styles.dailyCard}>
          <View style={styles.dailyTop}><Text style={styles.dailyTitle}>🎁 DAILY LOGIN REWARD</Text><Text style={styles.dailyDay}>DAY {dailyStreak || 1} / 7</Text></View>
          <Text style={styles.dailyReward}>{dailyRewardText}</Text>
          <Text style={styles.dailySub}>Keep your streak alive and earn up to 50 Brain Coins on day 7.</Text>
        </View>
        <Text style={styles.sectionTitle}>HOW TO PLAY</Text>
        <View style={styles.infoCard}><Text style={styles.infoEmoji}>🧠</Text><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Think it through</Text><Text style={styles.infoText}>Choose the right answer. Earn points and coins for every correct response.</Text></View></View>
        <View style={styles.infoCard}><Text style={styles.infoEmoji}>💡</Text><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Use a hint</Text><Text style={styles.infoText}>Buy a clue for 5 coins or remove one wrong option for 8 coins.</Text></View></View>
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
    const correctAnswer = question.correct;
    return <SafeAreaView style={styles.safe}><Header /><View style={styles.screenPad}>
      <View style={styles.gameTop}><Pressable onPress={() => setScreen('levels')}><Text style={styles.back}>✕ EXIT</Text></Pressable><Text style={styles.progress}>QUESTION {index + 1} / {deck.length}</Text></View>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: ((index + 1) / deck.length * 100) + '%' }]} /></View>
      <View style={styles.questionMeta}><Text style={styles.typePill}>{question.type.toUpperCase()}</Text><Text style={styles.levelPill}>{level.toUpperCase()}</Text></View>
      <Text style={styles.questionTitle}>{question.q}</Text>
      <View style={{ gap: 12, marginTop: 24 }}>{question.a.map((option, i) => {
        if (i === hiddenOption) return null;
        const isCorrect = answered && i === correctAnswer;
        const isWrong = answered && selected === i && i !== correctAnswer;
        return <Pressable key={option} disabled={answered} onPress={() => answer(i)} style={[styles.answerCard, isCorrect && styles.answerCorrect, isWrong && styles.answerWrong]}>
          <Text style={[styles.answerLetter, isCorrect && { color: COLORS.green }]}>{String.fromCharCode(65 + i)}</Text><Text style={styles.answerText}>{option}</Text>
          {isCorrect ? <Text style={styles.answerMark}>✓</Text> : isWrong ? <Text style={styles.answerMark}>×</Text> : null}
        </Pressable>;
      })}</View>
      {hintMessage ? <Text style={styles.hintMessage}>{hintMessage}</Text> : null}
      {answered ? <View style={styles.explainBox}><Text style={styles.explainTitle}>{selected === correctAnswer ? '✨ CORRECT!' : '💭 NOT QUITE!'}</Text><Text style={styles.explainText}>{question.explain}</Text></View> : <View style={styles.hintRow}>
        <Pressable onPress={buyClue} disabled={clueUsed || coins < 5} style={[styles.hintBtn, styles.hintHalf, (clueUsed || coins < 5) && { opacity: 0.45 }]}><Text style={styles.hintText}>{clueUsed ? 'CLUE USED' : '💡 CLUE · 5'}</Text></Pressable>
        <Pressable onPress={buyElimination} disabled={eliminateUsed || coins < 8} style={[styles.hintBtn, styles.hintHalf, (eliminateUsed || coins < 8) && { opacity: 0.45 }]}><Text style={styles.hintText}>{eliminateUsed ? 'REMOVAL USED' : '✂ REMOVE ONE · 8'}</Text></Pressable>
      </View>}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 28, paddingBottom: 22, minHeight: 92 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandMark: { width: 44, height: 44, borderRadius: 15, backgroundColor: COLORS.purple, alignItems: 'center', justifyContent: 'center' },
  brandIcon: { fontSize: 24, color: '#fff' },
  brand: { color: COLORS.white, fontWeight: '900', fontSize: 19, letterSpacing: 1.5 },
  tagline: { color: COLORS.muted, fontSize: 8, letterSpacing: 2, marginTop: 2 },
  coinPill: { backgroundColor: COLORS.panel2, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  coinText: { color: COLORS.orange, fontWeight: '800' },
  homeContent: { paddingHorizontal: 20, paddingBottom: 30 },
  dailyCard: { backgroundColor: '#20294B', borderRadius: 18, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#7653C9' },
  dailyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dailyTitle: { color: COLORS.cyan, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  dailyDay: { color: COLORS.orange, fontSize: 10, fontWeight: '900' },
  dailyReward: { color: COLORS.white, fontSize: 17, fontWeight: '900', marginTop: 12 },
  dailySub: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 6 },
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
  hintRow: { flexDirection: 'row', gap: 10, marginTop: 22 }, hintHalf: { flex: 1, marginTop: 0, paddingHorizontal: 6 }, hintMessage: { color: COLORS.orange, fontSize: 12, lineHeight: 18, marginTop: 12 },
  hintBtn: { borderWidth: 1, borderColor: COLORS.orange, borderRadius: 13, padding: 15, alignItems: 'center', marginTop: 22 }, hintText: { color: COLORS.orange, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  explainBox: { backgroundColor: COLORS.panel2, padding: 15, borderRadius: 14, marginTop: 18 }, explainTitle: { color: COLORS.cyan, fontSize: 11, fontWeight: '900', letterSpacing: 1 }, explainText: { color: COLORS.white, fontSize: 12, lineHeight: 18, marginTop: 6 },
  resultCard: { width: '100%', backgroundColor: COLORS.panel, borderRadius: 22, alignItems: 'center', padding: 28, marginVertical: 25 }, resultScore: { color: COLORS.cyan, fontSize: 56, fontWeight: '900', marginTop: 5 }, resultBest: { color: COLORS.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 5 },
  secondaryBtn: { borderWidth: 1, borderColor: '#49547B', borderRadius: 15, paddingVertical: 16, alignItems: 'center', marginTop: 12 }, secondaryText: { color: COLORS.white, fontWeight: '900', fontSize: 11, letterSpacing: 1 }
});