import { MaterialIcons } from '@expo/vector-icons';

export interface TransactionIconConfig {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: {
    light: string;
    dark: string;
  };
}

// Centralized transaction → icon/color mapping
export const transactionIcons: Record<string, TransactionIconConfig> = {
  // Food & Groceries
  groceries: {
    icon: 'shopping-cart',
    color: { light: '#FF6B35', dark: '#FF8A65' }, // Orange
  },
  food: {
    icon: 'restaurant',
    color: { light: '#E91E63', dark: '#F06292' }, // Pink
  },
  food_dining: {
    icon: 'restaurant',
    color: { light: '#E91E63', dark: '#F06292' }, // Pink
  },

  // Transport
  transport: {
    icon: 'directions-car',
    color: { light: '#9C27B0', dark: '#BA68C8' }, // Purple
  },
  transportation: {
    icon: 'directions-car',
    color: { light: '#9C27B0', dark: '#BA68C8' }, // Purple
  },

  // Transfer (OUT = To someone)
  transfer_out: {
    icon: 'arrow-upward',
    color: { light: '#F44336', dark: '#EF5350' }, // Red
  },

  // Transfer (IN = From someone)
  transfer_in: {
    icon: 'arrow-downward',
    color: { light: '#4CAF50', dark: '#66BB6A' }, // Green
  },

  // General Transfer fallback
  transfer: {
    icon: 'swap-horiz',
    color: { light: '#607D8B', dark: '#78909C' }, // Blue Gray
  },

  // Bills
  bills: {
    icon: 'receipt',
    color: { light: '#FF9800', dark: '#FFB74D' }, // Orange
  },
  bill_payment: {
    icon: 'receipt',
    color: { light: '#FF9800', dark: '#FFB74D' }, // Orange
  },
  utility_payment: {
    icon: 'flash-on',
    color: { light: '#FFC107', dark: '#FFD54F' }, // Amber
  },

  // Savings / Goals
  savings: {
    icon: 'savings',
    color: { light: '#2196F3', dark: '#42A5F5' }, // Blue
  },

  // Investments
  investments: {
    icon: 'trending-up',
    color: { light: '#673AB7', dark: '#9575CD' }, // Deep Purple
  },
  investment: {
    icon: 'trending-up',
    color: { light: '#673AB7', dark: '#9575CD' }, // Deep Purple
  },

  // Shopping
  shopping: {
    icon: 'shopping-bag',
    color: { light: '#E91E63', dark: '#F06292' }, // Pink
  },

  // Entertainment
  entertainment: {
    icon: 'movie',
    color: { light: '#3F51B5', dark: '#5C6BC0' }, // Indigo
  },

  // Income & refunds
  income: {
    icon: 'account-balance-wallet',
    color: { light: '#4CAF50', dark: '#66BB6A' }, // Green
  },
  salary: {
    icon: 'work',
    color: { light: '#009688', dark: '#26A69A' }, // Teal
  },
  refund: {
    icon: 'undo',
    color: { light: '#FF5722', dark: '#FF7043' }, // Deep Orange
  },

  // Security & fees
  security: {
    icon: 'security',
    color: { light: '#795548', dark: '#8D6E63' }, // Brown
  },
  fee: {
    icon: 'attach-money',
    color: { light: '#F44336', dark: '#EF5350' }, // Red
  },

  // Payment
  payment: {
    icon: 'payment',
    color: { light: '#2196F3', dark: '#42A5F5' }, // Blue
  },

  // Default fallback
  default: {
    icon: 'help-outline',
    color: { light: '#607D8B', dark: '#78909C' }, // Blue Gray
  },
};

/**
 * Normalize a string (category/type) → key format
 */
const normalizeKey = (value?: string): string | undefined => {
  if (!value) return undefined;
  return value.toLowerCase().replace(/[^a-z0-9]/g, '_');
};

/**
 * Get full transaction icon config
 */
export const getTransactionIconConfig = (
  category?: string,
  type?: string,
  theme: 'light' | 'dark' = 'light'
): TransactionIconConfig => {
  const categoryKey = normalizeKey(category);
  const typeKey = normalizeKey(type);

  // Try category first
  if (categoryKey && transactionIcons[categoryKey]) {
    return transactionIcons[categoryKey];
  }

  // Handle special category names
  switch (category?.toLowerCase()) {
    case 'food & dining':
      return transactionIcons.food_dining;
    case 'utilities':
      return transactionIcons.utility_payment;
    case 'bills':
      return transactionIcons.bill_payment;
    case 'shopping':
      return transactionIcons.shopping;
    case 'transportation':
      return transactionIcons.transportation;
    case 'entertainment':
      return transactionIcons.entertainment;
    case 'income':
      return transactionIcons.income;
  }

  // Then try type
  if (typeKey && transactionIcons[typeKey]) {
    return transactionIcons[typeKey];
  }

  // Default fallback
  return transactionIcons.default;
};

/**
 * Get transaction color (theme-aware)
 */
export const getTransactionColor = (
  category?: string,
  type?: string,
  theme: 'light' | 'dark' = 'light'
): string => {
  const config = getTransactionIconConfig(category, type, theme);
  return config.color[theme];
};

/**
 * Get transaction icon name
 */
export const getTransactionIcon = (
  category?: string,
  type?: string
): keyof typeof MaterialIcons.glyphMap => {
  const config = getTransactionIconConfig(category, type);
  return config.icon;
};
