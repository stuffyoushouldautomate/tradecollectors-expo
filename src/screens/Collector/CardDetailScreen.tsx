/**
 * CardDetailScreen.tsx
 *
 * Loads a card from Supabase by ID and displays:
 *  - AI identification (OpenAI GPT-4o)
 *  - eBay sold listings
 *  - PSA population data
 *  - Grade price estimates
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Dimensions, ActivityIndicator, Image, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCCard, GradeBadge, TCButton } from '../../components';
import { fetchCard, CardIdentification, EbaySaleRecord, PSAPopulationData, GradePriceEstimate } from '../../services/cardAnalysisService';

const { width } = Dimensions.get('window');

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function formatCurrency(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
  return `$${value.toLocaleString()}`;
}

function relativeDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 30) return `${diff}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function CardDetailScreen({ navigation, route }: any) {
  const cardId: string | undefined = route?.params?.cardId;
  const passedCard = route?.params?.card;

  const [loading, setLoading] = useState(!!cardId);
  const [cardRow, setCardRow] = useState<any>(passedCard ?? null);
  const [activeTab, setActiveTab] = useState<'analysis' | 'ebay' | 'psa' | 'grades'>('analysis');

  // Parsed analysis data
  const [identification, setIdentification] = useState<CardIdentification | null>(null);
  const [ebaySales, setEbaySales] = useState<EbaySaleRecord[]>([]);
  const [psaData, setPsaData] = useState<PSAPopulationData | null>(null);
  const [gradeEstimates, setGradeEstimates] = useState<GradePriceEstimate[]>([]);

  useEffect(() => {
    if (cardId) {
      loadCard(cardId);
    } else if (passedCard) {
      parseCardData(passedCard);
    }
  }, [cardId]);

  async function loadCard(id: string) {
    setLoading(true);
    try {
      const row = await fetchCard(id);
      if (row) {
        setCardRow(row);
        parseCardData(row);
      }
    } catch (err) {
      console.warn('Failed to load card:', err);
    } finally {
      setLoading(false);
    }
  }

  function parseCardData(row: any) {
    // Parse AI analysis
    if (row.ai_analysis) {
      const ident = typeof row.ai_analysis === 'string'
        ? JSON.parse(row.ai_analysis)
        : row.ai_analysis;
      setIdentification(ident);
    }

    // Parse eBay sales
    if (row.ebay_sales) {
      const sales = typeof row.ebay_sales === 'string'
        ? JSON.parse(row.ebay_sales)
        : row.ebay_sales;
      setEbaySales(Array.isArray(sales) ? sales : []);
    }

    // Parse PSA population
    if (row.psa_population) {
      const psa = typeof row.psa_population === 'string'
        ? JSON.parse(row.psa_population)
        : row.psa_population;
      setPsaData(psa);
    }

    // Parse grade estimates
    if (row.estimated_grades) {
      const grades = typeof row.estimated_grades === 'string'
        ? JSON.parse(row.estimated_grades)
        : row.estimated_grades;
      setGradeEstimates(Array.isArray(grades) ? grades : []);
    }
  }

  const isAnalyzing = cardRow?.analysis_status === 'analyzing';
  const estimatedValue = (cardRow?.estimated_market_value_cents ?? 0) / 100;

  // ─────────────────────────────────────────────
  // Loading state
  // ─────────────────────────────────────────────

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.nav}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Loading...</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Loading card data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const displayName = identification?.playerName ?? cardRow?.name ?? 'Card';
  const displayTitle = identification?.aiTitle ?? cardRow?.name ?? 'Trading Card';

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{displayName}</Text>
        <TouchableOpacity style={styles.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Analyzing Banner */}
        {isAnalyzing && (
          <View style={styles.analyzingBanner}>
            <ActivityIndicator size="small" color={Colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.analyzingBannerTitle}>Analyzing your card...</Text>
              <Text style={styles.analyzingBannerSub}>OpenAI · eBay · PSA data in progress</Text>
            </View>
          </View>
        )}

        {/* Card Hero */}
        <View style={styles.heroSection}>
          <View style={styles.cardImageLarge}>
            {cardRow?.front_image_url ? (
              <Image source={{ uri: cardRow.front_image_url }} style={styles.cardImage} />
            ) : (
              <Text style={{ fontSize: 48 }}>🃏</Text>
            )}
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.playerName}>{displayName}</Text>
            <Text style={styles.cardSubtitle} numberOfLines={2}>{displayTitle}</Text>
            <View style={styles.badgeRow}>
              {identification?.gradeEstimate && (
                <GradeBadge grade={identification.gradeEstimate} company="Est." />
              )}
              {identification?.sport && (
                <View style={styles.sportBadge}>
                  <Text style={styles.sportBadgeText}>{identification.sport}</Text>
                </View>
              )}
              {identification?.parallel && (
                <View style={[styles.sportBadge, { backgroundColor: Colors.accent + '22' }]}>
                  <Text style={[styles.sportBadgeText, { color: Colors.accent }]}>
                    {identification.parallel}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Value Summary */}
        {estimatedValue > 0 && (
          <View style={styles.valueSummary}>
            <View style={styles.valueMain}>
              <Text style={styles.valueLabel}>EST. MARKET VALUE</Text>
              <Text style={styles.valueAmount}>{formatCurrency(estimatedValue)}</Text>
              <Text style={styles.valueSource}>Based on live eBay data</Text>
            </View>
            {identification?.gradeEstimate && (
              <>
                <View style={styles.valueDivider} />
                <View style={styles.valueSub}>
                  <Text style={styles.valueLabel}>GRADE EST.</Text>
                  <Text style={styles.valuePaid}>PSA {identification.gradeEstimate}</Text>
                </View>
              </>
            )}
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['analysis', 'ebay', 'psa', 'grades'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'analysis' ? 'AI' : tab === 'ebay' ? 'eBay' : tab === 'psa' ? 'PSA' : 'Grades'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>

          {/* ── AI Analysis Tab ── */}
          {activeTab === 'analysis' && (
            <View style={{ gap: 12 }}>
              {identification ? (
                <>
                  <TCCard style={styles.aiCard}>
                    <View style={styles.aiHeader}>
                      <Ionicons name="sparkles" size={18} color={Colors.accent} />
                      <Text style={styles.aiTitle}>AI Identification</Text>
                      <Text style={styles.aiSource}>GPT-4o Vision</Text>
                    </View>
                    <Text style={styles.aiCardTitle}>{identification.aiTitle}</Text>
                    {identification.description ? (
                      <Text style={styles.aiBody}>{identification.description}</Text>
                    ) : null}
                  </TCCard>

                  <TCCard style={styles.aiCard}>
                    <View style={styles.aiHeader}>
                      <Ionicons name="information-circle" size={18} color={Colors.blue} />
                      <Text style={styles.aiTitle}>Card Details</Text>
                    </View>
                    <View style={styles.detailGrid}>
                      <DetailRow label="Player" value={identification.playerName} />
                      <DetailRow label="Year" value={identification.year} />
                      <DetailRow label="Brand" value={identification.brand} />
                      <DetailRow label="Set" value={identification.setName} />
                      {identification.cardNumber && <DetailRow label="Card #" value={identification.cardNumber} />}
                      {identification.parallel && <DetailRow label="Parallel" value={identification.parallel} />}
                      {identification.serialNumber && <DetailRow label="Serial" value={identification.serialNumber} />}
                      {identification.printRun && <DetailRow label="Print Run" value={`/${identification.printRun}`} />}
                    </View>
                  </TCCard>

                  {identification.conditionNotes ? (
                    <TCCard style={styles.aiCard}>
                      <View style={styles.aiHeader}>
                        <Ionicons name="eye" size={18} color={Colors.orange} />
                        <Text style={styles.aiTitle}>Condition Notes</Text>
                      </View>
                      <Text style={styles.aiBody}>{identification.conditionNotes}</Text>
                      <View style={styles.gradeEstRow}>
                        <Text style={styles.gradeEstLabel}>Grade Estimate:</Text>
                        <Text style={styles.gradeEstValue}>PSA {identification.gradeEstimate}</Text>
                      </View>
                    </TCCard>
                  ) : null}

                  {identification.notableFeatures?.length > 0 && (
                    <TCCard style={styles.aiCard}>
                      <View style={styles.aiHeader}>
                        <Ionicons name="star" size={18} color={Colors.accent} />
                        <Text style={styles.aiTitle}>Notable Features</Text>
                      </View>
                      {identification.notableFeatures.map((f, i) => (
                        <View key={i} style={styles.featureRow}>
                          <Ionicons name="checkmark-circle" size={14} color={Colors.accent} />
                          <Text style={styles.featureText}>{f}</Text>
                        </View>
                      ))}
                    </TCCard>
                  )}
                </>
              ) : isAnalyzing ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color={Colors.accent} />
                  <Text style={styles.emptyText}>AI analysis in progress...</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="sparkles-outline" size={40} color={Colors.textTertiary} />
                  <Text style={styles.emptyText}>No analysis data yet</Text>
                </View>
              )}
            </View>
          )}

          {/* ── eBay Sales Tab ── */}
          {activeTab === 'ebay' && (
            <View style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>
                Recent eBay Sales {ebaySales.length > 0 ? `(${ebaySales.length})` : ''}
              </Text>
              {ebaySales.length > 0 ? (
                ebaySales.slice(0, 20).map((sale, i) => (
                  <TouchableOpacity
                    key={sale.id ?? i}
                    style={styles.saleRow}
                    onPress={() => sale.viewURL ? Linking.openURL(sale.viewURL) : null}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.saleTitle} numberOfLines={2}>{sale.title}</Text>
                      <View style={styles.saleMetaRow}>
                        {sale.grade && (
                          <View style={styles.gradePill}>
                            <Text style={styles.gradePillText}>{sale.grade}</Text>
                          </View>
                        )}
                        <Text style={styles.saleDate}>{relativeDate(sale.saleDate)}</Text>
                        <Text style={styles.salePlatform}>{sale.platform}</Text>
                      </View>
                    </View>
                    <Text style={styles.salePrice}>{formatCurrency(sale.price)}</Text>
                  </TouchableOpacity>
                ))
              ) : isAnalyzing ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color={Colors.accent} />
                  <Text style={styles.emptyText}>Fetching eBay data...</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="pricetag-outline" size={40} color={Colors.textTertiary} />
                  <Text style={styles.emptyText}>No eBay sales data</Text>
                </View>
              )}
            </View>
          )}

          {/* ── PSA Population Tab ── */}
          {activeTab === 'psa' && (
            <View style={{ gap: 12 }}>
              <Text style={styles.sectionTitle}>PSA Population Report</Text>
              {psaData ? (
                <>
                  <View style={styles.psaSummaryRow}>
                    <PSAStat label="Total Pop" value={psaData.total.toLocaleString()} />
                    <PSAStat label="PSA 10" value={psaData.psa10Count.toLocaleString()} highlight />
                    <PSAStat label="PSA 9" value={psaData.psa9Count.toLocaleString()} />
                  </View>
                  <TCCard style={styles.aiCard}>
                    <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>By Grade</Text>
                    {Object.entries(psaData.byGrade)
                      .sort(([a], [b]) => {
                        const numA = parseFloat(a.replace('PSA ', ''));
                        const numB = parseFloat(b.replace('PSA ', ''));
                        return numB - numA;
                      })
                      .map(([grade, count]) => {
                        const maxCount = Math.max(...Object.values(psaData.byGrade));
                        const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
                        return (
                          <View key={grade} style={styles.gradeRow}>
                            <Text style={styles.gradeLabel}>{grade}</Text>
                            <View style={styles.gradeBar}>
                              <View style={[styles.gradeBarFill, { width: `${pct}%` as any }]} />
                            </View>
                            <Text style={styles.gradeCount}>{count.toLocaleString()}</Text>
                          </View>
                        );
                      })}
                  </TCCard>
                </>
              ) : isAnalyzing ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color={Colors.accent} />
                  <Text style={styles.emptyText}>Fetching PSA data...</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="bar-chart-outline" size={40} color={Colors.textTertiary} />
                  <Text style={styles.emptyText}>No PSA population data</Text>
                </View>
              )}
            </View>
          )}

          {/* ── Grade Estimates Tab ── */}
          {activeTab === 'grades' && (
            <View style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Grade Price Estimates</Text>
              {gradeEstimates.length > 0 ? (
                <>
                  <View style={styles.gradeTableHeader}>
                    <Text style={[styles.gradeTableCell, { flex: 1.2 }]}>Grade</Text>
                    <Text style={[styles.gradeTableCell, { flex: 1, textAlign: 'right' }]}>Avg Price</Text>
                    <Text style={[styles.gradeTableCell, { flex: 1.5, textAlign: 'right' }]}>Range</Text>
                    <Text style={[styles.gradeTableCell, { flex: 0.8, textAlign: 'right' }]}>Sales</Text>
                  </View>
                  {gradeEstimates
                    .sort((a, b) => {
                      const numA = parseFloat(a.grade.replace('PSA ', ''));
                      const numB = parseFloat(b.grade.replace('PSA ', ''));
                      return numB - numA;
                    })
                    .map(est => (
                      <TCCard key={est.grade} style={styles.gradeEstCard}>
                        <View style={styles.gradeEstRow2}>
                          <Text style={[styles.gradeEstGrade, { flex: 1.2 }]}>{est.grade}</Text>
                          <Text style={[styles.gradeEstAvg, { flex: 1, textAlign: 'right' }]}>
                            {formatCurrency(est.averagePrice)}
                          </Text>
                          <Text style={[styles.gradeEstRange, { flex: 1.5, textAlign: 'right' }]}>
                            {formatCurrency(est.minPrice)}–{formatCurrency(est.maxPrice)}
                          </Text>
                          <Text style={[styles.gradeEstCount, { flex: 0.8, textAlign: 'right' }]}>
                            {est.sampleCount}
                          </Text>
                        </View>
                      </TCCard>
                    ))}
                </>
              ) : isAnalyzing ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color={Colors.accent} />
                  <Text style={styles.emptyText}>Computing grade estimates...</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="stats-chart-outline" size={40} color={Colors.textTertiary} />
                  <Text style={styles.emptyText}>No grade estimate data</Text>
                </View>
              )}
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

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.border },
  label: { color: Colors.textSecondary, fontSize: FontSize.sm },
  value: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium, flex: 1, textAlign: 'right' },
});

