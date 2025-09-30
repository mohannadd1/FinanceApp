import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  RefreshControl,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons, Feather, Ionicons } from '@expo/vector-icons';
import apiService, { Transaction } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeAlert } from '../components/ThemeAlertManager';

const { width, height } = Dimensions.get('window');

const billConfig: Record<string, {
  iconLib: any;
  iconName: string;
  gradient: string[];
  shape: "circle" | "square" | "rounded" | "diamond" | "hexagon" | "droplet";
}> = {
  Electricity: {
    iconLib: MaterialCommunityIcons,
    iconName: "flash",
    gradient: ["#FFD700", "#FFA500", "#FF8C00"],
    shape: "circle",
  },
  Water: {
    iconLib: MaterialCommunityIcons,
    iconName: "water-pump",
    gradient: ["#90EE90", "#32CD32", "#228B22"],
    shape: "droplet",
  },
  Internet: {
    iconLib: MaterialCommunityIcons,
    iconName: "wifi",
    gradient: ["#9370DB", "#8A2BE2", "#4B0082"],
    shape: "hexagon",
  },
  Rent: {
    iconLib: MaterialCommunityIcons,
    iconName: "home-city",
    gradient: ["#32CD32", "#228B22", "#006400"],
    shape: "rounded",
  },
  Phone: {
    iconLib: MaterialCommunityIcons,
    iconName: "cellphone",
    gradient: ["#FF6347", "#FF4500", "#DC143C"],
    shape: "circle",
  },
  Mobile: {
    iconLib: MaterialCommunityIcons,
    iconName: "cellphone",
    gradient: ["#8B5CF6", "#7C3AED", "#6D28D9"],
    shape: "circle",
  },
  Gas: {
    iconLib: MaterialCommunityIcons,
    iconName: "fire",
    gradient: ["#FF69B4", "#FF1493", "#C71585"],
    shape: "diamond",
  },
  Insurance: {
    iconLib: MaterialCommunityIcons,
    iconName: "shield-check",
    gradient: ["#4169E1", "#0000FF", "#0000CD"],
    shape: "circle",
  },
  Credit: {
    iconLib: MaterialCommunityIcons,
    iconName: "credit-card",
    gradient: ["#FFD700", "#FFA500", "#FF8C00"],
    shape: "rounded",
  },
  Entertainment: {
    iconLib: MaterialCommunityIcons,
    iconName: "movie",
    gradient: ["#FF1493", "#FF69B4", "#FFB6C1"],
    shape: "square",
  },
  Healthcare: {
    iconLib: MaterialCommunityIcons,
    iconName: "medical-bag",
    gradient: ["#00FF7F", "#32CD32", "#228B22"],
    shape: "circle",
  },
  Food: {
    iconLib: MaterialCommunityIcons,
    iconName: "food",
    gradient: ["#FF4500", "#FF6347", "#FF7F50"],
    shape: "rounded",
  },
  Transport: {
    iconLib: MaterialCommunityIcons,
    iconName: "car",
    gradient: ["#1E90FF", "#0000FF", "#0000CD"],
    shape: "square",
  },
  Education: {
    iconLib: MaterialCommunityIcons,
    iconName: "school",
    gradient: ["#9370DB", "#8A2BE2", "#4B0082"],
    shape: "hexagon",
  },
  Shopping: {
    iconLib: MaterialCommunityIcons,
    iconName: "shopping",
    gradient: ["#FF69B4", "#FF1493", "#C71585"],
    shape: "circle",
  },
  Default: {
    iconLib: MaterialCommunityIcons,
    iconName: "receipt",
    gradient: ["#708090", "#2F4F4F", "#696969"],
    shape: "square",
  },
};

interface BillPaymentHistoryScreenProps {
  onBack: () => void;
}

