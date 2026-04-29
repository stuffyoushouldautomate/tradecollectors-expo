import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';

const { width } = Dimensions.get('window');

const MOCK_VENDORS = [
  { id: '1', name: 'Vintage Cards Co.', table: 'A1', status: 'checked_in', paid: true, specialty: 'Vintage Baseball' },
  { id: '2', name: 'Modern Hits', table: 'A2', status: 'checked_in', paid: true, specialty: 'Modern Sports' },
  { id: '3', name: 'Graded Gems', table: 'B1', status: 'confirmed', paid: true, specialty: 'PSA/BGS Graded' },
  { id: '4', name: 'Pokemon Palace', table: 'B2', status: 'confirmed', paid: false, specialty: 'Pokemon' },
  { id: '5', name: 'Sports Vault', table: 'C1', status: 'pending', paid: false, specialty: 'All Sports' },
  { id: '6', name: 'The Card Cellar', table: 'C2', status: 'pending', paid: true, specialty: 'Basketball' },
];

const STATUS_CONFIG: Record<string, { color: string; label: string; icon: string }> = {
  checked_in: { color: Colors.accent, label: 'Checked In', icon: 'checkmark-circle' },
  confirmed:  { color: Colors.blue,   label: 'Confirmed',  icon: 'checkmark-circle-outline' },
  pending:    { color: Colors.yellow, label: 'Pending',    icon: 'time-outline' },
};

