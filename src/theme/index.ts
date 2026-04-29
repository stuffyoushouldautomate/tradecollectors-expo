// TradeCollectors Design System
// Cross-platform theme for Expo (iOS + Android)

export const Colors = {
  // Core brand
  background:   '#0A0A0F',
  surface:      '#111118',
  surface2:     '#1A1A24',
  surface3:     '#22222E',
  border:       '#2A2A38',
  borderLight:  '#3A3A4A',

  // Accent
  accent:       '#00E87A',
  accentDim:    '#00E87A22',
  accentDark:   '#00B85E',

  // Text
  textPrimary:  '#FFFFFF',
  textSecondary:'#8A8A9A',
  textTertiary: '#5A5A6A',

  // Status
  green:        '#00E87A',
  red:          '#FF4D6A',
  orange:       '#FF9500',
  blue:         '#0A84FF',
  purple:       '#BF5AF2',
  yellow:       '#FFD60A',

  // Price group colors (in-store comp)
  priceGray:    '#8A8A9A',
  priceBlue:    '#0A84FF',
  priceTeal:    '#32D74B',
  priceGreen:   '#00E87A',
  priceOrange:  '#FF9500',
  priceRed:     '#FF4D6A',

  // Manager theme (lighter)
  managerBg:    '#F2F2F7',
  managerSurface:'#FFFFFF',
  managerBorder: '#E5E5EA',
  managerText:   '#1C1C1E',
  managerSubtext:'#8E8E93',
};

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radius = {
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  xxl: 32,
  full: 999,
};

export const FontSize = {
  xs:    11,
  sm:    13,
  base:  15,
  md:    17,
  lg:    20,
  xl:    24,
  xxl:   28,
  xxxl:  34,
};

export const FontWeight = {
  regular:   '400' as const,
  medium:    '500' as const,
  semibold:  '600' as const,
  bold:      '700' as const,
  heavy:     '800' as const,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  accent: {
    shadowColor: '#00E87A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
};
