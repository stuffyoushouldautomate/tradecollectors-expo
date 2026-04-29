import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { TCButton } from '../../components';

const MOCK_COLLECTORS = [
  { id: '1', name: 'Marcus Johnson', email: 'marcus@email.com', totalCards: 142, lastVisit: '2 days ago', totalDeals: 8 },
  { id: '2', name: 'Sarah Chen',     email: 'sarah@email.com',  totalCards: 87,  lastVisit: '1 week ago', totalDeals: 3 },
  { id: '3', name: 'David Torres',   email: 'david@email.com',  totalCards: 234, lastVisit: 'Today',       totalDeals: 14 },
  { id: '4', name: 'Emma Williams',  email: 'emma@email.com',   totalCards: 56,  lastVisit: '3 days ago',  totalDeals: 2 },
  { id: '5', name: 'James Park',     email: 'james@email.com',  totalCards: 189, lastVisit: 'Yesterday',   totalDeals: 6 },
];

export default function CollectorManagementScreen({ navigation }: any) {
  const [search, setSearch] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [created, setCreated] = useState(false);

  const filtered = MOCK_COLLECTORS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    if (!newName || !newEmail) return;
    setCreated(true);
    setTimeout(() => { setShowNewModal(false); setCreated(false); setNewName(''); setNewEmail(''); setNewPhone(''); }, 1500);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Collectors</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowNewModal(true)}>
          <Ionicons name="person-add" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textTertiary} />
          <TextInput style={styles.searchInput} placeholder="Search collectors..." placeholderTextColor={Colors.textTertiary} value={search} onChangeText={setSearch} />
        </View>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{MOCK_COLLECTORS.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>3</Text>
          <Text style={styles.statLabel}>Active Today</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>33</Text>
          <Text style={styles.statLabel}>Total Deals</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {filtered.map(collector => (
          <TouchableOpacity key={collector.id} style={styles.collectorCard} activeOpacity={0.8}>
            <View style={styles.collectorAvatar}>
              <Text style={styles.collectorAvatarText}>{collector.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.collectorName}>{collector.name}</Text>
              <Text style={styles.collectorEmail}>{collector.email}</Text>
              <View style={styles.collectorMeta}>
                <View style={styles.metaChip}>
                  <Ionicons name="layers-outline" size={11} color={Colors.textTertiary} />
                  <Text style={styles.metaChipText}>{collector.totalCards} cards</Text>
                </View>
                <View style={styles.metaChip}>
                  <Ionicons name="pricetag-outline" size={11} color={Colors.textTertiary} />
                  <Text style={styles.metaChipText}>{collector.totalDeals} deals</Text>
                </View>
                <View style={styles.metaChip}>
                  <Ionicons name="time-outline" size={11} color={Colors.textTertiary} />
                  <Text style={styles.metaChipText}>{collector.lastVisit}</Text>
                </View>
              </View>
            </View>
            <View style={styles.collectorActions}>
              <TouchableOpacity style={styles.actionBtn}>
                <Ionicons name="scan-outline" size={16} color={Colors.accent} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn}>
                <Ionicons name="chatbubble-outline" size={16} color={Colors.blue} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* New Collector Modal */}
      <Modal visible={showNewModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            {created ? (
              <View style={styles.successState}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark" size={32} color="#000" />
                </View>
                <Text style={styles.successTitle}>Account Created!</Text>
                <Text style={styles.successSub}>Collector has been added to your shop.</Text>
              </View>
            ) : (
              <>
                <Text style={styles.sheetTitle}>New Collector</Text>
                <Text style={styles.sheetSub}>Create a new collector account linked to your shop.</Text>
                <TextInput style={styles.input} placeholder="Full Name *" placeholderTextColor={Colors.textTertiary} value={newName} onChangeText={setNewName} />
                <TextInput style={[styles.input, { marginTop: 10 }]} placeholder="Email Address *" placeholderTextColor={Colors.textTertiary} value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" autoCapitalize="none" />
                <TextInput style={[styles.input, { marginTop: 10 }]} placeholder="Phone (optional)" placeholderTextColor={Colors.textTertiary} value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
                <View style={styles.infoBox}>
                  <Ionicons name="information-circle-outline" size={16} color={Colors.blue} />
                  <Text style={styles.infoText}>The collector will receive a welcome email with login instructions.</Text>
                </View>
                <TCButton title="Create Account" onPress={handleCreate} style={{ marginTop: 16 }} />
                <TCButton title="Cancel" onPress={() => setShowNewModal(false)} variant="ghost" style={{ marginTop: 8 }} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: 8, width: 40 },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  addBtn: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  searchRow: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface2, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.base },
  statsBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.lg, marginBottom: Spacing.md, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  collectorCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  collectorAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center' },
  collectorAvatarText: { color: Colors.accent, fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  collectorName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  collectorEmail: { color: Colors.textSecondary, fontSize: FontSize.xs, marginBottom: 4 },
  collectorMeta: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.surface2, borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 3 },
  metaChipText: { color: Colors.textTertiary, fontSize: 10 },
  collectorActions: { gap: 6 },
  actionBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl, padding: Spacing.xl, paddingBottom: 44 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: Spacing.lg },
  sheetTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: 4 },
  sheetSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginBottom: Spacing.md },
  input: { backgroundColor: Colors.surface2, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, color: Colors.textPrimary, fontSize: FontSize.base },
  infoBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: Colors.blue + '11', borderRadius: Radius.md, padding: Spacing.sm, marginTop: 12, borderWidth: 1, borderColor: Colors.blue + '30' },
  infoText: { flex: 1, color: Colors.textSecondary, fontSize: FontSize.xs, lineHeight: 16 },
  successState: { alignItems: 'center', paddingVertical: Spacing.xl, gap: 12 },
  successIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  successTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  successSub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center' },
});
