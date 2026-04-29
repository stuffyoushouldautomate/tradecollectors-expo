import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-gifted-charts';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCCard, FilterChip, SectionHeader, GradeBadge } from '../../components';
import { currentUser, sampleCards, sportBreakdown } from '../../data/mockData';

const { width } = Dimensions.get('window');

const SPORTS = ['All', 'Basketball', 'Football', 'Baseball', 'Pokemon', 'Other'];
const SORTS = ['Value ↓', 'Value ↑', 'Gain %', 'Recent'];

export default function PortfolioScreen({ navigation }: any) {
  const [selectedSport, setSelectedSport] = useState('All');
  const [selectedSort, setSelectedSort] = useState('Value ↓');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const filteredCards = sampleCards
    .filter(c => selectedSport === 'All' || c.sport === selectedSport)
    .sort((a, b) => {
      if (selectedSort === 'Value ↓') return b.currentValue - a.currentValue;
      if (selectedSort === 'Value ↑') return a.currentValue - b.currentValue;
      if (selectedSort === 'Gain %') return ((b.currentValue - b.purchasePrice) / b.purchasePrice) - ((a.currentValue - a.purchasePrice) / a.purchasePrice);
      return 0;
    });

  const pieData = sportBreakdown.map(s => ({ value: s.value, color: s.color, text: s.label }));
  const totalGain = sampleCards.reduce((sum, c) => sum + (c.currentValue - c.purchasePrice), 0);
  const totalCost = sampleCards.reduce((sum, c) => sum + c.purchasePrice, 0);
  const gainPct = ((totalGain / totalCost) * 100).toFixed(1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Portfolio</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('Scanner')}>
            <Ionicons name="add" size={22} color={Colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryRow}>
          <TCCard style={{ ...styles.summaryCard, flex: 2 } as any}>
            <Text style={styles.summaryLabel}>TOTAL VALUE</Text>
            <Text style={styles.summaryValue}>${currentUser.totalPortfolioValue.toLocaleString()}</Text>
            <Text style={{ color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginTop: 2 }}>
              ▲ ${totalGain.toLocaleString()} ({gainPct}%)
            </Text>
          </TCCard>
          <TCCard style={{ ...styles.summaryCard, flex: 1 } as any}>
            <Text style={styles.summaryLabel}>CARDS</Text>
            <Text style={styles.summaryValue}>{currentUser.totalCards}</Text>
          </TCCard>
        </View>

        {/* Pie Chart */}
        <TCCard style={styles.chartCard}>
          <Text style={styles.chartTitle}>By Sport</Text>
          <View style={styles.chartRow}>
            <PieChart
              data={pieData}
              donut
              radius={70}
              innerRadius={45}
              centerLabelComponent={() => (
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: Colors.textSecondary, fontSize: FontSize.xs }}>Total</Text>
                  <Text style={{ color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold }}>100%</Text>
                </View>
              )}
            />
            <View style={styles.legend}>
              {sportBreakdown.map(s => (
                <View key={s.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                  <Text style={styles.legendLabel}>{s.label}</Text>
                  <Text style={styles.legendValue}>{s.value}%</Text>
                </View>
              ))}
            </View>
          </View>
        </TCCard>

        {/* Filters */}
        <View style={styles.filtersSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8 }}>
              {SPORTS.map(s => (
                <FilterChip key={s} label={s} isSelected={selectedSport === s} onPress={() => setSelectedSport(s)} />
              ))}
            </View>
          </ScrollView>
          <View style={styles.sortRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8 }}>
                {SORTS.map(s => (
                  <FilterChip key={s} label={s} isSelected={selectedSort === s} onPress={() => setSelectedSort(s)} />
                ))}
              </View>
            </ScrollView>
            <TouchableOpacity
              style={styles.viewToggle}
              onPress={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
            >
              <Ionicons name={viewMode === 'grid' ? 'list' : 'grid'} size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Card List */}
        <View style={styles.cardList}>
          {filteredCards.map(card => {
            const gain = card.currentValue - card.purchasePrice;
            const gainPct = ((gain / card.purchasePrice) * 100).toFixed(1);
            const isUp = gain >= 0;
            return (
              <TouchableOpacity
                key={card.id}
                style={styles.cardRow}
                onPress={() => navigation.navigate('CardDetail', { card })}
                activeOpacity={0.8}
              >
                <View style={styles.cardRowImage}>
                  <Text style={{ fontSize: 24 }}>🃏</Text>
                </View>
                <View style={styles.cardRowInfo}>
                  <Text style={styles.cardRowName} numberOfLines={1}>{card.playerName}</Text>
                  <Text style={styles.cardRowSet} numberOfLines={1}>{card.year} {card.brand} {card.setName}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    {card.isGraded && card.grade && <GradeBadge grade={card.grade} company={card.gradeCompany} />}
                    <Text style={styles.cardRowSport}>{card.sport}</Text>
                  </View>
                </View>
                <View style={styles.cardRowValues}>
                  <Text style={styles.cardRowValue}>${card.currentValue.toLocaleString()}</Text>
                  <Text style={[styles.cardRowGain, { color: isUp ? Colors.accent : Colors.red }]}>
                    {isUp ? '▲' : '▼'} {Math.abs(Number(gainPct))}%
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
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
  addBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center',
  },
  summaryRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, gap: 10 },
  summaryCard: { padding: Spacing.md },
  summaryLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  summaryValue: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  chartCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, padding: Spacing.lg },
  chartTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  legend: { flex: 1, gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, color: Colors.textSecondary, fontSize: FontSize.sm },
  legendValue: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  filtersSection: { marginBottom: Spacing.md },
  sortRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  viewToggle: { paddingHorizontal: Spacing.md },
  cardList: { paddingHorizontal: Spacing.lg, gap: 8 },
  cardRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, gap: 12,
  },
  cardRowImage: {
    width: 56, height: 72, borderRadius: Radius.md,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
  },
  cardRowInfo: { flex: 1 },
  cardRowName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  cardRowSet: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  cardRowSport: { color: Colors.textTertiary, fontSize: FontSize.xs },
  cardRowValues: { alignItems: 'flex-end' },
  cardRowValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  cardRowGain: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginTop: 2 },
});
