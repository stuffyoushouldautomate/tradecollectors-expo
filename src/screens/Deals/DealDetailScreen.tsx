import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { DealStatusBadge, TCButton, GradeBadge, TCCard } from '../../components';
import { sampleDeals, TradingCard } from '../../data/mockData';

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Same-Day Cash', icon: 'cash', desc: 'Pick up at any partner shop today', color: Colors.accent },
  { id: 'store_credit', label: 'Store Credit', icon: 'storefront', desc: '10% bonus on store credit', color: Colors.blue },
  { id: 'app_credit', label: 'App Credits', icon: 'wallet', desc: 'Use in-app or at any shop', color: Colors.purple },
];

export default function DealDetailScreen({ navigation, route }: any) {
  const deal = route?.params?.deal || sampleDeals[0];
  const [selectedPayment, setSelectedPayment] = useState('cash');
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const offerPct = deal.offerAmount ? ((deal.offerAmount / deal.marketValue) * 100).toFixed(0) : null;

  const handleAccept = () => {
    setShowAcceptModal(false);
    setAccepted(true);
  };

  if (accepted) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color="#000" />
          </View>
          <Text style={styles.successTitle}>Deal Accepted!</Text>
          <Text style={styles.successSub}>
            Your {selectedPayment === 'cash' ? 'same-day cash' : selectedPayment === 'store_credit' ? 'store credit' : 'app credits'} will be ready at {deal.shopName}.
          </Text>
          <TCButton title="Back to Deals" onPress={() => navigation.navigate('Deals')} style={{ marginTop: Spacing.xl, width: '100%' }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Deal Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Status + Shop */}
        <View style={styles.statusRow}>
          <DealStatusBadge status={deal.status} />
          <Text style={styles.shopName}>{deal.shopName}</Text>
        </View>

        {/* Offer Card */}
        {deal.offerAmount && (
          <View style={styles.offerCard}>
            <View style={styles.offerGlow} />
            <Text style={styles.offerLabel}>OFFER AMOUNT</Text>
            <Text style={styles.offerAmount}>${deal.offerAmount.toLocaleString()}</Text>
            <View style={styles.offerMeta}>
              <View style={styles.offerPctBadge}>
                <Text style={styles.offerPctText}>{offerPct}% of market value</Text>
              </View>
              <Text style={styles.offerMarket}>Market: ${deal.marketValue.toLocaleString()}</Text>
            </View>
          </View>
        )}

        {/* Cards in Deal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cards in This Deal ({deal.cards.length})</Text>
          {deal.cards.map((card: TradingCard) => (
            <View key={card.id} style={styles.cardRow}>
              <View style={styles.cardRowImage}>
                <Text style={{ fontSize: 22 }}>🃏</Text>
              </View>
              <View style={styles.cardRowInfo}>
                <Text style={styles.cardRowName}>{card.playerName}</Text>
                <Text style={styles.cardRowSet}>{card.year} {card.brand} · {card.sport}</Text>
                {card.isGraded && card.grade && (
                  <View style={{ marginTop: 4 }}>
                    <GradeBadge grade={card.grade} company={card.gradeCompany} />
                  </View>
                )}
              </View>
              <Text style={styles.cardRowValue}>${card.currentValue.toLocaleString()}</Text>
            </View>
          ))}
        </View>

        {/* Payment Method Selection */}
        {deal.status === 'offer_sent' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Payment Method</Text>
            {PAYMENT_METHODS.map(pm => (
              <TouchableOpacity
                key={pm.id}
                style={[styles.paymentRow, selectedPayment === pm.id && styles.paymentRowSelected]}
                onPress={() => setSelectedPayment(pm.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.paymentIcon, { backgroundColor: pm.color + '22' }]}>
                  <Ionicons name={pm.icon as any} size={22} color={pm.color} />
                </View>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentLabel}>{pm.label}</Text>
                  <Text style={styles.paymentDesc}>{pm.desc}</Text>
                </View>
                <View style={[styles.paymentRadio, selectedPayment === pm.id && styles.paymentRadioSelected]}>
                  {selectedPayment === pm.id && <View style={styles.paymentRadioInner} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deal Timeline</Text>
          {[
            { label: 'Submitted', date: deal.submittedAt, done: true },
            { label: 'Under Review', date: '', done: ['reviewing', 'offer_sent', 'accepted', 'completed'].includes(deal.status) },
            { label: 'Offer Sent', date: '', done: ['offer_sent', 'accepted', 'completed'].includes(deal.status) },
            { label: 'Completed', date: '', done: deal.status === 'completed' },
          ].map((step, i) => (
            <View key={step.label} style={styles.timelineRow}>
              <View style={[styles.timelineDot, step.done && styles.timelineDotDone]} />
              {i < 3 && <View style={[styles.timelineLine, step.done && styles.timelineLineDone]} />}
              <Text style={[styles.timelineLabel, step.done && styles.timelineLabelDone]}>{step.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      {deal.status === 'offer_sent' && (
        <View style={styles.bottomActions}>
          <TCButton
            title={`Accept — $${deal.offerAmount?.toLocaleString()}`}
            onPress={() => setShowAcceptModal(true)}
            style={{ flex: 1 }}
          />
          <TCButton title="Decline" onPress={() => navigation.goBack()} variant="ghost" style={{ flex: 1 }} />
        </View>
      )}

      {/* Accept Confirmation Modal */}
      <Modal visible={showAcceptModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Confirm Acceptance</Text>
            <Text style={styles.modalBody}>
              You're accepting ${deal.offerAmount?.toLocaleString()} via{' '}
              {PAYMENT_METHODS.find(p => p.id === selectedPayment)?.label} from {deal.shopName}.
            </Text>
            <TCButton title="Confirm & Accept" onPress={handleAccept} style={{ marginBottom: 12 }} />
            <TCButton title="Cancel" onPress={() => setShowAcceptModal(false)} variant="ghost" />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  nav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8, width: 40 },
  navTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  statusRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.md,
  },
  shopName: { color: Colors.textSecondary, fontSize: FontSize.sm },
  offerCard: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.accent + '40',
    padding: Spacing.lg, overflow: 'hidden',
  },
  offerGlow: {
    position: 'absolute', top: -40, right: -40,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: Colors.accent, opacity: 0.08,
  },
  offerLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  offerAmount: { color: Colors.accent, fontSize: 44, fontWeight: FontWeight.heavy, letterSpacing: -1 },
  offerMeta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  offerPctBadge: { backgroundColor: Colors.accent + '22', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  offerPctText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  offerMarket: { color: Colors.textSecondary, fontSize: FontSize.sm },
  section: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  cardRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: 8,
  },
  cardRowImage: {
    width: 48, height: 62, borderRadius: Radius.md,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
  },
  cardRowInfo: { flex: 1 },
  cardRowName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  cardRowSet: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  cardRowValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  paymentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: 8,
  },
  paymentRowSelected: { borderColor: Colors.accent, backgroundColor: Colors.accent + '08' },
  paymentIcon: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  paymentInfo: { flex: 1 },
  paymentLabel: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  paymentDesc: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  paymentRadio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  paymentRadioSelected: { borderColor: Colors.accent },
  paymentRadioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.accent },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  timelineDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.surface3, borderWidth: 2, borderColor: Colors.border, marginTop: 2 },
  timelineDotDone: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  timelineLine: { position: 'absolute', left: 6, top: 16, width: 2, height: 24, backgroundColor: Colors.border },
  timelineLineDone: { backgroundColor: Colors.accent },
  timelineLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  timelineLabelDone: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  bottomActions: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12,
    paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md,
    backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  successContainer: { alignItems: 'center', paddingHorizontal: Spacing.xl },
  successIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg, shadowColor: Colors.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20,
  },
  successTitle: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.heavy, marginBottom: Spacing.md },
  successSub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', lineHeight: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    padding: Spacing.xl, paddingBottom: 40,
  },
  modalTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: Spacing.md },
  modalBody: { color: Colors.textSecondary, fontSize: FontSize.base, lineHeight: 24, marginBottom: Spacing.lg },
});
