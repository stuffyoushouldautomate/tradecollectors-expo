import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';

const { width } = Dimensions.get('window');

const MOCK_HISTORY = [
  {
    id: '1', packName: 'NBA Legends Pack', openedAt: '2026-03-20', cardCount: 5,
    totalValue: 142, paid: 24.99, roi: 468,
    cards: ['LeBron James RC', 'Kobe Bryant', 'Michael Jordan', 'Magic Johnson', 'Larry Bird'],
    hit: 'LeBron James RC',
  },
  {
    id: '2', packName: 'Baseball Rookie Pack', openedAt: '2026-03-15', cardCount: 5,
    totalValue: 38, paid: 14.99, roi: 153,
    cards: ['Mike Trout', 'Shohei Ohtani', 'Ronald Acuña Jr.', 'Juan Soto', 'Julio Rodriguez'],
    hit: null,
  },
  {
    id: '3', packName: 'NFL MVP Pack', openedAt: '2026-03-10', cardCount: 5,
    totalValue: 89, paid: 19.99, roi: 345,
    cards: ['Patrick Mahomes', 'Josh Allen', 'Lamar Jackson', 'Justin Jefferson', 'Tyreek Hill'],
    hit: 'Patrick Mahomes',
  },
];

export default function PackHistoryScreen({ navigation }: any) {
  const totalSpent = MOCK_HISTORY.reduce((s, h) => s + h.paid, 0);
  const totalValue = MOCK_HISTORY.reduce((s, h) => s + h.totalValue, 0);
  const totalROI = ((totalValue - totalSpent) / totalSpent * 100).toFixed(0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pack History</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ROI Summary */}
        <View style={styles.roiCard}>
          <View style={styles.roiItem}>
            <Text style={styles.roiValue}>${totalSpent.toFixed(0)}</Text>
            <Text style={styles.roiLabel}>Spent</Text>
          </View>
          <View style={styles.roiDivider} />
          <View style={styles.roiItem}>
            <Text style={styles.roiValue}>${totalValue}</Text>
            <Text style={styles.roiLabel}>Value</Text>
          </View>
          <View style={styles.roiDivider} />
          <View style={styles.roiItem}>
            <Text style={[styles.roiValue, { color: Colors.accent }]}>+{totalROI}%</Text>
            <Text style={styles.roiLabel}>ROI</Text>
          </View>
        </View>

        {/* History List */}
        <View style={styles.historyList}>
          {MOCK_HISTORY.map(entry => (
            <View key={entry.id} style={styles.historyCard}>
              <View style={styles.historyCardHeader}>
                <Text style={{ fontSize: 32 }}>📦</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyPackName}>{entry.packName}</Text>
                  <Text style={styles.historyDate}>
                    {new Date(entry.openedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
                <View style={styles.historyROI}>
                  <Text style={[styles.historyROIValue, { color: entry.totalValue > entry.paid ? Colors.accent : Colors.red }]}>
                    {entry.totalValue > entry.paid ? '+' : ''}{((entry.totalValue - entry.paid) / entry.paid * 100).toFixed(0)}%
                  </Text>
                  <Text style={styles.historyROILabel}>ROI</Text>
                </View>
              </View>

              {entry.hit && (
                <View style={styles.hitBanner}>
                  <Ionicons name="flame" size={14} color={Colors.orange} />
                  <Text style={styles.hitText}>HIT: {entry.hit}</Text>
                </View>
              )}

              <View style={styles.historyStats}>
                <View style={styles.historyStat}>
                  <Text style={styles.historyStatValue}>{entry.cardCount}</Text>
                  <Text style={styles.historyStatLabel}>Cards</Text>
                </View>
                <View style={styles.historyStatDivider} />
                <View style={styles.historyStat}>
                  <Text style={styles.historyStatValue}>${entry.paid}</Text>
                  <Text style={styles.historyStatLabel}>Paid</Text>
                </View>
                <View style={styles.historyStatDivider} />
                <View style={styles.historyStat}>
                  <Text style={styles.historyStatValue}>${entry.totalValue}</Text>
                  <Text style={styles.historyStatLabel}>Value</Text>
                </View>
              </View>

              <View style={styles.cardChips}>
                {entry.cards.slice(0, 3).map((c, i) => (
                  <View key={i} style={styles.cardChip}>
                    <Text style={styles.cardChipText} numberOfLines={1}>{c}</Text>
                  </View>
                ))}
                {entry.cards.length > 3 && (
                  <View style={[styles.cardChip, { backgroundColor: Colors.surface3 }]}>
                    <Text style={styles.cardChipText}>+{entry.cards.length - 3}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  backBtn: { padding: 8, width: 40 },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  roiCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  roiItem: { flex: 1, alignItems: 'center' },
  roiDivider: { width: 1, height: 40, backgroundColor: Colors.border },
  roiValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  roiLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  historyList: { paddingHorizontal: Spacing.lg, gap: 12 },
  historyCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  historyCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  historyPackName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  historyDate: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  historyROI: { alignItems: 'center' },
  historyROIValue: { fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  historyROILabel: { color: Colors.textSecondary, fontSize: FontSize.xs },
  hitBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.orange + '22', borderRadius: Radius.md, paddingHorizontal: Spacing.sm, paddingVertical: 6, marginBottom: 10, borderWidth: 1, borderColor: Colors.orange + '40' },
  hitText: { color: Colors.orange, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  historyStats: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface2, borderRadius: Radius.lg, padding: Spacing.sm, marginBottom: 10 },
  historyStat: { flex: 1, alignItems: 'center' },
  historyStatDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  historyStatValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  historyStatLabel: { color: Colors.textSecondary, fontSize: 10, marginTop: 2 },
  cardChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cardChip: { backgroundColor: Colors.surface2, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: Colors.border, maxWidth: 120 },
  cardChipText: { color: Colors.textSecondary, fontSize: 10 },
});
