import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-gifted-charts';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCCard, StatCard, SectionHeader, TCLogo, DealStatusBadge } from '../../components';
import { currentUser, sampleCards, sampleDeals, priceHistory, notifications } from '../../data/mockData';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }: any) {
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const chartData = priceHistory.map(p => ({ value: p.value, label: p.date }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Header */}
        <View style={styles.header}>
          <TCLogo size={28} />
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={24} color={Colors.textPrimary} />
              {unreadCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{unreadCount}</Text></View>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{currentUser.displayName[0]}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Portfolio Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <Text style={styles.heroLabel}>TOTAL PORTFOLIO VALUE</Text>
          <Text style={styles.heroValue}>${currentUser.totalPortfolioValue.toLocaleString()}</Text>
          <View style={styles.heroChange}>
            <Ionicons name="arrow-up" size={14} color={Colors.accent} />
            <Text style={styles.heroChangeText}>+$2,250 (9.9%) this month</Text>
          </View>

          {/* Mini Chart */}
          <View style={{ marginTop: Spacing.md, marginHorizontal: -Spacing.md }}>
            <LineChart
              data={chartData}
              width={width - Spacing.lg * 2}
              height={80}
              color={Colors.accent}
              thickness={2}
              startFillColor={Colors.accent}
              endFillColor={Colors.background}
              startOpacity={0.3}
              endOpacity={0}
              initialSpacing={0}
              noOfSections={0}
              yAxisColor="transparent"
              xAxisColor="transparent"
              hideDataPoints
              areaChart
              curved
              hideYAxisText
              hideRules
            />
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <StatCard label="Cards" value={currentUser.totalCards.toString()} style={{ marginRight: 8 }} />
          <StatCard label="Deals" value={currentUser.totalDeals.toString()} style={{ marginRight: 8 }} />
          <StatCard label="Credits" value={`$${currentUser.creditsBalance}`} change={0} />
        </View>

        {/* Active Offer Banner */}
        {sampleDeals.find(d => d.status === 'offer_sent') && (
          <TouchableOpacity
            style={styles.offerBanner}
            onPress={() => navigation.navigate('DealDetail', { deal: sampleDeals.find(d => d.status === 'offer_sent') })}
            activeOpacity={0.85}
          >
            <View style={styles.offerBannerLeft}>
              <View style={styles.offerDot} />
              <View>
                <Text style={styles.offerBannerTitle}>Offer Received!</Text>
                <Text style={styles.offerBannerSub}>Trade Oak Park • $18,200 for 2 cards</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.accent} />
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          {[
            { icon: 'scan-circle', label: 'Scan Card', screen: 'Scanner', color: Colors.accent },
            { icon: 'pricetag', label: 'Sell Cards', screen: 'SellSubmission', color: Colors.blue },
            { icon: 'cube', label: 'Packs', screen: 'MysteryPacks', color: Colors.yellow },
            { icon: 'bar-chart', label: 'Market', screen: 'Market', color: Colors.purple },
          ].map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.quickAction}
              onPress={() => navigation.navigate(action.screen)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color + '22' }]}>
                <Ionicons name={action.icon as any} size={26} color={action.color} />
              </View>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Top Cards */}
        <View style={styles.section}>
          <SectionHeader title="Top Cards" actionLabel="View All" onAction={() => navigation.navigate('Portfolio')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Spacing.lg }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 12 }}>
              {sampleCards.slice(0, 4).map(card => (
                <TouchableOpacity
                  key={card.id}
                  style={styles.cardTile}
                  onPress={() => navigation.navigate('CardDetail', { card })}
                  activeOpacity={0.85}
                >
                  <View style={styles.cardImagePlaceholder}>
                    <Text style={{ fontSize: 28 }}>🃏</Text>
                  </View>
                  <Text style={styles.cardTileName} numberOfLines={1}>{card.playerName}</Text>
                  <Text style={styles.cardTileValue}>${card.currentValue.toLocaleString()}</Text>
                  <Text style={[styles.cardTileChange, { color: card.currentValue > card.purchasePrice ? Colors.accent : Colors.red }]}>
                    {card.currentValue > card.purchasePrice ? '▲' : '▼'} {Math.abs(((card.currentValue - card.purchasePrice) / card.purchasePrice) * 100).toFixed(1)}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Recent Deals */}
        <View style={styles.section}>
          <SectionHeader title="Recent Deals" actionLabel="View All" onAction={() => navigation.navigate('Deals')} />
          {sampleDeals.slice(0, 2).map(deal => (
            <TouchableOpacity
              key={deal.id}
              style={styles.dealRow}
              onPress={() => navigation.navigate('DealDetail', { deal })}
              activeOpacity={0.8}
            >
              <View style={styles.dealRowLeft}>
                <View style={styles.dealIcon}>
                  <Ionicons name="pricetag" size={18} color={Colors.accent} />
                </View>
                <View>
                  <Text style={styles.dealRowTitle}>{deal.cards.length} card{deal.cards.length > 1 ? 's' : ''} • {deal.shopName}</Text>
                  <Text style={styles.dealRowSub}>Market value: ${deal.marketValue.toLocaleString()}</Text>
                </View>
              </View>
              <DealStatusBadge status={deal.status} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Market Ticker */}
        <View style={styles.section}>
          <SectionHeader title="Market Pulse" actionLabel="Full Market" onAction={() => navigation.navigate('Market')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Spacing.lg }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 10 }}>
              {[
                { label: 'Jordan Fleer PSA 9', value: '$18,500', change: 1.1 },
                { label: 'Wemby Prizm RC', value: '$320', change: 3.4 },
                { label: 'Mahomes PSA 10', value: '$4,500', change: -0.8 },
                { label: 'Charizard Holo PSA 8', value: '$2,100', change: 2.2 },
              ].map(item => (
                <TCCard key={item.label} style={styles.tickerCard}>
                  <Text style={styles.tickerLabel} numberOfLines={1}>{item.label}</Text>
                  <Text style={styles.tickerValue}>{item.value}</Text>
                  <Text style={{ color: item.change >= 0 ? Colors.accent : Colors.red, fontSize: FontSize.xs, fontWeight: FontWeight.semibold }}>
                    {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change)}%
                  </Text>
                </TCCard>
              ))}
            </View>
          </ScrollView>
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
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { position: 'relative', padding: 4 },
  badge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: Colors.red, borderRadius: 8, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: FontWeight.bold },
  avatarBtn: {},
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.accent + '33',
    borderWidth: 2, borderColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  heroCard: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg,
    overflow: 'hidden',
    ...Shadow.md,
  },
  heroGlow: {
    position: 'absolute', top: -60, right: -60,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: Colors.accent, opacity: 0.06,
  },
  heroLabel: {
    color: Colors.textSecondary, fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold, letterSpacing: 1, textTransform: 'uppercase',
    marginBottom: 6,
  },
  heroValue: {
    color: Colors.textPrimary, fontSize: 40,
    fontWeight: FontWeight.heavy, letterSpacing: -1,
  },
  heroChange: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  heroChangeText: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  statsRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md,
  },
  offerBanner: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.accent + '15',
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.accent + '40',
    padding: Spacing.md,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  offerBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  offerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.accent },
  offerBannerTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  offerBannerSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 2 },
  quickActions: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg, gap: 10,
  },
  quickAction: { flex: 1, alignItems: 'center', gap: 8 },
  quickActionIcon: {
    width: 56, height: 56, borderRadius: Radius.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium, textAlign: 'center' },
  section: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  cardTile: {
    width: 130, backgroundColor: Colors.surface,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.sm, ...Shadow.sm,
  },
  cardImagePlaceholder: {
    height: 90, backgroundColor: Colors.surface2,
    borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  cardTileName: { color: Colors.textPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginBottom: 2 },
  cardTileValue: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  cardTileChange: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginTop: 2 },
  dealRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, marginBottom: 8,
  },
  dealRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dealIcon: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center',
  },
  dealRowTitle: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  dealRowSub: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  tickerCard: { width: 140, padding: Spacing.sm },
  tickerLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 4 },
  tickerValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
