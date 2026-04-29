import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { TCButton } from '../../components';

const PRICE_GROUPS = [
  { id: 'under2',    label: 'Under $2', min: 0,  max: 2,        color: '#6B7280', bg: '#6B728022' },
  { id: 'two',       label: '$2',       min: 2,  max: 4,        color: '#3B82F6', bg: '#3B82F622' },
  { id: 'four',      label: '$4',       min: 4,  max: 6,        color: '#06B6D4', bg: '#06B6D422' },
  { id: 'six',       label: '$6',       min: 6,  max: 10,       color: '#10B981', bg: '#10B98122' },
  { id: 'ten',       label: '$10',      min: 10, max: 25,       color: '#F59E0B', bg: '#F59E0B22' },
  { id: 'twentyfive',label: '$25',      min: 25, max: 50,       color: '#EF4444', bg: '#EF444422' },
  { id: 'fifty',     label: '$50+',     min: 50, max: Infinity, color: '#8B5CF6', bg: '#8B5CF622' },
];

type ScannedCard = {
  id: string; playerName: string; year: string; brand: string;
  price: number; priceGroup: string; status: 'analyzing' | 'priced';
};

type Collector = { id: string; name: string; email: string; totalCards: number };

const MOCK_COLLECTORS: Collector[] = [
  { id: '1', name: 'Marcus Johnson', email: 'marcus@email.com', totalCards: 142 },
  { id: '2', name: 'Sarah Chen',     email: 'sarah@email.com',  totalCards: 87  },
  { id: '3', name: 'David Torres',   email: 'david@email.com',  totalCards: 234 },
];

const SAMPLE_CARDS = [
  { playerName: 'LeBron James',     year: '2003', brand: 'Topps Chrome',  price: 45   },
  { playerName: 'Patrick Mahomes',  year: '2017', brand: 'Panini Prizm',  price: 8    },
  { playerName: 'Mike Trout',       year: '2011', brand: 'Bowman',        price: 3    },
  { playerName: 'Luka Doncic',      year: '2018', brand: 'Panini Prizm',  price: 22   },
  { playerName: 'Shohei Ohtani',    year: '2018', brand: 'Topps',         price: 1.5  },
  { playerName: 'Ja Morant',        year: '2019', brand: 'Panini Prizm',  price: 65   },
];

function getPriceGroup(price: number) {
  return PRICE_GROUPS.find(g => price >= g.min && price < g.max) || PRICE_GROUPS[0];
}

