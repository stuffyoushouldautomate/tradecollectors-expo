/**
 * CardScannerScreen.tsx
 *
 * Capture front + back card images → upload to Supabase Storage →
 * create DB record → run OpenAI + eBay + PSA analysis pipeline.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Animated, Dimensions, Alert, Platform, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import {
  uploadAndAnalyzeCard,
  AnalysisProgressStep,
  CardIdentification,
} from '../../services/cardAnalysisService';
import { supabase } from '../../services/supabase';

const { width } = Dimensions.get('window');
const VIEWFINDER_SIZE = width * 0.75;

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface ScannedCard {
  id: string;
  frontUri?: string;
  backUri?: string;
  isAnalyzing: boolean;
  progressText: string;
  progress: number;
  aiTitle?: string;
  estimatedValue?: number;
  sport?: string;
  cardId?: string;
  identification?: CardIdentification;
  failed?: boolean;
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function CardScannerScreen({ navigation }: any) {
  const [captureMode, setCaptureMode] = useState<'front' | 'back'>('front');
  const [scannedCards, setScannedCards] = useState<ScannedCard[]>([]);
  const [pendingFrontUri, setPendingFrontUri] = useState<string | null>(null);

  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const cornerPulse = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;

  // Scan line animation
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
    outputRange: [0, VIEWFINDER_SIZE * 1.4 - 4],
  });

  // ─────────────────────────────────────────────
  // Capture image from camera or photo library
  // ─────────────────────────────────────────────

  const captureImage = async (): Promise<string | null> => {
    // Flash animation
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();

    // On device: use camera. In simulator/web: use image picker.
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status === 'granted') {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.85,
          allowsEditing: false,
        });
        if (!result.canceled && result.assets[0]) {
          return result.assets[0].uri;
        }
        return null;
      }
    }

    // Fallback: photo library
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera or photo library access is needed to scan cards.');
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      return result.assets[0].uri;
    }
    return null;
  };

  // ─────────────────────────────────────────────
  // Handle capture button
  // ─────────────────────────────────────────────

  const handleCapture = async () => {
    const uri = await captureImage();
    if (!uri) return;

    if (captureMode === 'front') {
      setPendingFrontUri(uri);
      setCaptureMode('back');
    } else {
      // Both sides captured — start analysis
      const frontUri = pendingFrontUri;
      if (!frontUri) {
        setCaptureMode('front');
        return;
      }

      const localId = Date.now().toString();
      const newCard: ScannedCard = {
        id: localId,
        frontUri,
        backUri: uri,
        isAnalyzing: true,
        progressText: 'Starting...',
        progress: 0.05,
      };
      setScannedCards(prev => [newCard, ...prev]);
      setPendingFrontUri(null);
      setCaptureMode('front');

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id ?? 'anonymous';

      // Run analysis pipeline
      try {
        const cardId = await uploadAndAnalyzeCard(
          frontUri,
          uri,
          userId,
          (step: AnalysisProgressStep) => {
            setScannedCards(prev =>
              prev.map(c => {
                if (c.id !== localId) return c;
                if (step.step === 'complete') {
                  return {
                    ...c,
                    isAnalyzing: false,
                    progressText: 'Analysis complete',
                    progress: 1.0,
                    aiTitle: step.identification.aiTitle,
                    sport: step.identification.sport,
                    identification: step.identification,
                  };
                }
                if (step.step === 'failed') {
                  return {
                    ...c,
                    isAnalyzing: false,
                    progressText: step.text,
                    progress: 0,
                    failed: true,
                  };
                }
                return {
                  ...c,
                  progressText: step.text,
                  progress: step.progress,
                };
              })
            );
          }
        );

        // Store card ID
        setScannedCards(prev =>
          prev.map(c => c.id === localId ? { ...c, cardId } : c)
        );
      } catch (err: any) {
        setScannedCards(prev =>
          prev.map(c =>
            c.id === localId
              ? { ...c, isAnalyzing: false, failed: true, progressText: 'Upload failed' }
              : c
          )
        );
      }
    }
  };

  const handleSubmitAll = () => {
    const ready = scannedCards.filter(c => !c.isAnalyzing && !c.failed);
    if (ready.length === 0) {
      Alert.alert('Still Analyzing', 'Please wait for all cards to finish analyzing.');
      return;
    }
    navigation.navigate('SellSubmission');
  };

  const handleCardTap = (card: ScannedCard) => {
    if (card.isAnalyzing) return;
    if (card.cardId) {
      navigation.navigate('CardDetail', { cardId: card.cardId });
    }
  };

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────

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
            {captureMode === 'front'
              ? 'Position card front in frame'
              : pendingFrontUri
              ? 'Now flip — capture the back'
              : 'Position card front in frame'}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="flash" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Camera Viewfinder */}
      <View style={styles.viewfinderContainer}>
        {/* Camera background */}
        <View style={styles.cameraPlaceholder}>
          {pendingFrontUri && captureMode === 'back' ? (
            <Image source={{ uri: pendingFrontUri }} style={styles.previewImage} />
          ) : (
            <>
              <Text style={{ color: Colors.textTertiary, fontSize: FontSize.sm }}>Camera Preview</Text>
              <Text style={{ color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 4 }}>
                Tap capture to use camera or photo library
              </Text>
            </>
          )}
        </View>

        {/* Viewfinder frame */}
        <View style={styles.viewfinder}>
          <Animated.View style={[styles.corner, styles.cornerTL, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerTR, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerBL, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.corner, styles.cornerBR, { transform: [{ scale: cornerPulse }] }]} />
          <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineTranslate }] }]} />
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
          <View style={[styles.captureStep, { backgroundColor: pendingFrontUri ? Colors.accent : Colors.surface3 }]}>
            {pendingFrontUri
              ? <Ionicons name="checkmark" size={14} color="#000" />
              : <Text style={styles.captureStepText}>1</Text>}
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
            <Text style={styles.queueTitle}>
              {scannedCards.length} card{scannedCards.length > 1 ? 's' : ''} scanned
            </Text>
            <TouchableOpacity onPress={handleSubmitAll}>
              <Text style={styles.queueSubmit}>Submit All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.queueScroll}>
            {scannedCards.map(card => (
              <TouchableOpacity
                key={card.id}
                style={[styles.queueCard, card.failed && styles.queueCardFailed]}
                onPress={() => handleCardTap(card)}
                activeOpacity={0.8}
              >
                {/* Card thumbnail */}
                <View style={styles.queueCardImage}>
                  {card.frontUri ? (
                    <Image source={{ uri: card.frontUri }} style={styles.queueCardThumb} />
                  ) : (
                    <Text style={{ fontSize: 24 }}>🃏</Text>
                  )}
                  {card.isAnalyzing && (
                    <View style={styles.analyzingOverlay}>
                      <Ionicons name="sparkles" size={16} color={Colors.accent} />
                    </View>
                  )}
                </View>

                {/* Card info */}
                <View style={styles.queueCardInfo}>
                  {card.isAnalyzing ? (
                    <>
                      <Text style={styles.analyzingText}>{card.progressText}</Text>
                      <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${card.progress * 100}%` as any }]} />
                      </View>
                    </>
                  ) : card.failed ? (
                    <Text style={styles.failedText}>Analysis failed</Text>
                  ) : (
                    <>
                      <Text style={styles.queueCardTitle} numberOfLines={2}>{card.aiTitle}</Text>
                      {card.identification?.sport && (
                        <Text style={styles.queueCardSport}>{card.identification.sport}</Text>
                      )}
                      {card.cardId && (
                        <Text style={styles.viewAnalysis}>View Analysis →</Text>
                      )}
                    </>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────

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
  cameraPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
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
    maxHeight: 180,
  },
  queueHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
  },
  queueTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  queueSubmit: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  queueScroll: { paddingLeft: Spacing.lg },
  queueCard: {
    width: 220, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface2, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.sm, marginRight: 10,
  },
  queueCardFailed: {
    borderColor: '#FF3B30',
  },
  queueCardImage: {
    width: 44, height: 56, borderRadius: Radius.sm,
    backgroundColor: Colors.surface3, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, overflow: 'hidden',
  },
  queueCardThumb: {
    width: 44, height: 56, borderRadius: Radius.sm,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.accent + '33',
    alignItems: 'center', justifyContent: 'center', borderRadius: Radius.sm,
  },
  queueCardInfo: { flex: 1 },
  analyzingText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginBottom: 4 },
  failedText: { color: '#FF3B30', fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  progressBar: {
    height: 3, backgroundColor: Colors.surface3, borderRadius: 2, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: Colors.accent, borderRadius: 2,
  },
  queueCardTitle: { color: Colors.textPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  queueCardSport: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  viewAnalysis: { color: Colors.accent, fontSize: FontSize.xs, marginTop: 4, fontWeight: FontWeight.semibold },
});
