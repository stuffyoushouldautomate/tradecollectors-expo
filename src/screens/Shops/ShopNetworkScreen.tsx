import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { FilterChip } from '../../components';
import { WordPressService, WPPost } from '../../services/wordpressService';

export default function ShopNetworkScreen({ navigation }: any) {
  const [shops, setShops] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    WordPressService.fetchShops().then(data => { setShops(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shop Network</Text>
        <View style={styles.headerBadge}>
          <View style={styles.headerDot} />
          <Text style={styles.headerBadgeText}>Same-Day Pay</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Banner */}
        <View style={styles.heroBanner}>
          <Ionicons name="storefront" size={32} color={Colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Partner Shops</Text>
            <Text style={styles.heroSub}>Sell your cards in-store and get paid the same day at any of our partner locations.</Text>
          </View>
        </View>

        {loading ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator color={Colors.accent} />
          </View>
        ) : (
          <View style={styles.shopList}>
            {shops.map(shop => (
              <TouchableOpacity key={shop.id} style={styles.shopCard} activeOpacity={0.85}>
                <View style={styles.shopImageBox}>
                  {shop.featuredImageURL ? (
                    <Image source={{ uri: shop.featuredImageURL }} style={styles.shopImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.shopImage, { backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' }]}>
                      <Ionicons name="storefront" size={28} color={Colors.textTertiary} />
                    </View>
                  )}
                  <View style={styles.sameDayBadge}>
                    <Text style={styles.sameDayText}>Same-Day Pay</Text>
                  </View>
                </View>
                <View style={styles.shopInfo}>
                  <Text style={styles.shopName}>{shop.title.rendered}</Text>
                  <Text style={styles.shopExcerpt} numberOfLines={2}>{shop.excerpt.rendered}</Text>
                  <View style={styles.shopMeta}>
                    <Ionicons name="location-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.shopMetaText}>View Location</Text>
                    <Ionicons name="chevron-forward" size={14} color={Colors.accent} style={{ marginLeft: 'auto' }} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            {shops.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={{ fontSize: 40 }}>🏪</Text>
                <Text style={styles.emptyTitle}>No shops found</Text>
                <Text style={styles.emptySub}>Check back soon for partner shops in your area.</Text>
              </View>
            )}
          </View>
        )}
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
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.accent + '22', borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: Colors.accent + '40',
  },
  headerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accent },
  headerBadgeText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  heroBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  heroTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: 4 },
  heroSub: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18 },
  shopList: { paddingHorizontal: Spacing.lg, gap: 12 },
  shopCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadow.sm,
  },
  shopImageBox: { position: 'relative' },
  shopImage: { width: '100%', height: 140 },
  sameDayBadge: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: Colors.accent, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  sameDayText: { color: '#000', fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  shopInfo: { padding: Spacing.md },
  shopName: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 6 },
  shopExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginBottom: 10 },
  shopMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shopMetaText: { color: Colors.textTertiary, fontSize: FontSize.xs },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  emptySub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center' },
});
