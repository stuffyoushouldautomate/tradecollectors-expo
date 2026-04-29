import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { WordPressService, WPPost } from '../../services/wordpressService';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function EbayActivityScreen({ navigation }: any) {
  const [posts, setPosts] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const data = await WordPressService.fetchEbayActivity(30);
      setPosts(data);
    } catch (e) {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>eBay Activity</Text>
          <Text style={styles.headerSub}>Live marketplace feed</Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} tintColor={Colors.accent} />}
      >
        {loading ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator color={Colors.accent} />
          </View>
        ) : (
          <View style={styles.feedList}>
            {posts.map(post => (
              <View key={post.id} style={styles.feedItem}>
                <View style={styles.feedItemLeft}>
                  <View style={styles.feedIcon}>
                    <Ionicons name="trending-up" size={16} color={Colors.orange} />
                  </View>
                  <View style={styles.feedConnector} />
                </View>
                <View style={styles.feedContent}>
                  <Text style={styles.feedTitle} numberOfLines={2}>{post.title.rendered}</Text>
                  <Text style={styles.feedExcerpt} numberOfLines={2}>{post.excerpt.rendered}</Text>
                  <View style={styles.feedMeta}>
                    <Text style={styles.feedTime}>{timeAgo(post.date)}</Text>
                    <View style={styles.feedSourceBadge}>
                      <Text style={styles.feedSourceText}>eBay</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
            {posts.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={{ fontSize: 40 }}>📊</Text>
                <Text style={styles.emptyTitle}>No activity yet</Text>
                <Text style={styles.emptySub}>eBay market activity will appear here.</Text>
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
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8 },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.xs },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.red + '22', borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: Colors.red + '40',
    marginLeft: 'auto',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.red },
  liveText: { color: Colors.red, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1 },
  feedList: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  feedItem: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  feedItemLeft: { alignItems: 'center', width: 32 },
  feedIcon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.orange + '22', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.orange + '40',
  },
  feedConnector: { flex: 1, width: 1, backgroundColor: Colors.border, marginTop: 4 },
  feedContent: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.md,
  },
  feedTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold, marginBottom: 4 },
  feedExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginBottom: 8 },
  feedMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedTime: { color: Colors.textTertiary, fontSize: FontSize.xs },
  feedSourceBadge: {
    backgroundColor: Colors.orange + '22', borderRadius: Radius.full,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  feedSourceText: { color: Colors.orange, fontSize: 10, fontWeight: FontWeight.bold },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  emptySub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center' },
});
