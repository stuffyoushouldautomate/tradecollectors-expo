import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { FilterChip, SectionHeader, TCCard } from '../../components';
import { WordPressService, WPPost } from '../../services/wordpressService';

const CATEGORIES = ['All', 'NBA', 'NFL', 'MLB', 'Pokemon', 'PSA', 'Market'];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function MarketInsightsScreen({ navigation }: any) {
  const [posts, setPosts] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCat, setSelectedCat] = useState('All');
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const data = await WordPressService.fetchMarketInsights(20);
      setPosts(data);
      setError(null);
    } catch (e) {
      setError('Unable to load market insights. Check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const filteredPosts = selectedCat === 'All' ? posts : posts.filter(p =>
    p.title.rendered.toLowerCase().includes(selectedCat.toLowerCase()) ||
    p.excerpt.rendered.toLowerCase().includes(selectedCat.toLowerCase())
  );

  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Loading market insights...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Market Insights</Text>
          <Text style={styles.headerSub}>by <Text style={{ color: Colors.accent }}>Trade</Text></Text>
        </View>
        <TouchableOpacity style={styles.ebayBtn} onPress={() => navigation.navigate('EbayActivity')}>
          <Ionicons name="trending-up" size={16} color={Colors.orange} />
          <Text style={styles.ebayBtnText}>eBay Feed</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchPosts(true)} tintColor={Colors.accent} />}
      >
        {/* Category Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8, paddingBottom: Spacing.md }}>
            {CATEGORIES.map(cat => (
              <FilterChip key={cat} label={cat} isSelected={selectedCat === cat} onPress={() => setSelectedCat(cat)} />
            ))}
          </View>
        </ScrollView>

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="wifi-outline" size={18} color={Colors.orange} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Featured Post */}
        {featuredPost && (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => navigation.navigate('PostDetail', { post: featuredPost })}
            activeOpacity={0.9}
          >
            <View style={styles.featuredImageContainer}>
              {featuredPost.featuredImageURL ? (
                <Image source={{ uri: featuredPost.featuredImageURL }} style={styles.featuredImage} resizeMode="cover" />
              ) : (
                <View style={[styles.featuredImage, styles.featuredImagePlaceholder]}>
                  <Ionicons name="bar-chart" size={40} color={Colors.accent} />
                </View>
              )}
              <View style={styles.featuredOverlay} />
              <View style={styles.featuredBadge}>
                <Text style={styles.featuredBadgeText}>FEATURED</Text>
              </View>
            </View>
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle} numberOfLines={2}>{featuredPost.title.rendered}</Text>
              <Text style={styles.featuredExcerpt} numberOfLines={2}>{featuredPost.excerpt.rendered}</Text>
              <View style={styles.featuredMeta}>
                <Text style={styles.metaAuthor}>Trade</Text>
                <Text style={styles.metaDot}>·</Text>
                <Text style={styles.metaDate}>{timeAgo(featuredPost.date)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Post List */}
        <View style={styles.postList}>
          <SectionHeader title="Latest" />
          {remainingPosts.map(post => (
            <TouchableOpacity
              key={post.id}
              style={styles.postRow}
              onPress={() => navigation.navigate('PostDetail', { post })}
              activeOpacity={0.8}
            >
              <View style={styles.postRowContent}>
                <Text style={styles.postRowTitle} numberOfLines={2}>{post.title.rendered}</Text>
                <Text style={styles.postRowExcerpt} numberOfLines={2}>{post.excerpt.rendered}</Text>
                <View style={styles.postRowMeta}>
                  <Text style={styles.metaAuthor}>Trade</Text>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.metaDate}>{timeAgo(post.date)}</Text>
                </View>
              </View>
              {post.featuredImageURL ? (
                <Image source={{ uri: post.featuredImageURL }} style={styles.postRowImage} resizeMode="cover" />
              ) : (
                <View style={[styles.postRowImage, styles.postRowImagePlaceholder]}>
                  <Ionicons name="newspaper" size={22} color={Colors.textTertiary} />
                </View>
              )}
            </TouchableOpacity>
          ))}

          {filteredPosts.length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 40 }}>📰</Text>
              <Text style={styles.emptyTitle}>No posts found</Text>
              <Text style={styles.emptySubtitle}>Try a different category or pull to refresh.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: Colors.textSecondary, fontSize: FontSize.base },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 2 },
  ebayBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.orange + '22', borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: Colors.orange + '44',
  },
  ebayBtnText: { color: Colors.orange, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  filtersScroll: { marginBottom: 4 },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    backgroundColor: Colors.orange + '15', borderRadius: Radius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.orange + '30',
  },
  errorText: { color: Colors.orange, fontSize: FontSize.sm, flex: 1 },
  featuredCard: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadow.md,
  },
  featuredImageContainer: { position: 'relative', height: 200 },
  featuredImage: { width: '100%', height: '100%' },
  featuredImagePlaceholder: { backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  featuredBadge: {
    position: 'absolute', top: 12, left: 12,
    backgroundColor: Colors.accent, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  featuredBadgeText: { color: '#000', fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 0.5 },
  featuredContent: { padding: Spacing.md },
  featuredTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 8 },
  featuredExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20, marginBottom: 12 },
  featuredMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaAuthor: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  metaDot: { color: Colors.textTertiary, fontSize: FontSize.xs },
  metaDate: { color: Colors.textTertiary, fontSize: FontSize.xs },
  postList: { paddingHorizontal: Spacing.lg },
  postRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  postRowContent: { flex: 1 },
  postRowTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold, marginBottom: 4 },
  postRowExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginBottom: 8 },
  postRowMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  postRowImage: { width: 80, height: 80, borderRadius: Radius.md, flexShrink: 0 },
  postRowImagePlaceholder: { backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: 12 },
  emptyTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  emptySubtitle: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center' },
});