const BillPaymentHistoryScreen: React.FC<BillPaymentHistoryScreenProps> = ({ onBack }) => {
  const { theme, colors } = useTheme();
  const { showError } = useThemeAlert();
  const styles = getStyles(theme);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBillPaymentHistory();
  }, []);

  const loadBillPaymentHistory = async () => {
    try {
      setIsLoading(true);
      const billTransactions = await apiService.getBillPaymentHistory();
      setTransactions(billTransactions);
    } catch (error) {
      console.error('Failed to load bill payment history:', error);
      showError('Error', 'Failed to load bill payment history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBillPaymentHistory();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EGP',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today ' + date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday ' + date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }) + ' ' + date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    }
  };

  const getBillConfig = (category: string) => {
    // Map category names to config keys
    const categoryMap: Record<string, string> = {
      'Utilities': 'Electricity',
      'Electricity': 'Electricity',
      'Mobile': 'Mobile',
      'Phone': 'Phone',
      'Water': 'Water',
      'Internet': 'Internet',
      'Rent': 'Rent',
      'Gas': 'Gas',
      'Insurance': 'Insurance',
      'Credit': 'Credit',
      'Entertainment': 'Entertainment',
      'Healthcare': 'Healthcare',
      'Food': 'Food',
      'Transport': 'Transport',
      'Education': 'Education',
      'Shopping': 'Shopping',
    };
    
    const configKey = categoryMap[category] || 'Default';
    return billConfig[configKey];
  };

  const getShapeStyle = (shape: string) => {
    switch (shape) {
      case 'circle':
        return { borderRadius: 20 };
      case 'square':
        return { borderRadius: 4 };
      case 'rounded':
        return { borderRadius: 12 };
      case 'diamond':
        return { 
          borderRadius: 4,
          transform: [{ rotate: '45deg' }]
        };
      case 'hexagon':
        return { borderRadius: 8 };
      case 'droplet':
        return { borderRadius: 20 };
      default:
        return { borderRadius: 20 };
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionCardContainer}>
      <BlurView intensity={20} style={styles.transactionCard}>
        <View style={styles.transactionHeader}>
          <View style={styles.transactionIcon}>
            <LinearGradient
              colors={getBillConfig(item.category).gradient as any}
              style={[styles.transactionIconGradient, getShapeStyle(getBillConfig(item.category).shape)]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {React.createElement(getBillConfig(item.category).iconLib, {
                name: getBillConfig(item.category).iconName,
                size: 20,
                color: "#fff"
              })}
            </LinearGradient>
          </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionCategory}>{item.category}</Text>
        </View>
        <View style={styles.transactionAmount}>
          <Text style={[styles.amountText, { color: '#F44336' }]}>
            -{formatCurrency(item.amount)}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: '#4CAF50' }]}>
            <Text style={styles.statusText}>Paid</Text>
          </View>
        </View>
        </View>
        <Text style={styles.transactionDate}>{formatDate(item.occurredAt)}</Text>
      </BlurView>
    </View>
  );

  if (isLoading) {
    return (
      <LinearGradient
        colors={['#3B82F6', '#A7F3D0', '#8B5CF6']}
        style={styles.loadingContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.loadingText}>Loading bill payment history...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={colors.gradient as any}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bill Payment History</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Summary */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Paid</Text>
            <Text style={[styles.summaryAmount, { color: '#F44336' }]}>
              {formatCurrency(transactions.reduce((sum, t) => sum + t.amount, 0))}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Bills</Text>
            <Text style={[styles.summaryAmount, { color: '#1e40af' }]}>
              {transactions.length}
            </Text>
          </View>
        </View>

        {/* Transactions List */}
        <View style={styles.transactionsContainer}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          {transactions.length > 0 ? (
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="receipt" size={48} color="#999" />
              <Text style={styles.emptyText}>No bill payments yet</Text>
              <Text style={styles.emptySubtext}>Your bill payment history will appear here</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const getStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme === 'dark' ? '#FFFFFF' : '#666',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  transactionsContainer: {
    marginHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  transactionCardContainer: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  transactionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionIcon: {
    marginRight: 12,
  },
  transactionIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginBottom: 4,
  },
  transactionCategory: {
    fontSize: 14,
    color: theme === 'dark' ? '#FFFFFF' : '#666',
    fontWeight: 'bold',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    color: theme === 'dark' ? '#FFFFFF' : '#999',
    fontWeight: 'bold',
    marginLeft: 52,
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: theme === 'dark' ? '#FFFFFF' : '#666',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default BillPaymentHistoryScreen;
