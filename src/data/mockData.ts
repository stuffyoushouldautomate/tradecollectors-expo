// TradeCollectors Mock Data
// Used for all screens until backend is connected

export type UserRole = 'collector' | 'shopManager' | 'showManager';
export type UserTier = 'Standard' | 'Collector' | 'Premium' | 'Pro' | 'Shop Partner';
export type Sport = 'Basketball' | 'Football' | 'Baseball' | 'Soccer' | 'Pokemon' | 'Other';
export type DealStatus = 'submitted' | 'reviewing' | 'offer_sent' | 'accepted' | 'declined' | 'completed';
export type PriceGroup = 'under5' | '5to10' | '10to25' | '25to50' | '50to100' | 'over100';

export interface TCUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarURL?: string;
  memberSince: string;
  tier: UserTier;
  role: UserRole;
  totalPortfolioValue: number;
  totalCards: number;
  totalDeals: number;
  creditsBalance: number;
}

export interface TradingCard {
  id: string;
  playerName: string;
  cardTitle: string;
  year: number;
  brand: string;
  setName: string;
  cardNumber: string;
  sport: Sport;
  currentValue: number;
  purchasePrice: number;
  grade?: string;
  gradeCompany?: string;
  imageURL?: string;
  isGraded: boolean;
  serialNumber?: string;
  population?: number;
}

export interface Deal {
  id: string;
  status: DealStatus;
  submittedAt: string;
  cards: TradingCard[];
  offerAmount?: number;
  marketValue: number;
  paymentMethod?: 'cash' | 'store_credit' | 'app_credit';
  shopName?: string;
  notes?: string;
}

export interface MysteryPack {
  id: string;
  name: string;
  description: string;
  price: number;
  creditsPrice?: number;
  sport: Sport | 'Mixed';
  cardCount: number;
  guaranteedHit: boolean;
  hitOdds?: string;
  odds?: { rarity: string; percentage: number }[];
  gradientColors: string[];
  accentColor: string;
  slotLabel: string;
  slotCode?: string;
  available: number;
  totalSlots: number;
  stockRemaining?: number;
  totalStock?: number;
  minValue: number;
  maxValue: number;
  rarity?: 'Common' | 'Rare' | 'Ultra Rare' | 'Legendary';
  isFeatured?: boolean;
}

export interface PackHistoryEntry {
  id: string;
  packName: string;
  openedAt: string;
  totalValue: number;
  paidAmount: number;
  cards: TradingCard[];
  isSealed: boolean;
}

export interface PartnerShop {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone?: string;
  website?: string;
  imageURL?: string;
  isSameDayPay: boolean;
  rating: number;
  reviewCount: number;
  specialties: string[];
}