export default function InStoreCompScreen({ navigation }: any) {
  const [scannedCards, setScannedCards] = useState<ScannedCard[]>([]);
  const [selectedCollector, setSelectedCollector] = useState<Collector | null>(null);
  const [showCollectorModal, setShowCollectorModal] = useState(false);
  const [showNewCollector, setShowNewCollector] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [search, setSearch] = useState('');

  const addCard = () => {
    const card = SAMPLE_CARDS[Math.floor(Math.random() * SAMPLE_CARDS.length)];
    const newCard: ScannedCard = {
      id: Date.now().toString(), ...card,
      priceGroup: getPriceGroup(card.price).id, status: 'analyzing',
    };
    setScannedCards(prev => [newCard, ...prev]);
    setTimeout(() => {
      setScannedCards(prev => prev.map(c => c.id === newCard.id ? { ...c, status: 'priced' } : c));
    }, 1800);
  };

  const pricedCards = scannedCards.filter(c => c.status === 'priced');
  const totalValue = pricedCards.reduce((s, c) => s + c.price, 0);
  const offerValue = totalValue * 0.55;

  const groupedCards = PRICE_GROUPS.map(g => ({
    ...g, cards: pricedCards.filter(c => c.priceGroup === g.id),
  })).filter(g => g.cards.length > 0);

  const filteredCollectors = MOCK_COLLECTORS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>In-Store Comp</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Collector Selector */}
        <TouchableOpacity style={styles.collectorSelector} onPress={() => setShowCollectorModal(true)}>
          {selectedCollector ? (
            <View style={styles.row}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{selectedCollector.name[0]}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.collectorName}>{selectedCollector.name}</Text>
                <Text style={styles.collectorEmail}>{selectedCollector.email}</Text>
              </View>
              <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} />
            </View>
          ) : (
            <View style={styles.row}>
              <Ionicons name="person-add-outline" size={22} color={Colors.accent} />
              <Text style={styles.collectorPlaceholder}>Select or Create Collector</Text>
              <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} style={{ marginLeft: 'auto' }} />
            </View>
          )}
        </TouchableOpacity>

        {/* Scan Button */}
        <TouchableOpacity style={styles.scanBtn} onPress={addCard} activeOpacity={0.85}>
          <LinearGradient colors={[Colors.accent, '#00B860']} style={styles.scanGradient}>
            <Ionicons name="scan" size={28} color="#000" />
            <Text style={styles.scanText}>Scan Card</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Analyzing */}
        {scannedCards.filter(c => c.status === 'analyzing').map(card => (
          <View key={card.id} style={styles.analyzingRow}>
            <View style={styles.analyzingIcon}><Ionicons name="hourglass-outline" size={18} color={Colors.yellow} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.analyzingName}>{card.playerName}</Text>
              <Text style={styles.analyzingStatus}>AI Analyzing & Pricing...</Text>
            </View>
          </View>
        ))}

        {/* Color-Coded Groups */}
        {groupedCards.map(group => (
          <View key={group.id} style={styles.group}>
            <View style={[styles.groupHeader, { backgroundColor: group.bg, borderColor: group.color + '40' }]}>
              <View style={[styles.groupDot, { backgroundColor: group.color }]} />
              <Text style={[styles.groupLabel, { color: group.color }]}>{group.label}</Text>
              <Text style={[styles.groupCount, { color: group.color }]}>{group.cards.length} cards</Text>
            </View>
            {group.cards.map(card => (
              <View key={card.id} style={[styles.cardRow, { borderLeftColor: group.color }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>{card.playerName}</Text>
                  <Text style={styles.cardMeta}>{card.year} · {card.brand}</Text>
                </View>
                <Text style={[styles.cardPrice, { color: group.color }]}>${card.price.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        ))}

        {scannedCards.length === 0 && (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>📦</Text>
            <Text style={styles.emptyTitle}>No cards scanned yet</Text>
            <Text style={styles.emptySub}>Tap "Scan Card" to start adding cards to this deal.</Text>
          </View>
        )}
      </ScrollView>

      {/* Finalize Bar */}
      {pricedCards.length > 0 && (
        <View style={styles.finalizeBar}>
          <View>
            <Text style={styles.finalizeTotal}>${totalValue.toFixed(2)} market value</Text>
            <Text style={styles.finalizeOffer}>Offer: ~${offerValue.toFixed(2)}</Text>
          </View>
          <TCButton title="Finalize Deal" onPress={() => {}} style={{ flex: 1, marginLeft: 12 }} />
        </View>
      )}

      {/* Collector Modal */}
      <Modal visible={showCollectorModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Select Collector</Text>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
              <TextInput style={styles.searchInput} placeholder="Search..." placeholderTextColor={Colors.textTertiary} value={search} onChangeText={setSearch} />
            </View>
            <ScrollView style={{ maxHeight: 260 }}>
              {filteredCollectors.map(c => (
                <TouchableOpacity key={c.id} style={styles.collectorRow} onPress={() => { setSelectedCollector(c); setShowCollectorModal(false); }}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>{c.name[0]}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.collectorName}>{c.name}</Text>
                    <Text style={styles.collectorEmail}>{c.email}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TCButton title="+ Create New Collector" onPress={() => { setShowCollectorModal(false); setShowNewCollector(true); }} variant="secondary" style={{ marginTop: 12 }} />
            <TCButton title="Cancel" onPress={() => setShowCollectorModal(false)} variant="ghost" style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>

      {/* New Collector Modal */}
      <Modal visible={showNewCollector} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>New Collector</Text>
            <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor={Colors.textTertiary} value={newName} onChangeText={setNewName} />
            <TextInput style={[styles.input, { marginTop: 10 }]} placeholder="Email" placeholderTextColor={Colors.textTertiary} value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" autoCapitalize="none" />
            <TCButton title="Create Account" onPress={() => { setSelectedCollector({ id: Date.now().toString(), name: newName, email: newEmail, totalCards: 0 }); setShowNewCollector(false); }} style={{ marginTop: 16 }} />
            <TCButton title="Cancel" onPress={() => setShowNewCollector(false)} variant="ghost" style={{ marginTop: 8 }} />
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
  collectorSelector: { margin: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.accent + '22', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.accent, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  collectorName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  collectorEmail: { color: Colors.textSecondary, fontSize: FontSize.xs },
  collectorPlaceholder: { color: Colors.textSecondary, fontSize: FontSize.base, flex: 1 },
  scanBtn: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, borderRadius: Radius.xl, overflow: 'hidden' },
  scanGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, padding: Spacing.lg },
  scanText: { color: '#000', fontSize: FontSize.lg, fontWeight: FontWeight.heavy },
  analyzingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: Spacing.lg, marginBottom: 8, backgroundColor: Colors.yellow + '11', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.yellow + '30', padding: Spacing.md },
  analyzingIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.yellow + '22', alignItems: 'center', justifyContent: 'center' },
  analyzingName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  analyzingStatus: { color: Colors.yellow, fontSize: FontSize.xs },
  group: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: 8, marginBottom: 6 },
  groupDot: { width: 10, height: 10, borderRadius: 5 },
  groupLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  groupCount: { marginLeft: 'auto', fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  cardRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 3, padding: Spacing.md, marginBottom: 4 },
  cardName: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  cardMeta: { color: Colors.textSecondary, fontSize: FontSize.xs },
  cardPrice: { fontSize: FontSize.base, fontWeight: FontWeight.heavy },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 12, marginTop: 60 },
  emptyTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  emptySub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center', lineHeight: 22 },
  finalizeBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingBottom: 34, paddingTop: Spacing.md, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.border },
  finalizeTotal: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  finalizeOffer: { color: Colors.accent, fontSize: FontSize.sm },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl, padding: Spacing.xl, paddingBottom: 44 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: Spacing.lg },
  sheetTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginBottom: Spacing.md },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface2, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border, marginBottom: 12 },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.base },
  collectorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  input: { backgroundColor: Colors.surface2, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, color: Colors.textPrimary, fontSize: FontSize.base },
});
