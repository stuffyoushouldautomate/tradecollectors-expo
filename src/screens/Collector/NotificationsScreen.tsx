import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';
import { notifications, AppNotification } from '../../data/mockData';

const iconMap: Record<AppNotification['type'], { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  offer_received: { icon: 'pricetag', color: Colors.accent },
  deal_accepted:  { icon: 'checkmark-circle', color: Colors.green },
  deal_declined:  { icon: 'close-circle', color: Colors.red },
  price_alert:    { icon: 'trending-up', color: Colors.blue },
  new_pack:       { icon: 'cube', color: Colors.yellow },
  system:         { icon: 'information-circle', color: Colors.textSecondary },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function NotificationsScreen({ navigation }: any) {
  const [items, setItems] = useState(notifications);

  const markAllRead = () => setItems(items.map(n => ({ ...n, isRead: true })));
  const unread = items.filter(n => !n.isRead).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unread > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {unread > 0 && (
          <View style={styles.unreadBanner}>
            <Text style={styles.unreadText}>{unread} unread notification{unread > 1 ? 's' : ''}</Text>
          </View>
        )}

        {items.map(n => {
          const { icon, color } = iconMap[n.type];
          return (
            <TouchableOpacity
              key={n.id}
              style={[styles.notifRow, !n.isRead && styles.notifRowUnread]}
              activeOpacity={0.8}
              onPress={() => setItems(items.map(i => i.id === n.id ? { ...i, isRead: true } : i))}
            >
              <View style={[styles.notifIcon, { backgroundColor: color + '22' }]}>
                <Ionicons name={icon} size={22} color={color} />
              </View>
              <View style={styles.notifContent}>
                <Text style={styles.notifTitle}>{n.title}</Text>
                <Text style={styles.notifBody}>{n.body}</Text>
                <Text style={styles.notifTime}>{timeAgo(n.createdAt)}</Text>
              </View>
              {!n.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          );
        })}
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
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy, marginLeft: 8 },
  markAllText: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  unreadBanner: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.sm,
    backgroundColor: Colors.accent + '15', borderRadius: Radius.md,
    padding: Spacing.sm, borderWidth: 1, borderColor: Colors.accent + '30',
  },
  unreadText: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: FontWeight.semibold, textAlign: 'center' },
  notifRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  notifRowUnread: { backgroundColor: Colors.surface + '80' },
  notifIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  notifContent: { flex: 1 },
  notifTitle: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  notifBody: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 4, lineHeight: 18 },
  notifTime: { color: Colors.textTertiary, fontSize: FontSize.xs, marginTop: 6 },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.accent, marginTop: 4, flexShrink: 0,
  },
});
