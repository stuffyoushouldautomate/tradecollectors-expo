# TradeCollectors — Expo Go App

Cross-platform iOS & Android app built with **Expo + React Native + TypeScript**.  
Same design DNA as the SwiftUI version, adapted for Expo Go compatibility.

---

## Quick Start

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start Expo dev server
npx expo start

# Scan QR code with Expo Go app on your phone
# Or press 'i' for iOS Simulator / 'a' for Android Emulator
```

---

## Project Structure

```
TradeCollectors-Expo/
├── App.tsx                          # Entry point
├── src/
│   ├── theme/index.ts               # Design system (colors, spacing, typography)
│   ├── data/mockData.ts             # All mock data + TypeScript interfaces
│   ├── services/wordpressService.ts # WordPress REST API (insights.tradecollectors.com)
│   ├── components/index.tsx         # Shared UI components
│   ├── navigation/index.tsx         # React Navigation (tabs + stacks)
│   └── screens/
│       ├── Onboarding/              # Splash + Onboarding
│       ├── Collector/               # Dashboard, Portfolio, CardDetail, Notifications
│       ├── Scanner/                 # Card Scanner with camera
│       ├── Market/                  # Market Insights (WordPress) + Post Detail
│       ├── Deals/                   # Deals list, Deal Detail, Sell Submission
│       ├── MysteryPacks/            # Vending machine, Pack Reveal, Pack History
│       ├── Shops/                   # Shop Network (WordPress)
│       ├── Shows/                   # Card Shows (WordPress tc_show CPT)
│       ├── Activity/                # eBay Activity feed (WordPress auctions cat)
│       ├── Profile/                 # Profile + Settings
│       └── Manager/                 # Shop Manager + Show Manager dashboards
```

---

## Screens (28 total)

### Collector App
| Screen | Description |
|--------|-------------|
| SplashScreen | Animated TC logo |
| OnboardingScreen | 3-step feature walkthrough |
| DashboardScreen | Portfolio chart, stats, active deals, market feed |
| PortfolioScreen | Donut chart, card list with filters/sort |
| CardDetailScreen | Price history, grade breakdown, AI analysis |
| NotificationsScreen | Grouped notification feed |
| CardScannerScreen | Camera with animated viewfinder, upload queue |
| MarketInsightsScreen | Live WordPress feed (excludes auctions) |
| PostDetailScreen | Full article view with author "Trade" |
| DealsScreen | All deals with status badges |
| DealDetailScreen | Offer card, payment selection, timeline |
| SellSubmissionScreen | 3-step sell flow |
| MysteryPacksScreen | MOMA-style vending machine grid |
| PackRevealScreen | Cinematic card reveal with 3D flip |
| PackHistoryScreen | Opened packs gallery with ROI stats |
| ShopNetworkScreen | Partner shops (live WordPress) |
| ShowsScreen | Card shows (live WordPress tc_show CPT) |
| EbayActivityScreen | eBay/Auctions activity feed |
| ProfileScreen | User stats, credits, settings menu |
| SettingsScreen | Preferences, notifications, support |

### Manager Dashboards
| Screen | Description |
|--------|-------------|
| ShopManagerDashboardScreen | Stats, deals, messages, quick actions |
| InStoreCompScreen | AI scan → color-coded price groups → deal organizer |
| CollectorManagementScreen | Search/select/create collector accounts |
| ShowManagerDashboardScreen | Event stats, vendor list, show tools |

---

## WordPress Integration

**Base URL:** `https://insights.tradecollectors.com/wp-json/wp/v2`

| Feed | Endpoint | Used In |
|------|----------|---------|
| Market Insights | `/posts?categories_exclude=6&_embed=1` | MarketInsightsScreen |
| Card Shops | `/posts?categories=343&_embed=1` | ShopNetworkScreen |
| Card Shows | `/tc_show?_embed=1` | ShowsScreen |
| eBay Activity | `/posts?categories=6&_embed=1` | EbayActivityScreen |

All posts display **author as "Trade"** regardless of WordPress author.

---

## Design System

| Token | Value |
|-------|-------|
| Background | `#0A0A0F` |
| Surface | `#141420` |
| Accent (green) | `#00E87A` |
| Blue | `#0A84FF` |
| Purple | `#BF5AF2` |
| Orange | `#FF9500` |
| Red | `#FF4D6A` |
| Font | System (SF Pro on iOS, Roboto on Android) |

---

## Key Packages

| Package | Purpose |
|---------|---------|
| `react-native-gifted-charts` | Line, area, pie/donut charts |
| `expo-linear-gradient` | Gradient backgrounds |
| `expo-blur` | Blur effects |
| `expo-camera` | Card scanner camera |
| `expo-haptics` | Tactile feedback |
| `@react-navigation/bottom-tabs` | Tab navigation |
| `@react-navigation/stack` | Stack navigation |
| `react-native-reanimated` | Smooth animations |

---

## Role-Based Navigation

The app routes to different experiences based on `currentUser.role`:

- `collector` → Main tab app (Dashboard, Portfolio, Scanner, Market, Deals, Packs, Profile)
- `shopManager` → ShopManagerDashboardScreen
- `showManager` → ShowManagerDashboardScreen

To preview manager views, change `role` in `src/data/mockData.ts`:
```ts
export const currentUser: TCUser = {
  ...
  role: 'shopManager', // or 'showManager' or 'collector'
};
```

---

## Backend Integration (Next Steps)

1. **Supabase Auth** → Replace `currentUser` mock with `supabase.auth.getUser()`
2. **Supabase DB** → Replace `sampleCards`, `sampleDeals` with real queries
3. **OpenAI Vision** → Wire up `CardScannerScreen` to GPT-4o for card identification
4. **WordPress** → Already live — just call `WordPressService` methods in screens
