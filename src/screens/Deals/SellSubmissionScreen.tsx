import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { TCButton, GradeBadge } from '../../components';
import { sampleCards } from '../../data/mockData';

const STEPS = ['Select Cards', 'Preferences', 'Review'];

export default function SellSubmissionScreen({ navigation }: any) {
  const [step, setStep] = useState(0);
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [paymentPref, setPaymentPref] = useState('cash');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleCard = (id: string) => {
    setSelectedCards(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const selectedCardObjects = sampleCards.filter(c => selectedCards.includes(c.id));
  const totalValue = selectedCardObjects.reduce((sum, c) => sum + c.currentValue, 0);

  const handleSubmit = () => setSubmitted(true);

  if (submitted) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color="#000" />
          </View>
          <Text style={styles.successTitle}>Deal Submitted!</Text>
          <Text style={styles.successSub}>
            Our team will review your {selectedCards.length} card{selectedCards.length > 1 ? 's' : ''} and send you an offer within 24 hours.
          </Text>
          <TCButton title="View My Deals" onPress={() => navigation.navigate('Deals')} style={{ marginTop: Spacing.xl, width: '100%' }} />
          <TCButton title="Submit More Cards" onPress={() => { setSubmitted(false); setStep(0); setSelectedCards([]); }} variant="ghost" style={{ marginTop: 12, width: '100%' }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 0 ? setStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sell Cards</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepItem}>
            <View style={[styles.stepDot, i <= step && styles.stepDotActive]}>
              {i < step ? (
                <Ionicons name="checkmark" size={14} color="#000" />
              ) : (
                <Text style={[styles.stepNum, i === step && styles.stepNumActive]}>{i + 1}</Text>
              )}
            </View>
            <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]}>{s}</Text>
            {i < STEPS.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineDone]} />}
          </View>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Step 0: Select Cards */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Which cards do you want to sell?</Text>
            <Text style={styles.stepSub}>Select from your portfolio. We'll send offers based on current market values.</Text>
            {sampleCards.map(card => {
              const isSelected = selectedCards.includes(card.id);
              return (
                <TouchableOpacity
                  key={card.id}
                  style={[styles.cardSelectRow, isSelected && styles.cardSelectRowActive]}
                  onPress={() => toggleCard(card.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardSelectImage}>
                    <Text style={{ fontSize: 22 }}>🃏</Text>
                  </View>
                  <View style={styles.cardSelectInfo}>
                    <Text style={styles.cardSelectName}>{card.playerName}</Text>
                    <Text style={styles.cardSelectSet}>{card.year} {card.brand}</Text>
                    {card.isGraded && card.grade && <GradeBadge grade={card.grade} company={card.gradeCompany} />}
                  </View>
                  <View style={styles.cardSelectRight}>
                    <Text style={styles.cardSelectValue}>${card.currentValue.toLocaleString()}</Text>
                    <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                      {isSelected && <Ionicons name="checkmark" size={14} color="#000" />}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Step 1: Preferences */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Payment Preference</Text>
            <Text style={styles.stepSub}>How would you like to receive payment if your deal is accepted?</Text>
            {[
              { id: 'cash', label: 'Same-Day Cash', icon: 'cash', desc: 'Pick up at any partner shop today', color: Colors.accent },
              { id: 'store_credit', label: 'Store Credit', icon: 'storefront', desc: '10% bonus on store credit', color: Colors.blue },
              { id: 'app_credit', label: 'App Credits', icon: 'wallet', desc: 'Use in-app or at any shop', color: Colors.purple },
            ].map(pm => (
              <TouchableOpacity
                key={pm.id}
                style={[styles.paymentRow, paymentPref === pm.id && styles.paymentRowSelected]}
                onPress={() => setPaymentPref(pm.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.paymentIcon, { backgroundColor: pm.color + '22' }]}>
                  <Ionicons name={pm.icon as any} size={22} color={pm.color} />
                </View>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentLabel}>{pm.label}</Text>
                  <Text style={styles.paymentDesc}>{pm.desc}</Text>
                </View>
                <View style={[styles.radio, paymentPref === pm.id && styles.radioSelected]}>
                  {paymentPref === pm.id && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            ))}

            <Text style={[styles.stepTitle, { marginTop: Spacing.lg }]}>Notes (Optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Any special notes about your cards..."
              placeholderTextColor={Colors.textTertiary}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
            />
          </View>
        )}

        {/* Step 2: Review */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review Your Submission</Text>
            <View style={styles.reviewCard}>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Cards Selected</Text>
                <Text style={styles.reviewValue}>{selectedCards.length}</Text>
              </View>
              <View style={styles.reviewDivider} />
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Total Market Value</Text>
                <Text style={styles.reviewValue}>${totalValue.toLocaleString()}</Text>
              </View>
              <View style={styles.reviewDivider} />
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Payment Method</Text>
                <Text style={styles.reviewValue}>
                  {{ cash: 'Same-Day Cash', store_credit: 'Store Credit', app_credit: 'App Credits' }[paymentPref]}
                </Text>
              </View>
              {notes.length > 0 && (
                <>
                  <View style={styles.reviewDivider} />
                  <View>
                    <Text style={styles.reviewLabel}>Notes</Text>
                    <Text style={[styles.reviewValue, { marginTop: 4, fontSize: FontSize.sm }]}>{notes}</Text>
                  </View>
                </>
              )}
            </View>

            <View style={styles.cardReviewList}>
              {selectedCardObjects.map(card => (
                <View key={card.id} style={styles.cardReviewRow}>
                  <Text style={styles.cardReviewName}>{card.playerName}</Text>
                  <Text style={styles.cardReviewValue}>${card.currentValue.toLocaleString()}</Text>
                </View>
              ))}
            </View>

            <View style={styles.disclaimer}>
              <Ionicons name="information-circle" size={16} color={Colors.textTertiary} />
              <Text style={styles.disclaimerText}>
                Offers are typically sent within 24 hours. Final prices may vary based on card condition and current market.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.bottomAction}>
        {step < 2 ? (
          <TCButton
            title={step === 0 ? `Continue with ${selectedCards.length} card${selectedCards.length !== 1 ? 's' : ''}` : 'Review Submission'}
            onPress={() => setStep(step + 1)}
            disabled={step === 0 && selectedCards.length === 0}
          />
        ) : (
          <TCButton title="Submit for Offers" onPress={handleSubmit} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8, width: 40 },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  stepIndicator: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: 0,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepDot: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.surface3, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  stepDotActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  stepNum: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  stepNumActive: { color: '#000' },
  stepLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginLeft: 6, marginRight: 6 },
  stepLabelActive: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  stepLine: { width: 32, height: 1, backgroundColor: Colors.border },
  stepLineDone: { backgroundColor: Colors.accent },
  stepContent: { padding: Spacing.lg },
  stepTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: 8 },
  stepSub: { color: Colors.textSecondary, fontSize: FontSize.base, lineHeight: 22, marginBottom: Spacing.lg },
  cardSelectRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: 8,
  },
  cardSelectRowActive: { borderColor: Colors.accent, backgroundColor: Colors.accent + '08' },
  cardSelectImage: {
    width: 48, height: 62, borderRadius: Radius.md,
    backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
  },
  cardSelectInfo: { flex: 1, gap: 4 },
  cardSelectName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  cardSelectSet: { color: Colors.textSecondary, fontSize: FontSize.xs },
  cardSelectRight: { alignItems: 'flex-end', gap: 8 },
  cardSelectValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  checkbox: {
    width: 24, height: 24, borderRadius: 6,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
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
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: Colors.accent },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.accent },
  notesInput: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, color: Colors.textPrimary,
    fontSize: FontSize.base, minHeight: 100, textAlignVertical: 'top', marginTop: 8,
  },
  reviewCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, marginBottom: Spacing.md,
  },
  reviewRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  reviewDivider: { height: 1, backgroundColor: Colors.border },
  reviewLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  reviewValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  cardReviewList: { gap: 6, marginBottom: Spacing.md },
  cardReviewRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface2, borderRadius: Radius.md, padding: Spacing.sm,
  },
  cardReviewName: { color: Colors.textSecondary, fontSize: FontSize.sm },
  cardReviewValue: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  disclaimer: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: Colors.surface2, borderRadius: Radius.md, padding: Spacing.md,
  },
  disclaimerText: { flex: 1, color: Colors.textTertiary, fontSize: FontSize.xs, lineHeight: 18 },
  bottomAction: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md,
    backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  successContainer: { alignItems: 'center', paddingHorizontal: Spacing.xl },
  successIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  successTitle: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.heavy, marginBottom: Spacing.md },
  successSub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', lineHeight: 24 },
});