function PSAStat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={psaStatStyles.container}>
      <Text style={[psaStatStyles.value, highlight && { color: Colors.accent }]}>{value}</Text>
      <Text style={psaStatStyles.label}>{label}</Text>
    </View>
  );
}

const psaStatStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  value: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  label: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
});

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: Colors.textSecondary, fontSize: FontSize.base },
  nav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8 },
  navTitle: { flex: 1, textAlign: 'center', color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  moreBtn: { padding: 8 },
  analyzingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.accent + '15',
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.accent + '40',
    padding: Spacing.md,
  },
  analyzingBannerTitle: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  analyzingBannerSub: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  heroSection: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.lg,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  cardImageLarge: {
    width: 100, height: 130, borderRadius: Radius.lg,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadow.md,
  },
  cardImage: { width: 100, height: 130, borderRadius: Radius.lg },
  heroInfo: { flex: 1 },
  playerName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  cardSubtitle: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 4, lineHeight: 18 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  sportBadge: {
    backgroundColor: Colors.surface3, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  sportBadgeText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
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
  valueSource: { color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 2 },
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
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.sm },
  aiCard: { padding: Spacing.md },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold, flex: 1 },
  aiSource: { color: Colors.textTertiary, fontSize: FontSize.xs },
  aiCardTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 6 },
  aiBody: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  detailGrid: { gap: 0 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  featureText: { color: Colors.textSecondary, fontSize: FontSize.sm, flex: 1 },
  gradeEstRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  gradeEstLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  gradeEstValue: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  saleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  saleTitle: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: 4 },
  saleMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gradePill: { backgroundColor: Colors.accent + '22', borderRadius: Radius.full, paddingHorizontal: 6, paddingVertical: 2 },
  gradePillText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  saleDate: { color: Colors.textTertiary, fontSize: FontSize.xs },
  salePlatform: { color: Colors.textTertiary, fontSize: FontSize.xs },
  salePrice: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  psaSummaryRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  gradeLabel: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold, width: 60 },
  gradeBar: { flex: 1, height: 6, backgroundColor: Colors.surface3, borderRadius: 3, overflow: 'hidden' },
  gradeBarFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: 3 },
  gradeCount: { color: Colors.textSecondary, fontSize: FontSize.xs, width: 50, textAlign: 'right' },
  gradeTableHeader: { flexDirection: 'row', paddingHorizontal: Spacing.sm, marginBottom: 4 },
  gradeTableCell: { color: Colors.textTertiary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, textTransform: 'uppercase' },
  gradeEstCard: { padding: Spacing.sm },
  gradeEstRow2: { flexDirection: 'row', alignItems: 'center' },
  gradeEstGrade: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  gradeEstAvg: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  gradeEstRange: { color: Colors.textSecondary, fontSize: FontSize.xs },
  gradeEstCount: { color: Colors.textTertiary, fontSize: FontSize.xs },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { color: Colors.textTertiary, fontSize: FontSize.base },
  bottomActions: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12,
    paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md,
    backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border,
  },
});
