import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-gifted-charts';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCCard, GradeBadge, TCButton, SectionHeader } from '../../components';

const { width } = Dimensions.get('window');

const gradeData = [
  { grade: 'PSA 10', pop: 142, value: 42000 },
  { grade: 'PSA 9', pop: 3241, value: 18500 },
  { grade: 'PSA 8', pop: 5820, value: 8200 },
  { grade: 'PSA 7', pop: 4100, value: 3800 },
  { grade: 'PSA 6', pop: 2900, value: 1900 },
];

const recentSales = [
  { date: 'Mar 20', price: 18800, platform: 'eBay' },
  { date: 'Mar 18', price: 17500, platform: 'eBay' },
  { date: 'Mar 15', price: 19200, platform: 'eBay' },
  { date: 'Mar 10', price: 18100, platform: 'PWCC' },
  { date: 'Mar 5',  price: 17800, platform: 'eBay' },
];

const priceHistory = [
  { value: 14000, label: 'Oct' },
  { value: 15500, label: 'Nov' },
  { value: 16200, label: 'Dec' },
  { value: 17800, label: 'Jan' },
  { value: 18100, label: 'Feb' },
  { value: 18500, label: 'Mar' },
];

export default function CardDetailScreen({ navigation, route }: any) {
  const card = route?.params?.card || {
    playerName: 'Michael Jordan',
    cardTitle: '1986-87 Fleer #57 PSA 9',
    year: 1986, brand: 'Fleer', setName: 'Fleer Basketball',
    sport: 'Basketball', currentValue: 18500, purchasePrice: 12000,
    grade: '9', gradeCompany: 'PSA', isGraded: true, population: 3241,
  };

  const [activeTab, setActiveTab] = useState<'prices' | 'grades' | 'sales' | 'analysis'>('prices');
  const gain = card.currentValue - card.purchasePrice;
  const gainPct = ((gain / card.purchasePrice) * 100).toFixed(1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{card.playerName}</Text>
        <TouchableOpacity style={styles.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Card Hero */}
        <View style={styles.heroSection}>
          <View style={styles.cardImageLarge}>
            <Text style={{ fontSize: 64 }}>🃏</Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.playerName}>{card.playerName}</Text>
            <Text style={styles.cardSubtitle}>{card.year} {card.brand} {card.setName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
              {card.isGraded && card.grade && <GradeBadge grade={card.grade} company={card.gradeCompany} />}
              <View style={styles.sportBadge}>
                <Text style={styles.sportBadgeText}>{card.sport}</Text>
              </View>
              {card.population && (
                <Text style={styles.popText}>Pop: {card.population.toLocaleString()}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Value Summary */}
        <View style={styles.valueSummary}>
          <View style={styles.valueMain}>
            <Text style={styles.valueLabel}>CURRENT VALUE</Text>
            <Text style={styles.valueAmount}>${card.currentValue.toLocaleString()}</Text>
            <Text style={[styles.valueChange, { color: gain >= 0 ? Colors.accent : Colors.red }]}>
              {gain >= 0 ? '▲' : '▼'} ${Math.abs(gain).toLocaleString()} ({gainPct}%)
            </Text>
          </View>
          <View style={styles.valueDivider} />
          <View style={styles.valueSub}>
            <Text style={styles.valueLabel}>PAID</Text>
            <Text style={styles.valuePaid}>${card.purchasePrice.toLocaleString()}</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['prices', 'grades', 'sales', 'analysis'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === 'prices' && (
            <View>
              <Text style={styles.sectionTitle}>6-Month Price History</Text>
              <LineChart
                data={priceHistory}
                width={width - Spacing.lg * 2 - 32}
                height={160}
                color={Colors.accent}
                thickness={2.5}
                startFillColor={Colors.accent}
                endFillColor={Colors.background}
                startOpacity={0.25}
                endOpacity={0}
                initialSpacing={10}
                noOfSections={4}
                yAxisColor={Colors.border}
                xAxisColor={Colors.border}
                yAxisTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
                xAxisLabelTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
                hideDataPoints={false}
                dataPointsColor={Colors.accent}
                dataPointsRadius={4}
                areaChart
                curved
                rulesColor={Colors.border}
                rulesType="solid"
              />
            </View>
          )}

          {activeTab === 'grades' && (
            <View style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Grade Breakdown</Text>
              {gradeData.map(g => (
                <View key={g.grade} style={styles.gradeRow}>
                  <GradeBadge grade={g.grade.split(' ')[1]} company="PSA" />
                  <View style={styles.gradeBar}>
                    <View style={[styles.gradeBarFill, { width: `${(g.pop / 5820) * 100}%` }]} />
                  </View>
                  <Text style={styles.gradePopText}>Pop: {g.pop.toLocaleString()}</Text>
                  <Text style={styles.gradeValueText}>${g.value.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'sales' && (
            <View style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Recent eBay Sales</Text>
              {recentSales.map((sale, i) => (
                <View key={i} style={styles.saleRow}>
                  <View>
                    <Text style={styles.saleDate}>{sale.date}</Text>
                    <Text style={styles.salePlatform}>{sale.platform}</Text>
                  </View>
                  <Text style={styles.salePrice}>${sale.price.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'analysis' && (
            <View style={{ gap: 12 }}>
              <Text style={styles.sectionTitle}>AI Analysis</Text>
              <TCCard style={styles.aiCard}>
                <View style={styles.aiHeader}>
                  <Ionicons name="sparkles" size={18} color={Colors.accent} />
                  <Text style={styles.aiTitle}>Market Assessment</Text>
                </View>
                <Text style={styles.aiBody}>
                  This 1986-87 Fleer Michael Jordan PSA 9 is one of the most iconic rookie cards in the hobby. With a population of 3,241 PSA 9s and only 142 PSA 10s, the 9 grade represents the sweet spot for collectors. Current market momentum is bullish with recent sales trending upward.
                </Text>
              </TCCard>
              <TCCard style={styles.aiCard}>
                <View style={styles.aiHeader}>
                  <Ionicons name="trending-up" size={18} color={Colors.blue} />
                  <Text style={styles.aiTitle}>Price Prediction</Text>
                </View>
                <Text style={styles.aiBody}>
                  Based on 90-day sales data and market trends, this card is projected to appreciate 8–12% over the next 6 months. The NBA All-Star weekend and playoff season typically drive demand for Jordan cards.
                </Text>
              </TCCard>
              <TCCard style={styles.aiCard}>
                <View style={styles.aiHeader}>
                  <Ionicons name="shield-checkmark" size={18} color={Colors.green} />
                  <Text style={styles.aiTitle}>Sell Recommendation</Text>
                </View>
                <Text style={styles.aiBody}>
                  Hold. Current offer from Trade Oak Park ($18,200) is 98.4% of market value — a strong offer. Consider holding until post-playoffs for maximum return.
                </Text>
              </TCCard>
            </View>
          )}
        </View>

      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TCButton
          title="Get Offer"
          onPress={() => navigation.navigate('SellSubmission')}
          style={{ flex: 1 }}
        />
        <TCButton
          title="Add to Deal"
          onPress={() => {}}
          variant="secondary"
          style={{ flex: 1 }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  nav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8 },
  navTitle: { flex: 1, textAlign: 'center', color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  moreBtn: { padding: 8 },
  heroSection: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.lg,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  cardImageLarge: {
    width: 100, height: 130, borderRadius: Radius.lg,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border, ...Shadow.md,
  },
  heroInfo: { flex: 1 },
  playerName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  cardSubtitle: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 4 },
  sportBadge: {
    backgroundColor: Colors.surface3, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  sportBadgeText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  popText: { color: Colors.textTertiary, fontSize: FontSize.xs },
  valueSummary: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  valueMain: { flex: 2 },
  valueDivider: { width: 1, height: 50, backgroundColor: Colors.border, marginHorizontal: Spacing.md },
  valueSub: { flex: 1 },
  valueLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  valueAmount: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  valueChange: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginTop: 2 },
  valuePaid: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  tabs: {
    flexDirection: 'row', marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface2, borderRadius: Radius.md, padding: 4,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: Radius.sm },
  tabActive: { backgroundColor: Colors.surface3 },
  tabText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  tabContent: { paddingHorizontal: Spacing.lg },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gradeBar: { flex: 1, height: 6, backgroundColor: Colors.surface3, borderRadius: 3, overflow: 'hidden' },
  gradeBarFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: 3 },
  gradePopText: { color: Colors.textSecondary, fontSize: FontSize.xs, width: 80 },
  gradeValueText: { color: Colors.textPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, width: 70, textAlign: 'right' },
  saleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  saleDate: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  salePlatform: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  salePrice: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  aiCard: { padding: Spacing.md },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  aiBody: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  bottomActions: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12,
    paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md,
    backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border,
  },
});
