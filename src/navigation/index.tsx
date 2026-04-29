import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight } from '../theme';

// ── Onboarding ────────────────────────────────────────────────
import SplashScreen from '../screens/Onboarding/SplashScreen';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';

// ── Collector ─────────────────────────────────────────────────
import DashboardScreen from '../screens/Collector/DashboardScreen';
import PortfolioScreen from '../screens/Collector/PortfolioScreen';
import CardDetailScreen from '../screens/Collector/CardDetailScreen';
import NotificationsScreen from '../screens/Collector/NotificationsScreen';

// ── Scanner ───────────────────────────────────────────────────
import CardScannerScreen from '../screens/Scanner/CardScannerScreen';

// ── Market ────────────────────────────────────────────────────
import MarketInsightsScreen from '../screens/Market/MarketInsightsScreen';
import PostDetailScreen from '../screens/Market/PostDetailScreen';

// ── Deals ─────────────────────────────────────────────────────
import DealsScreen from '../screens/Deals/DealsScreen';
import DealDetailScreen from '../screens/Deals/DealDetailScreen';
import SellSubmissionScreen from '../screens/Deals/SellSubmissionScreen';

// ── Mystery Packs ─────────────────────────────────────────────
import MysteryPacksScreen from '../screens/MysteryPacks/MysteryPacksScreen';
import PackRevealScreen from '../screens/MysteryPacks/PackRevealScreen';
import PackHistoryScreen from '../screens/MysteryPacks/PackHistoryScreen';

// ── Shops / Shows / Activity ──────────────────────────────────
import ShopNetworkScreen from '../screens/Shops/ShopNetworkScreen';
import ShowsScreen from '../screens/Shows/ShowsScreen';
import EbayActivityScreen from '../screens/Activity/EbayActivityScreen';

// ── Profile ───────────────────────────────────────────────────
import ProfileScreen from '../screens/Profile/ProfileScreen';
import SettingsScreen from '../screens/Profile/SettingsScreen';

// ── Manager ───────────────────────────────────────────────────
import ShopManagerDashboardScreen from '../screens/Manager/ShopManagerDashboardScreen';
import ShowManagerDashboardScreen from '../screens/Manager/ShowManagerDashboardScreen';
import InStoreCompScreen from '../screens/Manager/InStoreCompScreen';
import CollectorManagementScreen from '../screens/Manager/CollectorManagementScreen';

// ── Demo role — swap to test different dashboards ─────────────
// Options: 'collector' | 'shopManager' | 'showManager'
const DEMO_ROLE: 'collector' | 'shopManager' | 'showManager' = 'collector';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const tabBarStyle = {
  backgroundColor: Colors.surface,
  borderTopColor: Colors.border,
  borderTopWidth: 1,
  paddingBottom: Platform.OS === 'ios' ? 20 : 8,
  paddingTop: 8,
  height: Platform.OS === 'ios' ? 84 : 64,
};

const managerTabBarStyle = {
  backgroundColor: Colors.managerSurface,
  borderTopColor: Colors.managerBorder,
  borderTopWidth: 1,
  paddingBottom: Platform.OS === 'ios' ? 20 : 8,
  paddingTop: 8,
  height: Platform.OS === 'ios' ? 84 : 64,
};

// ── Collector Tab Navigator ───────────────────────────────────
function CollectorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarLabelStyle: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home:      'home',
            Portfolio: 'albums',
            Scanner:   'scan',
            Market:    'bar-chart',
            Deals:     'pricetag',
          };
          return <Ionicons name={icons[route.name] ?? 'circle'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"      component={DashboardScreen} />
      <Tab.Screen name="Portfolio" component={PortfolioScreen} />
      <Tab.Screen name="Scanner"   component={CardScannerScreen} />
      <Tab.Screen name="Market"    component={MarketInsightsScreen} />
      <Tab.Screen name="Deals"     component={DealsScreen} />
    </Tab.Navigator>
  );
}

// ── Shop Manager Tab Navigator ────────────────────────────────
function ShopManagerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: managerTabBarStyle,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.managerSubtext,
        tabBarLabelStyle: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Dashboard:  'grid',
            Comp:       'scan-circle',
            Collectors: 'people',
            Messages:   'chatbubbles',
          };
          return <Ionicons name={icons[route.name] ?? 'circle'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard"  component={ShopManagerDashboardScreen} />
      <Tab.Screen name="Comp"       component={InStoreCompScreen} />
      <Tab.Screen name="Collectors" component={CollectorManagementScreen} />
      <Tab.Screen name="Messages"   component={NotificationsScreen} />
    </Tab.Navigator>
  );
}

// ── Show Manager Tab Navigator ────────────────────────────────
function ShowManagerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: managerTabBarStyle,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.managerSubtext,
        tabBarLabelStyle: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Dashboard: 'grid',
            Vendors:   'storefront',
            Broadcast: 'megaphone',
            Settings:  'settings',
          };
          return <Ionicons name={icons[route.name] ?? 'circle'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={ShowManagerDashboardScreen} />
      <Tab.Screen name="Vendors"   component={ShopNetworkScreen} />
      <Tab.Screen name="Broadcast" component={NotificationsScreen} />
      <Tab.Screen name="Settings"  component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// ── Root Stack ────────────────────────────────────────────────
export default function AppNavigator() {
  const RoleTabs =
    DEMO_ROLE === 'shopManager' ? ShopManagerTabs :
    DEMO_ROLE === 'showManager' ? ShowManagerTabs :
    CollectorTabs;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Onboarding */}
        <Stack.Screen name="Splash"      component={SplashScreen} />
        <Stack.Screen name="Onboarding"  component={OnboardingScreen} />

        {/* Main role-based tabs */}
        <Stack.Screen name="Main" component={RoleTabs} />

        {/* Collector modals / detail */}
        <Stack.Screen name="CardDetail"      component={CardDetailScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="DealDetail"      component={DealDetailScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="SellSubmission"  component={SellSubmissionScreen}
          options={{ presentation: 'modal' }} />
        <Stack.Screen name="Notifications"   component={NotificationsScreen}
          options={{ presentation: 'card' }} />

        {/* Mystery Packs */}
        <Stack.Screen name="MysteryPacks"    component={MysteryPacksScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="PackReveal"      component={PackRevealScreen}
          options={{ presentation: 'modal' }} />
        <Stack.Screen name="PackHistory"     component={PackHistoryScreen}
          options={{ presentation: 'card' }} />

        {/* Shops / Shows / Activity */}
        <Stack.Screen name="Shops"           component={ShopNetworkScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="Shows"           component={ShowsScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="EbayActivity"    component={EbayActivityScreen}
          options={{ presentation: 'card' }} />

        {/* Market */}
        <Stack.Screen name="PostDetail"      component={PostDetailScreen}
          options={{ presentation: 'card' }} />

        {/* Profile */}
        <Stack.Screen name="Profile"         component={ProfileScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="Settings"        component={SettingsScreen}
          options={{ presentation: 'modal' }} />

        {/* Manager screens (accessible from manager tabs) */}
        <Stack.Screen name="InStoreComp"     component={InStoreCompScreen}
          options={{ presentation: 'card' }} />
        <Stack.Screen name="CollectorMgmt"   component={CollectorManagementScreen}
          options={{ presentation: 'card' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