export default function ShowManagerDashboardScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<'overview' | 'vendors' | 'tools'>('overview');
  const [vendorFilter, setVendorFilter] = useState('All');

  const checkedIn = MOCK_VENDORS.filter(v => v.status === 'checked_in').length;
  const confirmed = MOCK_VENDORS.filter(v => v.status === 'confirmed').length;
  const pending = MOCK_VENDORS.filter(v => v.status === 'pending').length;
  const paid = MOCK_VENDORS.filter(v => v.paid).length;

  const filteredVendors = vendorFilter === 'All' ? MOCK_VENDORS
    : MOCK_VENDORS.filter(v => v.status === vendorFilter.toLowerCase().replace(' ', '_'));

  const renderOverview = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Show Header */}
      <LinearGradient colors={['#0A0A2A', '#0A0A1A']} style={styles.showHeader}>
        <View style={styles.showHeaderTop}>
          <View>
            <Text style={styles.showHeaderLabel}>UPCOMING SHOW</Text>
            <Text style={styles.showHeaderName}>Trade Collectors Card Show</Text>
            <Text style={styles.showHeaderDate}>April 12, 2026 · 9AM – 5PM</Text>
          </View>
          <View style={styles.daysLeft}>
            <Text style={styles.daysLeftNum}>18</Text>
            <Text style={styles.daysLeftLabel}>days</Text>
          </View>
        </View>
        <View style={styles.showHeaderLocation}>
          <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.showHeaderLocationText}>Oak Park River Forest High School, Oak Park, IL</Text>
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsGrid}>
        {[
          { icon: 'storefront-outline', label: 'Total Vendors', value: MOCK_VENDORS.length.toString(), color: Colors.blue },
          { icon: 'checkmark-circle-outline', label: 'Checked In', value: checkedIn.toString(), color: Colors.accent },
          { icon: 'cash-outline', label: 'Paid', value: `${paid}/${MOCK_VENDORS.length}`, color: Colors.green },
          { icon: 'time-outline', label: 'Pending', value: pending.toString(), color: Colors.yellow },
        ].map(stat => (
          <View key={stat.label} style={[styles.statCard, { borderColor: stat.color + '30' }]}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '22' }]}>
              <Ionicons name={stat.icon as any} size={20} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Check-In Progress */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Check-In Progress</Text>
          <Text style={styles.progressPct}>{Math.round((checkedIn / MOCK_VENDORS.length) * 100)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(checkedIn / MOCK_VENDORS.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressSub}>{checkedIn} of {MOCK_VENDORS.length} vendors checked in</Text>
      </View>

      {/* Recent Activity */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
      </View>
      {[
        { text: 'Vintage Cards Co. checked in at Table A1', time: '10m ago', icon: 'checkmark-circle', color: Colors.accent },
        { text: 'Modern Hits confirmed attendance', time: '1h ago', icon: 'person-add', color: Colors.blue },
        { text: 'Pokemon Palace payment received', time: '2h ago', icon: 'cash', color: Colors.green },
        { text: 'Sports Vault registration submitted', time: '3h ago', icon: 'storefront', color: Colors.yellow },
      ].map((item, i) => (
        <View key={i} style={styles.activityRow}>
          <View style={[styles.activityIcon, { backgroundColor: item.color + '22' }]}>
            <Ionicons name={item.icon as any} size={16} color={item.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.activityText}>{item.text}</Text>
            <Text style={styles.activityTime}>{item.time}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderVendors = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
        <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8, paddingVertical: Spacing.sm }}>
          {['All', 'Checked In', 'Confirmed', 'Pending'].map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, vendorFilter === f && styles.filterChipActive]}
              onPress={() => setVendorFilter(f)}
            >
              <Text style={[styles.filterChipText, vendorFilter === f && styles.filterChipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {filteredVendors.map(vendor => {
        const statusCfg = STATUS_CONFIG[vendor.status];
        return (
          <View key={vendor.id} style={styles.vendorRow}>
            <View style={styles.vendorTable}>
              <Text style={styles.vendorTableText}>{vendor.table}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.vendorName}>{vendor.name}</Text>
              <Text style={styles.vendorSpecialty}>{vendor.specialty}</Text>
            </View>
            <View style={styles.vendorRight}>
              <View style={[styles.vendorStatusBadge, { backgroundColor: statusCfg.color + '22', borderColor: statusCfg.color + '40' }]}>
                <Ionicons name={statusCfg.icon as any} size={12} color={statusCfg.color} />
                <Text style={[styles.vendorStatusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
              </View>
              {!vendor.paid && (
                <View style={[styles.vendorStatusBadge, { backgroundColor: Colors.red + '22', borderColor: Colors.red + '40' }]}>
                  <Text style={[styles.vendorStatusText, { color: Colors.red }]}>Unpaid</Text>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

  const renderTools = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100, gap: 12 }}>
      {[
        { icon: 'megaphone-outline', label: 'Broadcast Message', desc: 'Send a message to all vendors', color: Colors.blue },
        { icon: 'qr-code-outline', label: 'Check-In Scanner', desc: 'Scan vendor QR codes for check-in', color: Colors.accent },
        { icon: 'map-outline', label: 'Floor Map', desc: 'View and manage table assignments', color: Colors.purple },
        { icon: 'document-text-outline', label: 'Export Vendor List', desc: 'Download CSV of all vendors', color: Colors.textSecondary },
        { icon: 'stats-chart-outline', label: 'Show Analytics', desc: 'View attendance and sales data', color: Colors.yellow },
        { icon: 'cash-outline', label: 'Payment Tracker', desc: 'Track vendor table fee payments', color: Colors.green },
      ].map(tool => (
        <TouchableOpacity key={tool.label} style={styles.toolCard} activeOpacity={0.8}>
          <View style={[styles.toolIcon, { backgroundColor: tool.color + '22' }]}>
            <Ionicons name={tool.icon as any} size={24} color={tool.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.toolLabel}>{tool.label}</Text>
            <Text style={styles.toolDesc}>{tool.desc}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {(['overview', 'vendors', 'tools'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Ionicons
              name={{ overview: 'grid-outline', vendors: 'storefront-outline', tools: 'construct-outline' }[tab] as any}
              size={18}
              color={activeTab === tab ? Colors.accent : Colors.textSecondary}
            />
            <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'vendors' && renderVendors()}
      {activeTab === 'tools' && renderTools()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.accent },
  tabLabel: { color: Colors.textSecondary, fontSize: 10, fontWeight: FontWeight.medium },
  tabLabelActive: { color: Colors.accent, fontWeight: FontWeight.bold },
  showHeader: { padding: Spacing.lg, marginBottom: Spacing.md },
  showHeaderTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  showHeaderLabel: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1, marginBottom: 4 },
  showHeaderName: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: 4 },
  showHeaderDate: { color: Colors.textSecondary, fontSize: FontSize.sm },
  daysLeft: { alignItems: 'center', backgroundColor: Colors.accent + '22', borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.accent + '40' },
  daysLeftNum: { color: Colors.accent, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  daysLeftLabel: { color: Colors.accent, fontSize: FontSize.xs },
  showHeaderLocation: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  showHeaderLocationText: { color: Colors.textSecondary, fontSize: FontSize.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: 10, marginBottom: Spacing.md },
  statCard: { width: (width - Spacing.lg * 2 - 10) / 2, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.md, gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs },
  progressCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  progressTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  progressPct: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  progressBar: { height: 8, backgroundColor: Colors.surface3, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: 4 },
  progressSub: { color: Colors.textSecondary, fontSize: FontSize.xs },
  sectionHeader: { paddingHorizontal: Spacing.lg, marginBottom: 8 },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  activityIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  activityText: { color: Colors.textPrimary, fontSize: FontSize.sm, lineHeight: 18 },
  activityTime: { color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 2 },
  filtersScroll: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surface2, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  filterChipText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  filterChipTextActive: { color: '#000', fontWeight: FontWeight.bold },
  vendorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  vendorTable: { width: 40, height: 40, borderRadius: 10, backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  vendorTableText: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  vendorName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  vendorSpecialty: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  vendorRight: { alignItems: 'flex-end', gap: 4 },
  vendorStatusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1 },
  vendorStatusText: { fontSize: 10, fontWeight: FontWeight.bold },
  toolCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  toolIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  toolLabel: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold, marginBottom: 2 },
  toolDesc: { color: Colors.textSecondary, fontSize: FontSize.xs },
});
