import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Modal, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { TCButton } from '../../components';

const { width } = Dimensions.get('window');

// Price group config
const PRICE_GROUPS = [
  { id: 'under2',   label: 'Under $2',   min: 0,   max: 2,   color: '#6B7280', bg: '#6B728022' },
  { id: 'two',      label: '$2',          min: 2,   max: 4,   color: '#3B82F6', bg: '#3B82F622' },
  { id: 'four',     label: '$4',          min: 4,   max: 6,   color: '#06B6D4', bg: '#06B6D422' },
  { id: 'six',      label: '$6',          min: 6,   max: 10,  color: '#10B981', bg: '#10B98122' },
  { id: 'ten',      label: '$10',         min: 10,  max: 25,  color: '#F59E0B', bg: '#F59E0B22' },
  { id: 'twentyfive', label: '$25',       min: 25,  max: 50,  color: '#EF4444', bg: '#EF444422' },
  { id: 'fifty',    label: '$50+',        min: 50,  max: Infinity, color: '#8B5CF6', bg: '#8B5CF622' },
];

type ScannedCard = {
  id: string;
  playerName: string;
  year: string;
  brand: string;
  price: number;
  priceGroup: string;
  status: 'analyzing' | 'priced';
};

type Collector = {
  id: string;
  name: string;
  email: string;
  totalCards: number;
  isNew?: boolean;
};

const MOCK_COLLECTORS: Collector[] = [
  { id: '1', name: 'Marcus Johnson', email: 'marcus@email.com', totalCards: 142 },
  { id: '2', name: 'Sarah Chen', email: 'sarah@email.com', totalCards: 87 },
  { id: '3', name: 'David Torres', email: 'david@email.com', totalCards: 234 },
  { id: '4', name: 'Emma Williams', email: 'emma@email.com', totalCards: 56 },
];

function getPriceGroup(price: number) {
  return PRICE_GROUPS.find(g => price >= g.min && price < g.max) || PRICE_GROUPS[0];
}

