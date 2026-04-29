import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Dimensions, Animated, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCButton } from '../../components';
import { allPacks, MysteryPack } from '../../data/mockData';

const { width } = Dimensions.get('window');
const PACK_CARD_WIDTH = (width - Spacing.lg * 2 - 12) / 2;

const RARITY_COLORS: Record<string, [string, string]> = {
  'Common':     ['#3A3A4A', '#2A2A38'],
  'Rare':       ['#1A4A6A', '#0F2A44'],
  'Ultra Rare': ['#2A1A5A', '#180F3A'],
  'Legendary':  ['#4A2A0A', '#2A1400'],
};

const RARITY_ACCENT: Record<string, string> = {
  'Common':     Colors.textSecondary,
  'Rare':       '#7B9FFF',
  'Ultra Rare': Colors.purple,
  'Legendary':  Colors.yellow,
};

function PackCard({ pack, onPress }: { pack: MysteryPack; onPress: () => void }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rarityKey = pack.rarity ?? 'Common';
  const [colors] = useState<[string, string]>(RARITY_COLORS[rarityKey] ?? ['#3A3A4A', '#2A2A38']);
  const accent = RARITY_ACCENT[rarityKey] ?? Colors.accent;

  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <LinearGradient colors={colors} style={[styles.packCard, { width: PACK_CARD_WIDTH }]}>
          {/* Slot label */}
          <View style={styles.slotLabel}>
            <Text style={[styles.slotLabelText, { color: accent }]}>{pack.slotCode}</Text>
          </View>

          {/* Pack Visual */}
          <View style={styles.packVisual}>
            <Text style={{ fontSize: 48 }}>📦</Text>
            {pack.rarity === 'Legendary' && (
              <View style={styles.legendaryGlow} />
            )}
          </View>

          {/* Pack Info */}
          <Text style={styles.packName} numberOfLines={2}>{pack.name}</Text>
          <Text style={styles.packCards}>{pack.cardCount} cards</Text>

          {/* Rarity Badge */}
          <View style={[styles.rarityBadge, { borderColor: accent + '60', backgroundColor: accent + '18' }]}>
            <Text style={[styles.rarityText, { color: accent }]}>
              {(pack.rarity ?? 'Common').toUpperCase()}
            </Text>
          </View>

          {/* Price */}
          <View style={styles.packPriceRow}>
            <Text style={styles.packPrice}>${pack.price}</Text>
            {pack.creditsPrice && (
              <Text style={styles.packCredits}>{pack.creditsPrice} cr</Text>
            )}
          </View>

          {/* Stock */}
          {pack.stockRemaining !== undefined && (
            <View style={styles.stockRow}>
              <View style={styles.stockBar}>
                <View style={[styles.stockFill, {
                  width: `${Math.min((pack.stockRemaining / (pack.totalStock || 100)) * 100, 100)}%`,
                  backgroundColor: accent,
                }]} />
              </View>
              <Text style={styles.stockText}>{pack.stockRemaining} left</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function MysteryPacksScreen({ navigation }: any) {
  const [selectedPack, setSelectedPack] = useState<MysteryPack | null>(null);
  const [filter, setFilter] = useState<string>('All');

  const filters = ['All', 'Common', 'Rare', 'Legendary'];
  const filteredPacks = filter === 'All' ? allPacks
    : allPacks.filter(p => (p.rarity ?? 'Common').toLowerCase().includes(filter.toLowerCase()));

  const featuredPack = allPacks.find(p => p.isFeatured) || allPacks[0];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Mystery Packs</Text>
            <Text style={styles.headerSub}>Curated drops. Real cards.</Text>
          </View>
          <TouchableOpacity style={styles.historyBtn} onPress={() => navigation.navigate('PackHistory')}>
            <Ionicons name="time-outline" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Featured Drop */}
        <TouchableOpacity
          style={styles.featuredDrop}
          onPress={() => setSelectedPack(featuredPack)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#1A0A3A', '#0A0A1A']}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredLeft}>
              <View style={styles.featuredBadge}>
                <Text style={styles.featuredBadgeText}>✦ FEATURED DROP</Text>
              </View>
              <Text style={styles.featuredName}>{featuredPack.name}</Text>
              <Text style={styles.featuredDesc}>{featuredPack.description}</Text>
              <View style={styles.featuredPriceRow}>
                <Text style={styles.featuredPrice}>${featuredPack.price}</Text>
                <View style={styles.featuredCTA}>
                  <Text style={styles.featuredCTAText}>Open Pack</Text>
                  <Ionicons name="chevron-forward" size={14} color="#000" />
                </View>
              </View>
            </View>
            <View style={styles.featuredRight}>
              <Text style={{ fontSize: 72 }}>📦</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Vending Machine Grid Label */}
        <View style={styles.vendingLabel}>
          <View style={styles.vendingLabelLine} />
          <Text style={styles.vendingLabelText}>VENDING SELECTION</Text>
          <View style={styles.vendingLabelLine} />
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8 }}>
            {filters.map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, filter === f && styles.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterChipText, filter === f && styles.filterChipTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Pack Grid */}
        <View style={styles.packGrid}>
          {filteredPacks.map(pack => (
            <PackCard key={pack.id} pack={pack} onPress={() => setSelectedPack(pack)} />
          ))}
        </View>
      </ScrollView>

      {/* Pack Detail Modal */}
      <Modal visible={!!selectedPack} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {selectedPack && (
              <>
                <View style={styles.modalHandle} />
                <View style={styles.modalPackVisual}>
                  <Text style={{ fontSize: 80 }}>📦</Text>
                </View>
                <Text style={styles.modalPackName}>{selectedPack.name}</Text>
                <Text style={styles.modalPackDesc}>{selectedPack.description}</Text>

                <View style={styles.modalStats}>
                  <View style={styles.modalStat}>
                    <Text style={styles.modalStatValue}>{selectedPack.cardCount}</Text>
                    <Text style={styles.modalStatLabel}>Cards</Text>
                  </View>
                  <View style={styles.modalStatDivider} />
                  <View style={styles.modalStat}>
                    <Text style={styles.modalStatValue}>${selectedPack.price}</Text>
                    <Text style={styles.modalStatLabel}>Price</Text>
                  </View>
                  <View style={styles.modalStatDivider} />
                  <View style={styles.modalStat}>
                    <Text style={styles.modalStatValue}>{selectedPack.stockRemaining ?? selectedPack.available}</Text>
                    <Text style={styles.modalStatLabel}>Remaining</Text>
                  </View>
                </View>

                <View style={styles.modalOdds}>
                  <Text style={styles.modalOddsTitle}>Pack Odds</Text>
                  {selectedPack.odds?.map((o, idx) => (
                    <View key={idx} style={styles.modalOddsRow}>
                      <Text style={styles.modalOddsRarity}>{o.rarity}</Text>
                      <Text style={styles.modalOddsPct}>{o.percentage}%</Text>
                    </View>
                  ))}
                </View>

                <TCButton
                  title={`Open Pack — $${selectedPack.price}`}
                  onPress={() => {
                    setSelectedPack(null);
                    navigation.navigate('PackReveal', { pack: selectedPack });
                  }}
                  style={{ marginBottom: 12 }}
                />
                <TCButton title="Cancel" onPress={() => setSelectedPack(null)} variant="ghost" />
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 2 },
  historyBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
  },
  featuredDrop: { marginHorizontal: Spacing.lg, marginBottom: Spacing.lg, borderRadius: Radius.xl, overflow: 'hidden' },
  featuredGradient: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  featuredLeft: { flex: 1 },
  featuredBadge: {
    backgroundColor: Colors.accent + '22', borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 10,
    borderWidth: 1, borderColor: Colors.accent + '40',
  },
  featuredBadgeText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
  featuredName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: 6 },
  featuredDesc: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginBottom: 16 },
  featuredPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featuredPrice: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  featuredCTA: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.accent, borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  featuredCTAText: { color: '#000', fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  featuredRight: { paddingLeft: Spacing.md },
  vendingLabel: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, gap: 12,
  },
  vendingLabelLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  vendingLabelText: { color: Colors.textTertiary, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 2 },
  filtersScroll: { marginBottom: Spacing.md },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full,
    backgroundColor: Colors.surface2, borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  filterChipText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  filterChipTextActive: { color: '#000', fontWeight: FontWeight.bold },
  packGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg, gap: 12,
  },
  packCard: {
    borderRadius: Radius.xl, padding: Spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  slotLabel: {
    position: 'absolute', top: 10, left: 10,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: Radius.sm,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  slotLabelText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
  packVisual: { alignItems: 'center', paddingVertical: Spacing.md, position: 'relative' },
  legendaryGlow: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.yellow, opacity: 0.15,
  },
  packName: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginBottom: 2 },
  packCards: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 8 },
  rarityBadge: {
    alignSelf: 'flex-start', borderRadius: Radius.full,
    paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, marginBottom: 8,
  },
  rarityText: { fontSize: 9, fontWeight: FontWeight.bold, letterSpacing: 0.5 },
  packPriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  packPrice: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.heavy },
  packCredits: { color: Colors.textSecondary, fontSize: FontSize.xs },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  stockBar: { flex: 1, height: 3, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' },
  stockFill: { height: '100%', borderRadius: 2 },
  stockText: { color: Colors.textTertiary, fontSize: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl,
    padding: Spacing.xl, paddingBottom: 44,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: Colors.border, alignSelf: 'center', marginBottom: Spacing.lg,
  },
  modalPackVisual: { alignItems: 'center', marginBottom: Spacing.md },
  modalPackName: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy, textAlign: 'center', marginBottom: 8 },
  modalPackDesc: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.lg },
  modalStats: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface2, borderRadius: Radius.lg, padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  modalStat: { flex: 1, alignItems: 'center' },
  modalStatDivider: { width: 1, height: 40, backgroundColor: Colors.border },
  modalStatValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  modalStatLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  modalOdds: { marginBottom: Spacing.lg },
  modalOddsTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: 10 },
  modalOddsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  modalOddsRarity: { color: Colors.textSecondary, fontSize: FontSize.sm },
  modalOddsPct: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
});
