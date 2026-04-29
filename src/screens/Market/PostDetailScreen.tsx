import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { WPPost } from '../../services/wordpressService';

export default function PostDetailScreen({ navigation, route }: any) {
  const post: WPPost = route?.params?.post;
  if (!post) return null;

  const dateStr = new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Simple HTML to text stripper for content
  const cleanContent = post.content?.rendered
    ?.replace(/<[^>]*>/g, ' ')
    ?.replace(/\s+/g, ' ')
    ?.replace(/&amp;/g, '&')
    ?.replace(/&lt;/g, '<')
    ?.replace(/&gt;/g, '>')
    ?.replace(/&#8217;/g, "'")
    ?.replace(/&#8216;/g, "'")
    ?.replace(/&#8220;/g, '"')
    ?.replace(/&#8221;/g, '"')
    ?.trim() || post.excerpt.rendered;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Market Insights</Text>
        <TouchableOpacity style={styles.backBtn}>
          <Ionicons name="share-outline" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Featured Image */}
        {post.featuredImageURL && (
          <Image source={{ uri: post.featuredImageURL }} style={styles.heroImage} resizeMode="cover" />
        )}

        <View style={styles.content}>
          {/* Meta */}
          <View style={styles.meta}>
            <View style={styles.authorBadge}>
              <View style={styles.authorAvatar}>
                <Text style={styles.authorAvatarText}>T</Text>
              </View>
              <Text style={styles.authorName}>Trade</Text>
            </View>
            <Text style={styles.metaDate}>{dateStr}</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{post.title.rendered}</Text>

          {/* Excerpt */}
          <Text style={styles.excerpt}>{post.excerpt.rendered}</Text>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Content */}
          <Text style={styles.body}>{cleanContent}</Text>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerBrand}>
              <View style={styles.footerLogo}>
                <Text style={styles.footerLogoText}>TC</Text>
              </View>
              <View>
                <Text style={styles.footerTitle}>TradeCollectors</Text>
                <Text style={styles.footerSub}>Market Intelligence</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.readMoreBtn} onPress={() => {}}>
              <Text style={styles.readMoreText}>Read on Web</Text>
              <Ionicons name="open-outline" size={14} color={Colors.accent} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  nav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 8 },
  navTitle: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  heroImage: { width: '100%', height: 220 },
  content: { padding: Spacing.lg },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  authorBadge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  authorAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  authorAvatarText: { color: '#000', fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  authorName: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  metaDate: { color: Colors.textTertiary, fontSize: FontSize.xs },
  title: {
    color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.heavy,
    lineHeight: 34, marginBottom: Spacing.md,
  },
  excerpt: {
    color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 26,
    marginBottom: Spacing.md, fontStyle: 'italic',
  },
  divider: { height: 1, backgroundColor: Colors.border, marginBottom: Spacing.lg },
  body: {
    color: Colors.textSecondary, fontSize: FontSize.base, lineHeight: 26,
  },
  footer: {
    marginTop: Spacing.xl, paddingTop: Spacing.lg,
    borderTopWidth: 1, borderTopColor: Colors.border,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  footerBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  footerLogo: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  footerLogoText: { color: '#000', fontSize: FontSize.sm, fontWeight: FontWeight.heavy },
  footerTitle: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  footerSub: { color: Colors.textSecondary, fontSize: FontSize.xs },
  readMoreBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.accent + '22', borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  readMoreText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
});
