import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../theme';

function SettingRow({ icon, label, value, onPress, toggle, toggleValue, onToggle, color, danger }: any) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={toggle ? 1 : 0.7}>
      <View style={[styles.settingIcon, { backgroundColor: (color || Colors.textSecondary) + '22' }]}>
        <Ionicons name={icon} size={18} color={color || Colors.textSecondary} />
      </View>
      <Text style={[styles.settingLabel, danger && { color: Colors.red }]}>{label}</Text>
      {toggle ? (
        <Switch value={toggleValue} onValueChange={onToggle} trackColor={{ false: Colors.surface3, true: Colors.accent }} thumbColor="#fff" />
      ) : (
        <View style={styles.settingRight}>
          {value && <Text style={styles.settingValue}>{value}</Text>}
          <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }: any) {
  const [pushNotifs, setPushNotifs] = useState(true);
  const [dealAlerts, setDealAlerts] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(false);
  const [marketDigest, setMarketDigest] = useState(true);
  const [biometric, setBiometric] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Account */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.section}>
          <SettingRow icon="person-outline" label="Edit Profile" color={Colors.blue} onPress={() => {}} />
          <SettingRow icon="shield-checkmark-outline" label="Verification" value="Verified" color={Colors.accent} onPress={() => {}} />
          <SettingRow icon="card-outline" label="Payment Methods" color={Colors.purple} onPress={() => {}} />
          <SettingRow icon="wallet-outline" label="TC Credits" value="$42.50" color={Colors.yellow} onPress={() => {}} />
        </View>

        {/* Notifications */}
        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.section}>
          <SettingRow icon="notifications-outline" label="Push Notifications" color={Colors.blue} toggle toggleValue={pushNotifs} onToggle={setPushNotifs} />
          <SettingRow icon="pricetag-outline" label="Deal Alerts" color={Colors.accent} toggle toggleValue={dealAlerts} onToggle={setDealAlerts} />
          <SettingRow icon="trending-up-outline" label="Price Alerts" color={Colors.orange} toggle toggleValue={priceAlerts} onToggle={setPriceAlerts} />
          <SettingRow icon="newspaper-outline" label="Market Digest" color={Colors.purple} toggle toggleValue={marketDigest} onToggle={setMarketDigest} />
        </View>

        {/* Privacy & Security */}
        <Text style={styles.sectionLabel}>PRIVACY & SECURITY</Text>
        <View style={styles.section}>
          <SettingRow icon="finger-print-outline" label="Biometric Login" color={Colors.blue} toggle toggleValue={biometric} onToggle={setBiometric} />
          <SettingRow icon="lock-closed-outline" label="Change Password" color={Colors.textSecondary} onPress={() => {}} />
          <SettingRow icon="eye-off-outline" label="Privacy Settings" color={Colors.textSecondary} onPress={() => {}} />
        </View>

        {/* App */}
        <Text style={styles.sectionLabel}>APP</Text>
        <View style={styles.section}>
          <SettingRow icon="star-outline" label="Rate TradeCollectors" color={Colors.yellow} onPress={() => {}} />
          <SettingRow icon="help-circle-outline" label="Help & Support" color={Colors.blue} onPress={() => {}} />
          <SettingRow icon="document-text-outline" label="Terms of Service" color={Colors.textSecondary} onPress={() => {}} />
          <SettingRow icon="shield-outline" label="Privacy Policy" color={Colors.textSecondary} onPress={() => {}} />
          <SettingRow icon="information-circle-outline" label="App Version" value="1.0.0" color={Colors.textSecondary} onPress={() => {}} />
        </View>

        {/* Danger Zone */}
        <Text style={styles.sectionLabel}>ACCOUNT ACTIONS</Text>
        <View style={styles.section}>
          <SettingRow icon="log-out-outline" label="Sign Out" danger onPress={() => {}} />
          <SettingRow icon="trash-outline" label="Delete Account" danger onPress={() => {}} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: 8, width: 40 },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.heavy },
  sectionLabel: { color: Colors.textTertiary, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 8 },
  section: { backgroundColor: Colors.surface, borderRadius: Radius.xl, marginHorizontal: Spacing.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.base },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  settingValue: { color: Colors.textSecondary, fontSize: FontSize.sm },
});