function StatCard({ icon, label, value, color, sub }: any) {
  return (
    <View style={[styles.statCard, { borderColor: color + '30' }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sub && <Text style={styles.statSub}>{sub}</Text>}
    </View>
  );
}

export default function ShopManagerDashboardScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'comp' | 'collectors' | 'messages'>('dashboard');
  const [scannedCards, setScannedCards] = useState<ScannedCard[]>([]);
  const [selectedCollector, setSelectedCollector] = useState<Collector | null>(null);
  const [showCollectorModal, setShowCollectorModal] = useState(false);
  const [showNewCollectorModal, setShowNewCollectorModal] = useState(false);
  const [newCollectorName, setNewCollectorName] = useState('');
  const [newCollectorEmail, setNewCollectorEmail] = useState('');
  const [collectorSearch, setCollectorSearch] = useState('');
  const [dealFinalized, setDealFinalized] = useState(false);

  const addMockCard = () => {
    const cards = [
      { playerName: 'LeBron James', year: '2003', brand: 'Topps Chrome', price: 45 },
      { playerName: 'Patrick Mahomes', year: '2017', brand: 'Panini Prizm', price: 8 },
      { playerName: 'Mike Trout', year: '2011', brand: 'Bowman', price: 3 },
      { playerName: 'Luka Doncic', year: '2018', brand: 'Panini Prizm', price: 22 },
      { playerName: 'Shohei Ohtani', year: '2018', brand: 'Topps', price: 1.5 },
      { playerName: 'Ja Morant', year: '2019', brand: 'Panini Prizm', price: 65 },
    ];
    const card = cards[Math.floor(Math.random() * cards.length)];
    const newCard: ScannedCard = {
      id: Date.now().toString(),
      ...card,
      priceGroup: getPriceGroup(card.price).id,
      status: 'analyzing',
    };
    setScannedCards(prev => [newCard, ...prev]);
    // Simulate AI pricing delay
    setTimeout(() => {
      setScannedCards(prev => prev.map(c => c.id === newCard.id ? { ...c, status: 'priced' } : c));
    }, 1800);
  };

  const groupedCards = PRICE_GROUPS.map(group => ({
    ...group,
    cards: scannedCards.filter(c => c.priceGroup === group.id && c.status === 'priced'),
  })).filter(g => g.cards.length > 0);

  const totalValue = scannedCards.filter(c => c.status === 'priced').reduce((sum, c) => sum + c.price, 0);
  const offerValue = totalValue * 0.55;

  const filteredCollectors = MOCK_COLLECTORS.filter(c =>
    c.name.toLowerCase().includes(collectorSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(collectorSearch.toLowerCase())
  );

  const createNewCollector = () => {
    if (!newCollectorName || !newCollectorEmail) return;
    const newCollector: Collector = {
      id: Date.now().toString(),
      name: newCollectorName,
      email: newCollectorEmail,
      totalCards: 0,
      isNew: true,
    };
    setSelectedCollector(newCollector);
    setShowNewCollectorModal(false);
    setShowCollectorModal(false);
    setNewCollectorName('');
    setNewCollectorEmail('');
  };

  const renderDashboard = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Manager Header */}
      <LinearGradient colors={['#0A1A0A', '#0A0A1A']} style={styles.managerHeader}>
        <View style={styles.managerHeaderTop}>
          <View>
            <Text style={styles.managerGreeting}>Good morning,</Text>
            <Text style={styles.managerName}>Shop Manager</Text>
          </View>
          <View style={styles.shopBadge}>
            <Ionicons name="storefront" size={16} color={Colors.accent} />
            <Text style={styles.shopBadgeText}>Trade Oak Park</Text>
          </View>
        </View>
        <Text style={styles.managerDate}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard icon="cash-outline" label="Today's Sales" value="$1,240" color={Colors.accent} sub="+12% vs yesterday" />
        <StatCard icon="layers-outline" label="Deals Processed" value="8" color={Colors.blue} sub="3 pending" />
        <StatCard icon="people-outline" label="Collectors In" value="14" color={Colors.purple} />
        <StatCard icon="trending-up-outline" label="Avg Deal" value="$155" color={Colors.yellow} />
      </View>

      {/* Quick Actions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
      </View>
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickAction} onPress={() => setActiveTab('comp')}>
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.accent + '22' }]}>
            <Ionicons name="scan-outline" size={24} color={Colors.accent} />
          </View>
          <Text style={styles.quickActionLabel}>New Comp</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickAction} onPress={() => setActiveTab('collectors')}>
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.blue + '22' }]}>
            <Ionicons name="people-outline" size={24} color={Colors.blue} />
          </View>
          <Text style={styles.quickActionLabel}>Collectors</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickAction} onPress={() => setActiveTab('messages')}>
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.purple + '22' }]}>
            <Ionicons name="chatbubbles-outline" size={24} color={Colors.purple} />
          </View>
          <Text style={styles.quickActionLabel}>Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickAction}>
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.yellow + '22' }]}>
            <Ionicons name="stats-chart-outline" size={24} color={Colors.yellow} />
          </View>
          <Text style={styles.quickActionLabel}>Reports</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Deals */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Deals</Text>
      </View>
      {[
        { collector: 'Marcus Johnson', cards: 12, value: '$340', status: 'Completed', time: '2h ago' },
        { collector: 'Sarah Chen', cards: 5, value: '$89', status: 'Pending', time: '4h ago' },
        { collector: 'David Torres', cards: 28, value: '$620', status: 'Completed', time: 'Yesterday' },
      ].map((deal, i) => (
        <View key={i} style={styles.dealRow}>
          <View style={styles.dealAvatar}>
            <Text style={styles.dealAvatarText}>{deal.collector.charAt(0)}</Text>
          </View>
          <View style={styles.dealInfo}>
            <Text style={styles.dealCollector}>{deal.collector}</Text>
            <Text style={styles.dealMeta}>{deal.cards} cards · {deal.time}</Text>
          </View>
          <View style={styles.dealRight}>
            <Text style={styles.dealValue}>{deal.value}</Text>
            <View style={[styles.dealStatus, { backgroundColor: deal.status === 'Completed' ? Colors.accent + '22' : Colors.yellow + '22' }]}>
              <Text style={[styles.dealStatusText, { color: deal.status === 'Completed' ? Colors.accent : Colors.yellow }]}>{deal.status}</Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderComp = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
      {/* Collector Selector */}
      <TouchableOpacity style={styles.collectorSelector} onPress={() => setShowCollectorModal(true)}>
        {selectedCollector ? (
          <View style={styles.collectorSelected}>
            <View style={styles.collectorAvatar}>
              <Text style={styles.collectorAvatarText}>{selectedCollector.name.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.collectorSelectedName}>{selectedCollector.name}</Text>
              <Text style={styles.collectorSelectedEmail}>{selectedCollector.email}</Text>
            </View>
            <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} style={{ marginLeft: 'auto' }} />
          </View>
        ) : (
          <View style={styles.collectorEmpty}>
            <Ionicons name="person-add-outline" size={22} color={Colors.accent} />
            <Text style={styles.collectorEmptyText}>Select or Create Collector</Text>
            <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} style={{ marginLeft: 'auto' }} />
          </View>
        )}
      </TouchableOpacity>

      {/* Scan Button */}
      <TouchableOpacity style={styles.scanButton} onPress={addMockCard}>
        <LinearGradient colors={[Colors.accent, '#00B860']} style={styles.scanButtonGradient}>
          <Ionicons name="scan" size={28} color="#000" />
          <Text style={styles.scanButtonText}>Scan Card</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Analyzing Cards */}
      {scannedCards.filter(c => c.status === 'analyzing').map(card => (
        <View key={card.id} style={styles.analyzingCard}>
          <View style={styles.analyzingIcon}>
            <Ionicons name="hourglass-outline" size={20} color={Colors.yellow} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.analyzingName}>{card.playerName}</Text>
            <Text style={styles.analyzingStatus}>AI Analyzing & Pricing...</Text>
          </View>
        </View>
      ))}

      {/* Color-Coded Price Groups */}
      {groupedCards.map(group => (
        <View key={group.id} style={styles.priceGroup}>
          <View style={[styles.priceGroupHeader, { backgroundColor: group.bg, borderColor: group.color + '40' }]}>
            <View style={[styles.priceGroupDot, { backgroundColor: group.color }]} />
            <Text style={[styles.priceGroupLabel, { color: group.color }]}>{group.label}</Text>
            <Text style={[styles.priceGroupCount, { color: group.color }]}>{group.cards.length} cards</Text>
          </View>
          {group.cards.map(card => (
            <View key={card.id} style={[styles.priceGroupCard, { borderLeftColor: group.color, borderLeftWidth: 3 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.priceGroupCardName}>{card.playerName}</Text>
                <Text style={styles.priceGroupCardMeta}>{card.year} {card.brand}</Text>
              </View>
              <Text style={[styles.priceGroupCardPrice, { color: group.color }]}>${card.price.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      ))}

      {scannedCards.length === 0 && (
        <View style={styles.emptyComp}>
          <Text style={{ fontSize: 48 }}>📦</Text>
          <Text style={styles.emptyCompTitle}>No cards scanned yet</Text>
          <Text style={styles.emptyCompSub}>Tap "Scan Card" to start adding cards to this deal.</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderCollectors = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search collectors..."
            placeholderTextColor={Colors.textTertiary}
            value={collectorSearch}
            onChangeText={setCollectorSearch}
          />
        </View>
        <TouchableOpacity style={styles.addCollectorBtn} onPress={() => setShowNewCollectorModal(true)}>
          <Ionicons name="person-add" size={20} color="#000" />
        </TouchableOpacity>
      </View>
      {filteredCollectors.map(collector => (
        <TouchableOpacity key={collector.id} style={styles.collectorRow} onPress={() => setSelectedCollector(collector)}>
          <View style={styles.collectorAvatar}>
            <Text style={styles.collectorAvatarText}>{collector.name.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.collectorRowName}>{collector.name}</Text>
            <Text style={styles.collectorRowEmail}>{collector.email}</Text>
          </View>
          <View style={styles.collectorRowRight}>
            <Text style={styles.collectorRowCards}>{collector.totalCards} cards</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderMessages = () => (
    <View style={styles.emptyComp}>
      <Text style={{ fontSize: 48 }}>💬</Text>
      <Text style={styles.emptyCompTitle}>Messages</Text>
      <Text style={styles.emptyCompSub}>Collector messages and deal communications will appear here.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {(['dashboard', 'comp', 'collectors', 'messages'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Ionicons
              name={{ dashboard: 'grid-outline', comp: 'scan-outline', collectors: 'people-outline', messages: 'chatbubbles-outline' }[tab] as any}
              size={18}
              color={activeTab === tab ? Colors.accent : Colors.textSecondary}
            />
            <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'comp' && renderComp()}
      {activeTab === 'collectors' && renderCollectors()}
      {activeTab === 'messages' && renderMessages()}

      {/* Finalize Deal Bar (comp tab) */}
      {activeTab === 'comp' && scannedCards.filter(c => c.status === 'priced').length > 0 && (
        <View style={styles.finalizeBar}>
          <View>
            <Text style={styles.finalizeTotal}>${totalValue.toFixed(2)} market value</Text>
            <Text style={styles.finalizeOffer}>Offer: ~${offerValue.toFixed(2)}</Text>
          </View>
          <TCButton title="Finalize Deal" onPress={() => setDealFinalized(true)} style={{ flex: 1, marginLeft: 12 }} />
        </View>
      )}

      {/* Collector Select Modal */}
      <Modal visible={showCollectorModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Collector</Text>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color={Colors.textTertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search..."
                placeholderTextColor={Colors.textTertiary}
                value={collectorSearch}
                onChangeText={setCollectorSearch}
              />
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {filteredCollectors.map(c => (
                <TouchableOpacity key={c.id} style={styles.collectorRow} onPress={() => { setSelectedCollector(c); setShowCollectorModal(false); }}>
                  <View style={styles.collectorAvatar}><Text style={styles.collectorAvatarText}>{c.name.charAt(0)}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.collectorRowName}>{c.name}</Text>
                    <Text style={styles.collectorRowEmail}>{c.email}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TCButton title="+ Create New Collector" onPress={() => { setShowCollectorModal(false); setShowNewCollectorModal(true); }} variant="secondary" style={{ marginTop: 12 }} />
            <TCButton title="Cancel" onPress={() => setShowCollectorModal(false)} variant="ghost" style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>

      {/* New Collector Modal */}
      <Modal visible={showNewCollectorModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>New Collector</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name"
              placeholderTextColor={Colors.textTertiary}
              value={newCollectorName}
              onChangeText={setNewCollectorName}
            />
            <TextInput
              style={[styles.modalInput, { marginTop: 10 }]}
              placeholder="Email Address"
              placeholderTextColor={Colors.textTertiary}
              value={newCollectorEmail}
              onChangeText={setNewCollectorEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TCButton title="Create Account" onPress={createNewCollector} style={{ marginTop: 16 }} />
            <TCButton title="Cancel" onPress={() => setShowNewCollectorModal(false)} variant="ghost" style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>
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
  managerHeader: { padding: Spacing.lg, marginBottom: Spacing.md },
  managerHeaderTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  managerGreeting: { color: Colors.textSecondary, fontSize: FontSize.sm },
  managerName: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  shopBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.accent + '22', borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: Colors.accent + '40' },
  shopBadgeText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  managerDate: { color: Colors.textTertiary, fontSize: FontSize.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: 10, marginBottom: Spacing.md },
  statCard: { width: (width - Spacing.lg * 2 - 10) / 2, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.md, gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs },
  statSub: { color: Colors.textTertiary, fontSize: 10 },
  sectionHeader: { paddingHorizontal: Spacing.lg, marginBottom: 8 },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  quickActions: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 10, marginBottom: Spacing.lg },
  quickAction: { flex: 1, alignItems: 'center', gap: 6 },
  quickActionIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  quickActionLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, textAlign: 'center' },
  dealRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  dealAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' },
  dealAvatarText: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  dealInfo: { flex: 1 },
  dealCollector: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  dealMeta: { color: Colors.textSecondary, fontSize: FontSize.xs },
  dealRight: { alignItems: 'flex-end', gap: 4 },
  dealValue: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  dealStatus: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  dealStatusText: { fontSize: 10, fontWeight: FontWeight.bold },
  collectorSelector: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  collectorSelected: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  collectorEmpty: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  collectorAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center' },
  collectorAvatarText: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  collectorSelectedName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  collectorSelectedEmail: { color: Colors.textSecondary, fontSize: FontSize.xs },
  collectorEmptyText: { color: Colors.textSecondary, fontSize: FontSize.base },
  scanButton: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, borderRadius: Radius.xl, overflow: 'hidden' },
  scanButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, padding: Spacing.lg },
  scanButtonText: { color: '#000', fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  analyzingCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: Spacing.lg, marginBottom: 8, backgroundColor: Colors.yellow + '11', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.yellow + '30', padding: Spacing.md },
  analyzingIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.yellow + '22', alignItems: 'center', justifyContent: 'center' },
  analyzingName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  analyzingStatus: { color: Colors.yellow, fontSize: FontSize.xs },
  priceGroup: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md },
  priceGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: 8, marginBottom: 6 },
  priceGroupDot: { width: 10, height: 10, borderRadius: 5 },
  priceGroupLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  priceGroupCount: { marginLeft: 'auto', fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  priceGroupCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: 4 },
  priceGroupCardName: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  priceGroupCardMeta: { color: Colors.textSecondary, fontSize: FontSize.xs },
  priceGroupCardPrice: { fontSize: FontSize.base, fontWeight: FontWeight.heavy },
  emptyComp: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 12, marginTop: 60 },
  emptyCompTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  emptyCompSub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', lineHeight: 22 },
  finalizeBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border },
  finalizeTotal: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  finalizeOffer: { color: Colors.accent, fontSize: FontSize.sm },
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface2, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.base },
  addCollectorBtn: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  collectorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  collectorRowName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  collectorRowEmail: { color: Colors.textSecondary, fontSize: FontSize.xs },
  collectorRowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  collectorRowCards: { color: Colors.textTertiary, fontSize: FontSize.xs },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl, padding: Spacing.xl, paddingBottom: 44 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: Spacing.lg },
  modalTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: Spacing.md },
  modalInput: { backgroundColor: Colors.surface2, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, color: Colors.textPrimary, fontSize: FontSize.base },
});
