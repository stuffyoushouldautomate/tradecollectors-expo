import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { TCButton } from '../../components';
import { allPacks, sampleCards } from '../../data/mockData';

const { width, height } = Dimensions.get('window');

type RevealPhase = 'sealed' | 'opening' | 'revealing' | 'summary';

function TiltableCard({ card, isFlipped, onFlip }: any) {
  const flipAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 100, friction: 8 }).start();
  }, []);

  const handleFlip = () => {
    if (showBack) {
      Animated.timing(flipAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setShowBack(false));
    } else {
      Animated.timing(flipAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start(() => setShowBack(true));
    }
    onFlip?.();
  };

  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const rarityColors: Record<string, string> = {
    common: Colors.textSecondary,
    uncommon: Colors.blue,
    rare: '#7B9FFF',
    ultra_rare: Colors.purple,
    legendary: Colors.yellow,
  };
  const rarityColor = rarityColors[card.rarity || 'common'] || Colors.accent;

  return (
    <Animated.View style={[styles.tiltCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity onPress={handleFlip} activeOpacity={0.95}>
        {/* Front */}
        <Animated.View style={[styles.cardFace, { transform: [{ rotateY: frontRotate }] }]}>
          <LinearGradient colors={['#1A1A2E', '#0A0A1A']} style={styles.cardFaceGradient}>
            <View style={styles.cardFaceHolo} />
            <Text style={{ fontSize: 64, marginBottom: 12 }}>🃏</Text>
            <Text style={styles.cardFaceName}>{card.playerName}</Text>
            <Text style={styles.cardFaceSet}>{card.year} {card.brand}</Text>
            <View style={[styles.cardRarityBadge, { borderColor: rarityColor + '60', backgroundColor: rarityColor + '18' }]}>
              <Text style={[styles.cardRarityText, { color: rarityColor }]}>
                {(card.rarity || 'common').replace('_', ' ').toUpperCase()}
              </Text>
            </View>
            <Text style={styles.cardFaceValue}>${card.currentValue?.toLocaleString()}</Text>
            <Text style={styles.cardFlipHint}>Tap to flip</Text>
          </LinearGradient>
        </Animated.View>

        {/* Back */}
        <Animated.View style={[styles.cardFace, styles.cardFaceBack, { transform: [{ rotateY: backRotate }] }]}>
          <LinearGradient colors={['#0A1A0A', '#0A0A1A']} style={styles.cardFaceGradient}>
            <View style={styles.cardBackLogo}>
              <Text style={styles.cardBackLogoText}>TC</Text>
            </View>
            <Text style={styles.cardBackTitle}>TradeCollectors</Text>
            <View style={styles.cardBackStats}>
              <View style={styles.cardBackStat}>
                <Text style={styles.cardBackStatLabel}>Sport</Text>
                <Text style={styles.cardBackStatValue}>{card.sport}</Text>
              </View>
              <View style={styles.cardBackStat}>
                <Text style={styles.cardBackStatLabel}>Year</Text>
                <Text style={styles.cardBackStatValue}>{card.year}</Text>
              </View>
              {card.isGraded && (
                <View style={styles.cardBackStat}>
                  <Text style={styles.cardBackStatLabel}>Grade</Text>
                  <Text style={[styles.cardBackStatValue, { color: Colors.accent }]}>
                    {card.gradeCompany} {card.grade}
                  </Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function PackRevealScreen({ navigation, route }: any) {
  const pack = route?.params?.pack || allPacks[0];
  const [phase, setPhase] = useState<RevealPhase>('sealed');
  const [revealedCards, setRevealedCards] = useState<any[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const packCards = sampleCards.slice(0, pack.cardCount || 5).map((c, i) => ({
    ...c,
    rarity: ['common', 'common', 'uncommon', 'rare', 'ultra_rare'][i % 5],
  }));

  const handleOpenPack = () => {
    // Shake animation
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
    ]).start(() => {
      Animated.spring(scaleAnim, { toValue: 0, useNativeDriver: true }).start(() => {
        setPhase('revealing');
        revealNextCard(0);
      });
    });
  };

  const revealNextCard = (index: number) => {
    if (index >= packCards.length) {
      setPhase('summary');
      return;
    }
    setRevealedCards(prev => [...prev, packCards[index]]);
    setCurrentCardIndex(index);
    Animated.timing(progressAnim, {
      toValue: (index + 1) / packCards.length,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (phase === 'summary') {
    const totalValue = packCards.reduce((sum, c) => sum + (c.currentValue || 0), 0);
    const hits = packCards.filter(c => ['rare', 'ultra_rare', 'legendary'].includes(c.rarity));

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Pack Opened!</Text>
            <Text style={styles.summaryValue}>${totalValue.toLocaleString()} total value</Text>
            {hits.length > 0 && (
              <View style={styles.summaryHitBadge}>
                <Text style={styles.summaryHitText}>🔥 {hits.length} HIT{hits.length > 1 ? 'S' : ''}!</Text>
              </View>
            )}
          </View>

          <View style={styles.summaryGrid}>
            {packCards.map((card, i) => {
              const rarityColor = { common: Colors.textSecondary, uncommon: Colors.blue, rare: '#7B9FFF', ultra_rare: Colors.purple, legendary: Colors.yellow }[card.rarity as string] || Colors.accent;
              return (
                <View key={card.id + i} style={[styles.summaryCard, { borderColor: rarityColor + '40' }]}>
                  <Text style={{ fontSize: 32 }}>🃏</Text>
                  <Text style={styles.summaryCardName} numberOfLines={2}>{card.playerName}</Text>
                  <Text style={[styles.summaryCardRarity, { color: rarityColor }]}>
                    {(card.rarity as string).replace('_', ' ')}
                  </Text>
                  <Text style={styles.summaryCardValue}>${card.currentValue?.toLocaleString()}</Text>
                </View>
              );
            })}
          </View>

          <TCButton title="Add to Collection" onPress={() => navigation.navigate('Portfolio')} style={{ marginBottom: 12 }} />
          <TCButton title="Open Another Pack" onPress={() => navigation.navigate('MysteryPacks')} variant="secondary" style={{ marginBottom: 12 }} />
          <TCButton title="Sell These Cards" onPress={() => navigation.navigate('SellSubmission')} variant="ghost" />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (phase === 'revealing') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Progress */}
        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>
        <Text style={styles.revealCounter}>{revealedCards.length} / {packCards.length}</Text>

        <ScrollView contentContainerStyle={styles.revealScrollContent}>
          {revealedCards.map((card, i) => (
            <TiltableCard key={card.id + i} card={card} />
          ))}
        </ScrollView>

        {revealedCards.length < packCards.length && (
          <View style={styles.revealNextBtn}>
            <TCButton
              title={`Reveal Next Card (${revealedCards.length + 1}/${packCards.length})`}
              onPress={() => revealNextCard(revealedCards.length)}
            />
          </View>
        )}
        {revealedCards.length === packCards.length && (
          <View style={styles.revealNextBtn}>
            <TCButton title="See Summary" onPress={() => setPhase('summary')} />
          </View>
        )}
      </SafeAreaView>
    );
  }

  // Sealed phase
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={24} color={Colors.textSecondary} />
      </TouchableOpacity>

      <View style={styles.sealedContainer}>
        <Text style={styles.sealedPackName}>{pack.name}</Text>
        <Text style={styles.sealedPackCards}>{pack.cardCount} cards inside</Text>

        <Animated.View style={[styles.sealedPackVisual, {
          transform: [{ translateX: shakeAnim }, { scale: scaleAnim }],
        }]}>
          <LinearGradient colors={['#1A0A3A', '#0A0A1A']} style={styles.sealedPackGradient}>
            <Text style={{ fontSize: 100 }}>📦</Text>
            <Text style={styles.sealedPackLabel}>{pack.name}</Text>
          </LinearGradient>
        </Animated.View>

        <Text style={styles.sealedHint}>Tap to open your pack</Text>

        <TCButton
          title="Open Pack"
          onPress={handleOpenPack}
          style={{ width: 200 }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  closeBtn: { position: 'absolute', top: 60, right: Spacing.lg, zIndex: 10, padding: 8 },
  sealedContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  sealedPackName: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy, textAlign: 'center', marginBottom: 8 },
  sealedPackCards: { color: Colors.textSecondary, fontSize: FontSize.base, marginBottom: Spacing.xl },
  sealedPackVisual: { marginBottom: Spacing.xl },
  sealedPackGradient: {
    width: 200, height: 260, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.accent + '30',
  },
  sealedPackLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 8, textAlign: 'center' },
  sealedHint: { color: Colors.textTertiary, fontSize: FontSize.sm, marginBottom: Spacing.lg },
  progressContainer: {
    height: 3, backgroundColor: Colors.surface3,
    marginHorizontal: Spacing.lg, marginTop: Spacing.md, borderRadius: 2, overflow: 'hidden',
  },
  progressBar: { height: '100%', backgroundColor: Colors.accent, borderRadius: 2 },
  revealCounter: { color: Colors.textSecondary, fontSize: FontSize.xs, textAlign: 'center', marginTop: 8, marginBottom: Spacing.md },
  revealScrollContent: { padding: Spacing.lg, alignItems: 'center', gap: Spacing.lg, paddingBottom: 120 },
  revealNextBtn: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md,
    backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  tiltCard: { width: width - Spacing.lg * 2 },
  cardFace: {
    width: '100%', height: 360, borderRadius: Radius.xl, overflow: 'hidden',
    backfaceVisibility: 'hidden',
  },
  cardFaceBack: { position: 'absolute', top: 0, left: 0, right: 0 },
  cardFaceGradient: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: Spacing.lg, position: 'relative',
  },
  cardFaceHolo: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'transparent',
    borderRadius: Radius.xl,
  },
  cardFaceName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, textAlign: 'center', marginBottom: 4 },
  cardFaceSet: { color: Colors.textSecondary, fontSize: FontSize.sm, textAlign: 'center', marginBottom: 12 },
  cardRarityBadge: {
    borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 1, marginBottom: 12,
  },
  cardRarityText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 0.5 },
  cardFaceValue: { color: Colors.accent, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  cardFlipHint: { color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 12 },
  cardBackLogo: {
    width: 60, height: 60, borderRadius: 12,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  cardBackLogoText: { color: '#000', fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  cardBackTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.lg },
  cardBackStats: { gap: 12, width: '100%' },
  cardBackStat: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.border },
  cardBackStatLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  cardBackStatValue: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  summaryHeader: { alignItems: 'center', marginBottom: Spacing.xl },
  summaryTitle: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.heavy, marginBottom: 8 },
  summaryValue: { color: Colors.accent, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  summaryHitBadge: {
    marginTop: 12, backgroundColor: Colors.orange + '22', borderRadius: Radius.full,
    paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: Colors.orange + '40',
  },
  summaryHitText: { color: Colors.orange, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: Spacing.xl },
  summaryCard: {
    width: (width - Spacing.lg * 2 - 20) / 3,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, padding: Spacing.sm, alignItems: 'center', gap: 4,
  },
  summaryCardName: { color: Colors.textPrimary, fontSize: 10, fontWeight: FontWeight.semibold, textAlign: 'center' },
  summaryCardRarity: { fontSize: 9, fontWeight: FontWeight.bold, textTransform: 'capitalize' },
  summaryCardValue: { color: Colors.textPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
});