export interface CardShow {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  venue: string;
  city: string;
  state: string;
  description?: string;
  imageURL?: string;
  vendorCount: number;
  admissionFee?: number;
  website?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'offer_received' | 'deal_accepted' | 'deal_declined' | 'price_alert' | 'new_pack' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface InStoreCard {
  id: string;
  playerName: string;
  cardTitle: string;
  imageURL?: string;
  aiPrice: number;
  priceGroup: PriceGroup;
  sport: Sport;
  isAnalyzing: boolean;
}

// ── MOCK INSTANCES ──────────────────────────────────────────────

export const currentUser: TCUser = {
  id: 'u1',
  username: 'jordanfan23',
  displayName: 'Marcus Williams',
  email: 'marcus@example.com',
  memberSince: '2022-03-15',
  tier: 'Premium',
  role: 'collector',
  totalPortfolioValue: 24850,
  totalCards: 847,
  totalDeals: 23,
  creditsBalance: 320,
};

export const shopManagerUser: TCUser = {
  ...currentUser,
  id: 'u2',
  displayName: 'Alex Rivera',
  role: 'shopManager',
  tier: 'Shop Partner',
};

export const showManagerUser: TCUser = {
  ...currentUser,
  id: 'u3',
  displayName: 'Jordan Lee',
  role: 'showManager',
  tier: 'Pro',
};

export const sampleCards: TradingCard[] = [
  {
    id: 'c1', playerName: 'Michael Jordan', cardTitle: '1986-87 Fleer #57 PSA 9',
    year: 1986, brand: 'Fleer', setName: 'Fleer Basketball', cardNumber: '57',
    sport: 'Basketball', currentValue: 18500, purchasePrice: 12000,
    grade: '9', gradeCompany: 'PSA', isGraded: true, population: 3241,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/00E87A?text=Jordan+RC',
  },
  {
    id: 'c2', playerName: 'Patrick Mahomes', cardTitle: '2017 Panini Prizm RC PSA 10',
    year: 2017, brand: 'Panini', setName: 'Prizm', cardNumber: '269',
    sport: 'Football', currentValue: 4200, purchasePrice: 2800,
    grade: '10', gradeCompany: 'PSA', isGraded: true, population: 892,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/0A84FF?text=Mahomes+RC',
  },
  {
    id: 'c3', playerName: 'Victor Wembanyama', cardTitle: '2023-24 Prizm Silver RC',
    year: 2023, brand: 'Panini', setName: 'Prizm', cardNumber: '201',
    sport: 'Basketball', currentValue: 320, purchasePrice: 180,
    isGraded: false,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/BF5AF2?text=Wemby+RC',
  },
  {
    id: 'c4', playerName: 'Charizard', cardTitle: '1999 Base Set Holo PSA 8',
    year: 1999, brand: 'Wizards', setName: 'Base Set', cardNumber: '4',
    sport: 'Pokemon', currentValue: 2100, purchasePrice: 800,
    grade: '8', gradeCompany: 'PSA', isGraded: true, population: 1204,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/FF9500?text=Charizard',
  },
  {
    id: 'c5', playerName: 'LeBron James', cardTitle: '2003-04 Topps Chrome RC BGS 9.5',
    year: 2003, brand: 'Topps', setName: 'Chrome', cardNumber: '111',
    sport: 'Basketball', currentValue: 6800, purchasePrice: 4200,
    grade: '9.5', gradeCompany: 'BGS', isGraded: true, population: 567,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/FFD60A?text=LeBron+RC',
  },
  {
    id: 'c6', playerName: 'Shohei Ohtani', cardTitle: '2018 Topps Update RC',
    year: 2018, brand: 'Topps', setName: 'Update', cardNumber: 'US1',
    sport: 'Baseball', currentValue: 890, purchasePrice: 350,
    isGraded: false,
    imageURL: 'https://via.placeholder.com/200x280/1A1A24/32D74B?text=Ohtani+RC',
  },
];

export const priceHistory = [
  { date: 'Apr', value: 18200 },
  { date: 'May', value: 19800 },
  { date: 'Jun', value: 21400 },
  { date: 'Jul', value: 20100 },
  { date: 'Aug', value: 22600 },
  { date: 'Sep', value: 23900 },
  { date: 'Oct', value: 22800 },
  { date: 'Nov', value: 24100 },
  { date: 'Dec', value: 23500 },
  { date: 'Jan', value: 25200 },
  { date: 'Feb', value: 24600 },
  { date: 'Mar', value: 24850 },
];

export const sportBreakdown = [
  { label: 'Basketball', value: 45, color: '#0A84FF' },
  { label: 'Football',   value: 22, color: '#FF9500' },
  { label: 'Pokemon',    value: 18, color: '#FFD60A' },
  { label: 'Baseball',   value: 10, color: '#32D74B' },
  { label: 'Other',      value: 5,  color: '#8A8A9A' },
];

export const sampleDeals: Deal[] = [
  {
    id: 'd1', status: 'offer_sent', submittedAt: '2026-03-20T14:30:00Z',
    cards: [sampleCards[0], sampleCards[2]],
    offerAmount: 18200, marketValue: 18820,
    paymentMethod: 'cash', shopName: 'Trade Oak Park',
  },
  {
    id: 'd2', status: 'reviewing', submittedAt: '2026-03-22T09:15:00Z',
    cards: [sampleCards[3]],
    marketValue: 2100, shopName: 'Trade Chicago',
  },
  {
    id: 'd3', status: 'completed', submittedAt: '2026-03-10T11:00:00Z',
    cards: [sampleCards[5]],
    offerAmount: 820, marketValue: 890,
    paymentMethod: 'store_credit', shopName: 'Trade Oak Park',
  },
];

export const allPacks: MysteryPack[] = [
  {
    id: 'p1', name: 'Rookie Rush', description: 'Loaded with top rookie cards from this season and beyond.',
    price: 49.99, sport: 'Basketball', cardCount: 5, guaranteedHit: true,
    hitOdds: '1:3', gradientColors: ['#0A84FF', '#0055CC'], accentColor: '#0A84FF',
    slotLabel: 'A1', available: 12, totalSlots: 50, minValue: 40, maxValue: 500,
  },
  {
    id: 'p2', name: 'Grail Hunter', description: 'Vintage hits. PSA-worthy pulls guaranteed.',
    price: 149.99, sport: 'Mixed', cardCount: 3, guaranteedHit: true,
    hitOdds: '1:1', gradientColors: ['#FFD60A', '#FF9500'], accentColor: '#FFD60A',
    slotLabel: 'B2', available: 5, totalSlots: 20, minValue: 100, maxValue: 5000,
  },
  {
    id: 'p3', name: 'Poke Vault', description: 'Vintage and modern Pokémon. Charizard odds inside.',
    price: 79.99, sport: 'Pokemon', cardCount: 8, guaranteedHit: false,
    hitOdds: '1:5', gradientColors: ['#FF9500', '#FF4D6A'], accentColor: '#FF9500',
    slotLabel: 'C3', available: 24, totalSlots: 100, minValue: 50, maxValue: 2000,
  },
  {
    id: 'p4', name: 'Touchdown Pack', description: 'NFL stars, rookies, and auto possibilities.',
    price: 34.99, sport: 'Football', cardCount: 6, guaranteedHit: false,
    hitOdds: '1:6', gradientColors: ['#32D74B', '#00B85E'], accentColor: '#32D74B',
    slotLabel: 'D4', available: 30, totalSlots: 75, minValue: 25, maxValue: 400,
  },
];

export const packHistory: PackHistoryEntry[] = [
  {
    id: 'ph1', packName: 'Grail Hunter', openedAt: '2026-03-15T20:00:00Z',
    totalValue: 1240, paidAmount: 149.99,
    cards: [sampleCards[0], sampleCards[4]], isSealed: false,
  },
  {
    id: 'ph2', packName: 'Rookie Rush', openedAt: '2026-03-10T18:30:00Z',
    totalValue: 380, paidAmount: 49.99,
    cards: [sampleCards[2], sampleCards[5]], isSealed: false,
  },
  {
    id: 'ph3', packName: 'Poke Vault', openedAt: '', paidAmount: 79.99,
    totalValue: 0, cards: [], isSealed: true,
  },
];

export const partnerShops: PartnerShop[] = [
  {
    id: 's1', name: 'Trade Oak Park', address: '123 Lake St', city: 'Oak Park',
    state: 'IL', phone: '(708) 555-0101', isSameDayPay: true,
    rating: 4.9, reviewCount: 312, specialties: ['Basketball', 'Vintage', 'PSA Grading'],
  },
  {
    id: 's2', name: 'Trade Chicago', address: '456 Michigan Ave', city: 'Chicago',
    state: 'IL', phone: '(312) 555-0202', isSameDayPay: true,
    rating: 4.8, reviewCount: 218, specialties: ['Football', 'Pokemon', 'Bulk'],
  },
  {
    id: 's3', name: 'Trade Naperville', address: '789 Main St', city: 'Naperville',
    state: 'IL', phone: '(630) 555-0303', isSameDayPay: false,
    rating: 4.7, reviewCount: 145, specialties: ['Baseball', 'Modern', 'BGS Grading'],
  },
];

export const cardShows: CardShow[] = [
  {
    id: 'sh1', name: 'Chicago Card Show Spring 2026', date: '2026-04-12',
    endDate: '2026-04-13', venue: 'Donald E. Stephens Convention Center',
    city: 'Rosemont', state: 'IL', vendorCount: 120, admissionFee: 5,
    description: 'The Midwest\'s premier trading card show. 120+ vendors, grading on-site.',
  },
  {
    id: 'sh2', name: 'Oak Park Collectors Fair', date: '2026-05-03',
    venue: 'Oak Park Civic Center', city: 'Oak Park', state: 'IL',
    vendorCount: 45, admissionFee: 0,
    description: 'Free admission. Local collectors and dealers. Family friendly.',
  },
];

export const notifications: AppNotification[] = [
  {
    id: 'n1', title: 'Offer Received!', body: 'Trade Oak Park sent an offer of $18,200 for your 2-card submission.',
    type: 'offer_received', isRead: false, createdAt: '2026-03-24T10:00:00Z',
  },
  {
    id: 'n2', title: 'Price Alert', body: 'Your Michael Jordan Fleer RC is up 4.2% today.',
    type: 'price_alert', isRead: false, createdAt: '2026-03-24T08:30:00Z',
  },
  {
    id: 'n3', title: 'New Pack Drop', body: 'Grail Hunter packs are back — only 5 left!',
    type: 'new_pack', isRead: true, createdAt: '2026-03-23T16:00:00Z',
  },
  {
    id: 'n4', title: 'Deal Completed', body: 'Your Ohtani RC deal has been completed. $820 store credit added.',
    type: 'deal_accepted', isRead: true, createdAt: '2026-03-10T12:00:00Z',
  },
];

export const getPriceGroupColor = (group: PriceGroup): string => {
  const map: Record<PriceGroup, string> = {
    under5:   '#8A8A9A',
    '5to10':  '#0A84FF',
    '10to25': '#32D74B',
    '25to50': '#00E87A',
    '50to100':'#FF9500',
    over100:  '#FF4D6A',
  };
  return map[group];
};

export const getPriceGroupLabel = (group: PriceGroup): string => {
  const map: Record<PriceGroup, string> = {
    under5:   '< $5',
    '5to10':  '$5–10',
    '10to25': '$10–25',
    '25to50': '$25–50',
    '50to100':'$50–100',
    over100:  '$100+',
  };
  return map[group];
};

export const getPriceGroup = (price: number): PriceGroup => {
  if (price < 5) return 'under5';
  if (price < 10) return '5to10';
  if (price < 25) return '10to25';
  if (price < 50) return '25to50';
  if (price < 100) return '50to100';
  return 'over100';
};
