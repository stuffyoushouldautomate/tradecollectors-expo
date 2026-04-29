import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../theme';
import { WordPressService, WPPost } from '../../services/wordpressService';

export default function ShowsScreen({ navigation }: any) {
  const [shows, setShows] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    WordPressService.fetchShows().then(data => { setShows(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Card Shows</Text>
        <TouchableOpacity style={styles.calendarBtn}>
          <Ionicons name="calendar-outline" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {loading ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator color={Colors.accent} />
          </View>
        ) : (
          <View style={styles.showList}>
            {shows.map(show => (
              <TouchableOpacity key={show.id} style={styles.showCard} activeOpacity={0.85}>
                <View style={styles.showImageBox}>
                  {show.featuredImageURL ? (
                    <Image source={{ uri: show.featuredImageURL }} style={styles.showImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.showImage, { backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' }]}>
                      <Ionicons name="calendar" size={36} color={Colors.accent} />
                    </View>
                  )}
                  <View style={styles.showDateBadge}>
                    <Text style={styles.showDateText}>
                      {new Date(show.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                </View>
                <View style={styles.showInfo}>
                  <Text style={styles.showName}>{show.title.rendered}</Text>
                  <Text style={styles.showExcerpt} numberOfLines={2}>{show.excerpt.rendered}</Text>
                  <View style={styles.showFooter}>
                    <View style={styles.showTag}>
                      <Ionicons name="ticket-outline" size={12} color={Colors.accent} />
                      <Text style={styles.showTagText}>Card Show</Text>
                    </View>
                    <Text style={styles.showMore}>Details →</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            {shows.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={{ fontSize: 40 }}>📅</Text>
                <Text style={styles.emptyTitle}>No upcoming shows</Text>
                <Text style={styles.emptySub}>Check back soon for card shows in your area.</Text>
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
  calendarBtn: { padding: 8 },
  showList: { paddingHorizontal: Spacing.lg, gap: 12 },
  showCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadow.sm,
  },
  showImageBox: { position: 'relative' },
  showImage: { width: '100%', height: 160 },
  showDateBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: Colors.accent, borderRadius: Radius.md,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  showDateText: { color: '#000', fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  showInfo: { padding: Spacing.md },
  showName: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 6 },
  showExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginBottom: 10 },
  showFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  showTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  showTagText: { color: Colors.accent, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  showMore: { color: Colors.textSecondary, fontSize: FontSize.xs },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  emptySub: { color: Colors.textSecondary, fontSize: FontSize.base, textAlign: 'center' },
});
