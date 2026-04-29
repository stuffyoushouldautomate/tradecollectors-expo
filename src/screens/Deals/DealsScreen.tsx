import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { FilterChip, DealStatusBadge, TCButton } from '../../components';
import { sampleDeals, Deal } from '../../data/mockData';

const STATUS_FILTERS = ['All', 'Active', 'Completed'];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d} days ago`;
}

export default function DealsScreen({ navigation }: any) {
  const [filter, setFilter] = useState('All');

  const filteredDeals = sampleDeals.filter(d => {
    if (filter === 'Active') return !['completed', 'declined'].includes(d.status);
    if (filter === 'Completed') return ['completed', 'declined'].includes(d.status);
    return true;
  });

  const activeDeals = sampleDeals.filter(d => !['completed', 'declined'].includes(d.status));
  const totalOffered = sampleDeals.reduce((sum, d) => sum + (d.offerAmount || 0), 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Deals</Text>
        <TCButton title="+ New Deal" onPress={() => navigation.navigate('SellSubmission')} size="sm" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Summary Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeDeals.length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={styles.statValue}>{sampleDeals.length}</Text>
            <Text style={styles.statLabel}>Total Deals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>${totalOffered.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Offered</Text>
          </View>
        </View>

        {/* Active Offer Highlight */}
        {activeDeals.find(d => d.status === 'offer_sent') && (
          <TouchableOpacity
            style={styles.offerHighlight}
            onPress={() => navigation.navigate('DealDetail', { deal: activeDeals.find(d => d.status === 'offer_sent') })}
            activeOpacity={0.85}
          >
            <View style={styles.offerHighlightLeft}>
              <View style={styles.pulseDot} />
              <View>
                <Text style={styles.offerHighlightTitle}>Offer Waiting for Response</Text>
                <Text style={styles.offerHighlightSub}>
                  Trade Oak Park • ${activeDeals.find(d => d.status === 'offer_sent')?.offerAmount?.toLocaleString()}
                </Text>
              </View>
            </View>
            <View style={styles.offerHighlightAction}>
              <Text style={styles.offerHighlightActionText}>Review</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
            </View>
          </TouchableOpacity>
        )}

        {/* Filters */}
        <View style={styles.filtersRow}>
          {STATUS_FILTERS.map(f => (
            <FilterChip key={f} label={f} isSelected={filter === f} onPress={() => setFilter(f)} />
          ))}
        </View>

        {/* Deal List */}
        <View style={styles.dealList}>
          {filteredDeals.map(deal => (
            <TouchableOpacity
              key={deal.id}
              style={styles.dealCard}
              onPress={() => navigation.navigate('DealDetail', { deal })}
              activeOpacity={0.85}
            >
              {/* Top Row */}
              <View style={styles.dealCardTop}>
                <View style={styles.dealCardLeft}>
                  <View style={styles.dealIconBox}>
                    <Ionicons name="pricetag" size={20} color={Colors.accent} />
                  </View>
                  <View>
                    <Text style={styles.dealCardTitle}>
                      {deal.cards.length} card{deal.cards.length > 1 ? 's' : ''} · {deal.shopName}
                    </Text>
                    <Text style={styles.dealCardDate}>{timeAgo(deal.submittedAt)}</Text>
                  </View>
                </View>
                <DealStatusBadge status={deal.status} />
              </View>

              {/* Cards Preview */}
              <View style={styles.dealCardPreview}>
                {deal.cards.slice(0, 3).map((card, i) => (
                  <View key={card.id} style={[styles.cardThumb, { marginLeft: i > 0 ? -12 : 0, zIndex: 3 - i }]}>
                    <Text style={{ fontSize: 16 }}>🃏</Text>
                  </View>
                ))}
                <Text style={styles.dealCardNames} numberOfLines={1}>
                  {deal.cards.map(c => c.playerName).join(', ')}
                </Text>
              </View>

              {/* Value Row */}
              <View style={styles.dealCardValues}>
                <View>
                  <Text style={styles.dealValueLabel}>Market Value</Text>
                  <Text style={styles.dealValueAmount}>${deal.marketValue.toLocaleString()}</Text>
                </View>
                {deal.offerAmount && (
                  <View style={styles.dealOfferBox}>
                    <Text style={styles.dealOfferLabel}>Offer</Text>
                    <Text style={styles.dealOfferAmount}>${deal.offerAmount.toLocaleString()}</Text>
                    <Text style={styles.dealOfferPct}>
                      {((deal.offerAmount / deal.marketValue) * 100).toFixed(0)}% of market
                    </Text>
                  </View>
                )}
              </View>

              {/* CTA if offer pending */}
              {deal.status === 'offer_sent' && (
                <View style={styles.dealCTA}>
                  <TCButton title="Accept Offer" onPress={() => navigation.navigate('DealDetail', { deal })} size="sm" style={{ flex: 1 }} />
                  <TCButton title="Decline" onPress={() => {}} variant="ghost" size="sm" style={{ flex: 1 }} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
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
  statsRow: {
    flexDirection: 'row', marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
  },
  statCard: { flex: 1, padding: Spacing.md, alignItems: 'center' },
  statCardMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: Colors.border },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  offerHighlight: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.accent + '15', borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.accent + '40',
    padding: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  offerHighlightLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.accent },
  offerHighlightTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  offerHighlightSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 2 },
  offerHighlightAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  offerHighlightActionText: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  filtersRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, gap: 8,
  },
  dealList: { paddingHorizontal: Spacing.lg, gap: 12 },
  dealCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, gap: 12, ...Shadow.sm,
  },
  dealCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dealCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dealIconBox: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center',
  },
  dealCardTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  dealCardDate: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  dealCardPreview: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardThumb: {
    width: 36, height: 46, borderRadius: 6,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  dealCardNames: { flex: 1, color: Colors.textSecondary, fontSize: FontSize.xs },
  dealCardValues: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10,
  },
  dealValueLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 2 },
  dealValueAmount: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  dealOfferBox: { alignItems: 'flex-end' },
  dealOfferLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 2 },
  dealOfferAmount: { color: Colors.accent, fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  dealOfferPct: { color: Colors.textSecondary, fontSize: FontSize.xs },
  dealCTA: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10 },
});
