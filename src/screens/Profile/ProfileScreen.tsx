import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { currentUser } from '../../data/mockData';

type MenuItem = { icon: string; label: string; color: string; highlight?: boolean; toggle?: boolean; value?: string; };
type MenuSection = { title: string; items: MenuItem[]; };
const MENU_SECTIONS: MenuSection[] = [
  {
    title: 'Account',
    items: [
      { icon: 'person-outline', label: 'Edit Profile', color: Colors.blue },
      { icon: 'wallet-outline', label: 'Payment Methods', color: Colors.accent },
      { icon: 'shield-checkmark-outline', label: 'Verification', color: Colors.green },
      { icon: 'star-outline', label: 'Upgrade to Pro', color: Colors.yellow, highlight: true },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: 'notifications-outline', label: 'Notifications', color: Colors.purple },
      { icon: 'moon-outline', label: 'Dark Mode', color: Colors.textSecondary, toggle: true },
      { icon: 'language-outline', label: 'Language', color: Colors.blue, value: 'English' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: 'help-circle-outline', label: 'Help Center', color: Colors.textSecondary },
      { icon: 'chatbubble-outline', label: 'Contact Support', color: Colors.textSecondary },
      { icon: 'document-text-outline', label: 'Terms & Privacy', color: Colors.textSecondary },
    ],
  },
];

export default function ProfileScreen({ navigation }: any) {
  const gain = currentUser.totalPortfolioValue - 32000;
  const gainPct = ((gain / 32000) * 100).toFixed(1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
            <Ionicons name="settings-outline" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{currentUser.displayName.charAt(0)}</Text>
            </View>
            <View style={styles.tierBadge}>
              <Text style={styles.tierBadgeText}>
                {currentUser.tier === 'Pro' || currentUser.tier === 'Shop Partner' ? '◆' : currentUser.tier === 'Premium' ? '★' : '●'}
              </Text>
            </View>
          </View>
          <Text style={styles.displayName}>{currentUser.displayName}</Text>
          <Text style={styles.username}>@{currentUser.username}</Text>
          <View style={styles.tierPill}>
            <Text style={styles.tierPillText}>{currentUser.tier.toUpperCase()} MEMBER</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{currentUser.totalCards}</Text>
            <Text style={styles.statLabel}>Cards</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>${currentUser.totalPortfolioValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Portfolio</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Colors.accent }]}>+{gainPct}%</Text>
            <Text style={styles.statLabel}>All-Time Gain</Text>
          </View>
        </View>

        {/* Credits */}
        <View style={styles.creditsCard}>
          <View style={styles.creditsLeft}>
            <Ionicons name="wallet" size={24} color={Colors.accent} />
            <View>
              <Text style={styles.creditsLabel}>TC Credits</Text>
              <Text style={styles.creditsValue}>{currentUser.creditsBalance.toLocaleString()} credits</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.creditsAddBtn}>
            <Text style={styles.creditsAddText}>Add Credits</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map(section => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuItem, i < section.items.length - 1 && styles.menuItemBorder, item.highlight === true && styles.menuItemHighlight]}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuIcon, { backgroundColor: item.color + '22' }]}>
                    <Ionicons name={item.icon as any} size={20} color={item.color} />
                  </View>
                  <Text style={[styles.menuLabel, item.highlight === true && styles.menuLabelHighlight]}>{item.label}</Text>
                  {item.toggle === true ? (
                    <Switch value={true} onValueChange={() => {}} trackColor={{ false: Colors.surface3, true: Colors.accent }} thumbColor="#fff" />
                  ) : item.value != null ? (
                    <Text style={styles.menuValue}>{item.value}</Text>
                  ) : (
                    <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutBtn}>
          <Ionicons name="log-out-outline" size={20} color={Colors.red} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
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
  settingsBtn: { padding: 8 },
  profileCard: {
    alignItems: 'center', paddingVertical: Spacing.xl,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
  },
  avatarContainer: { position: 'relative', marginBottom: Spacing.md },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12,
  },
  avatarText: { color: '#000', fontSize: 32, fontWeight: FontWeight.heavy },
  tierBadge: {
    position: 'absolute', bottom: -2, right: -2,
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.surface,
  },
  tierBadgeText: { color: '#000', fontSize: 12, fontWeight: FontWeight.bold },
  displayName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: 4 },
  username: { color: Colors.textSecondary, fontSize: FontSize.base, marginBottom: 12 },
  tierPill: {
    backgroundColor: Colors.accent + '22', borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 5,
    borderWidth: 1, borderColor: Colors.accent + '40',
  },
  tierPillText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.border },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  creditsCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.accent + '30', padding: Spacing.md,
  },
  creditsLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  creditsLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 2 },
  creditsValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  creditsAddBtn: {
    backgroundColor: Colors.accent, borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  creditsAddText: { color: '#000', fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  menuSection: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md },
  menuSectionTitle: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  menuCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: Spacing.md },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuItemHighlight: { backgroundColor: Colors.accent + '08' },
  menuIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.base },
  menuLabelHighlight: { color: Colors.accent, fontWeight: FontWeight.semibold },
  menuValue: { color: Colors.textSecondary, fontSize: FontSize.sm },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.xl,
    padding: Spacing.md, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.red + '40',
  },
  signOutText: { color: Colors.red, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
});
