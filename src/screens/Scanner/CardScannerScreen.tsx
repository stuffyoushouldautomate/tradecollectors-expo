import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Animated, Dimensions, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCButton } from '../../components';

const { width, height } = Dimensions.get('window');
const VIEWFINDER_SIZE = width * 0.75;

interface ScannedCard {
  id: string;
  frontCaptured: boolean;
  backCaptured: boolean;
  isAnalyzing: boolean;
  aiTitle?: string;
  estimatedValue?: number;
  sport?: string;
  imageUri?: string;
}

export default function CardScannerScreen({ navigation }: any) {
  const [captureMode, setCaptureMode] = useState<'front' | 'back'>('front');
  const [scannedCards, setScannedCards] = useState<ScannedCard[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const cornerPulse = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;

  // Animate scan line
  useEffect(() => {
    const scanLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLineAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    );
    scanLoop.start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(cornerPulse, { toValue: 1.1, duration: 800, useNativeDriver: true }),
        Animated.timing(cornerPulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    return () => { scanLoop.stop(); pulseLoop.stop(); };
  }, []);

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, VIEWFINDER_SIZE - 4],
  });

  const handleCapture = () => {
    // Flash animation
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();

    if (captureMode === 'front') {
      setCaptureMode('back');
    } else {
      // Both sides captured — add to queue
      const newCard: ScannedCard = {
        id: Date.now().toString(),
        frontCaptured: true,
        backCaptured: true,
        isAnalyzing: true,
        sport: ['Basketball', 'Football', 'Pokemon', 'Baseball'][Math.floor(Math.random() * 4)],
      };
      setScannedCards(prev => [newCard, ...prev]);
      setCaptureMode('front');

      // Simulate AI analysis
      setTimeout(() => {
        const titles = [
          '2023-24 Panini Prizm Victor Wembanyama Silver RC',
          '1986-87 Fleer Michael Jordan #57',
          '2017 Panini Prizm Patrick Mahomes RC #269',
          '1999 Base Set Charizard Holo #4',
          '2003-04 Topps Chrome LeBron James RC #111',
        ];
        const values = [320, 18500, 4200, 2100, 6800];
        const idx = Math.floor(Math.random() * titles.length);
        setScannedCards(prev =>
          prev.map(c => c.id === newCard.id
            ? { ...c, isAnalyzing: false, aiTitle: titles[idx], estimatedValue: values[idx] }
            : c
          )
        );
      }, 3000);
    }
  };

  const handleSubmitAll = () => {
    const ready = scannedCards.filter(c => !c.isAnalyzing);
    if (ready.length === 0) {
      Alert.alert('Still Analyzing', 'Please wait for all cards to finish analyzing.');
      return;
    }
    navigation.navigate('SellSubmission');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Flash overlay */}
      <Animated.View style={[styles.flashOverlay, { opacity: flashAnim }]} pointerEvents="none" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="close" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Card Scanner</Text>
          <Text style={styles.headerSub}>
            {captureMode === 'front' ? 'Position card front in frame' : 'Now flip — capture the back'}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="flash" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Camera Viewfinder */}
      <View style={styles.viewfinderContainer}>
        {/* Dark overlay */}
        <View style={styles.darkOverlay} />

        {/* Camera placeholder (real camera uses expo-camera CameraView) */}
        <View style={styles.cameraPlaceholder}>
          <Text style={{ color: Colors.textTertiary, fontSize: FontSize.sm }}>Camera Preview</Text>
          <Text style={{ color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 4 }}>
            (Requires device / Expo Go)
          </Text>
        </View>

        {/* Viewfinder frame */}
        <View style={styles.viewfinder}>
          {/* Corner brackets */}
          <Animated.View style={[styles.corner, styles.cornerTL, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerTR, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerBL, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerBR, { transform: [{ scale: cornerPulse }] }]} />

          {/* Scan line */}
          <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineTranslate }] }]} />

          {/* Mode label */}
          <View style={styles.modeLabel}>
            <Text style={styles.modeLabelText}>
              {captureMode === 'front' ? '⬆ FRONT' : '⬇ BACK'}
            </Text>
          </View>
        </View>
      </View>

      {/* Capture Button */}
      <View style={styles.captureRow}>
        <View style={styles.captureHint}>
          <View style={[styles.captureStep, { backgroundColor: Colors.accent }]}>
            <Text style={styles.captureStepText}>1</Text>
          </View>
          <Text style={styles.captureHintText}>Front</Text>
        </View>
        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} activeOpacity={0.8}>
          <View style={styles.captureBtnInner} />
        </TouchableOpacity>
        <View style={styles.captureHint}>
          <View style={[styles.captureStep, { backgroundColor: captureMode === 'back' ? Colors.accent : Colors.surface3 }]}>
            <Text style={styles.captureStepText}>2</Text>
          </View>
          <Text style={styles.captureHintText}>Back</Text>
        </View>
      </View>

      {/* Scanned Cards Queue */}
      {scannedCards.length > 0 && (
        <View style={styles.queueContainer}>
          <View style={styles.queueHeader}>
            <Text style={styles.queueTitle}>{scannedCards.length} card{scannedCards.length > 1 ? 's' : ''} scanned</Text>
            <TouchableOpacity onPress={handleSubmitAll}>
              <Text style={styles.queueSubmit}>Submit All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.queueScroll}>
            {scannedCards.map(card => (
              <View key={card.id} style={styles.queueCard}>
                <View style={styles.queueCardImage}>
                  {card.isAnalyzing ? (
                    <View style={styles.analyzingOverlay}>
                      <Ionicons name="sparkles" size={20} color={Colors.accent} />
                    </View>
                  ) : (
                    <Text style={{ fontSize: 24 }}>🃏</Text>
                  )}
                </View>
                <View style={styles.queueCardInfo}>
                  {card.isAnalyzing ? (
                    <Text style={styles.analyzingText}>Analyzing...</Text>
                  ) : (
                    <>
                      <Text style={styles.queueCardTitle} numberOfLines={2}>{card.aiTitle}</Text>
                      <Text style={styles.queueCardValue}>${card.estimatedValue?.toLocaleString()}</Text>
                    </>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    zIndex: 100,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    zIndex: 10,
  },
  headerBtn: { padding: 8, width: 40, alignItems: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  viewfinderContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  cameraPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinder: {
    width: VIEWFINDER_SIZE,
    height: VIEWFINDER_SIZE * 1.4,
    position: 'relative',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 28, height: 28,
    borderColor: Colors.accent,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 6,
  },
  modeLabel: {
    position: 'absolute', bottom: 12, left: 0, right: 0, alignItems: 'center',
  },
  modeLabelText: {
    color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.bold,
    letterSpacing: 2, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
  },
  captureRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: Spacing.lg, gap: Spacing.xl,
  },
  captureHint: { alignItems: 'center', gap: 6 },
  captureStep: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  captureStepText: { color: '#000', fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  captureHintText: { color: Colors.textSecondary, fontSize: FontSize.xs },
  captureBtn: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 3, borderColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.accent, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 12,
  },
  captureBtnInner: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: Colors.accent,
  },
  queueContainer: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.border,
    paddingTop: Spacing.md, paddingBottom: Spacing.xl,
  },
  queueHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
  },
  queueTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  queueSubmit: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  queueScroll: { paddingLeft: Spacing.lg },
  queueCard: {
    width: 200, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface2, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.sm, marginRight: 10,
  },
  queueCardImage: {
    width: 44, height: 56, borderRadius: Radius.sm,
    backgroundColor: Colors.surface3, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.accent + '22',
    alignItems: 'center', justifyContent: 'center', borderRadius: Radius.sm,
  },
  queueCardInfo: { flex: 1 },
  analyzingText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  queueCardTitle: { color: Colors.textPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  queueCardValue: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginTop: 4 },
});
