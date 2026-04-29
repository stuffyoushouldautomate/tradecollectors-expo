import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { TCButton } from '../../components';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'scan-circle' as const,
    title: 'Scan & Sell',
    subtitle: 'Scan your cards with AI-powered recognition. Get instant market values and submit to our partner shops.',
    accent: Colors.accent,
  },
  {
    id: '2',
    icon: 'storefront' as const,
    title: 'Same-Day Cash',
    subtitle: 'Sell directly to physical shops in our network. Get paid in cash, store credit, or app credits — same day.',
    accent: Colors.blue,
  },
  {
    id: '3',
    icon: 'cube' as const,
    title: 'Mystery Packs',
    subtitle: 'Open curated mystery packs with guaranteed hits. Our MOMA-inspired vending machine experience.',
    accent: Colors.yellow,
  },
  {
    id: '4',
    icon: 'bar-chart' as const,
    title: 'Market Insights',
    subtitle: 'Live market data, PSA population reports, eBay activity, and expert analysis — all in one place.',
    accent: Colors.purple,
  },
];

export default function OnboardingScreen({ navigation }: any) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Main');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconCircle, { backgroundColor: item.accent + '22', borderColor: item.accent + '44' }]}>
              <Ionicons name={item.icon} size={64} color={item.accent} />
            </View>
            <Text style={styles.slideTitle}>{item.title}</Text>
            <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === currentIndex ? Colors.accent : Colors.border, width: i === currentIndex ? 24 : 8 }]} />
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TCButton
          title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          size="lg"
          style={{ flex: 1 }}
        />
        {currentIndex < slides.length - 1 && (
          <TouchableOpacity onPress={() => navigation.replace('Main')} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    gap: Spacing.lg,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  slideTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.heavy,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  slideSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 26,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.lg,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  skipBtn: { paddingHorizontal: Spacing.md, paddingVertical: 12 },
  skipText: { color: Colors.textSecondary, fontSize: FontSize.base, fontWeight: FontWeight.medium },
});
