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
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Transaction } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface TransactionsScreenProps {
  onBack: () => void;
}

// Transaction interface is now imported from api.ts

const TransactionsScreen: React.FC<TransactionsScreenProps> = ({ onBack }) => {
  const { theme, colors } = useTheme();
  const styles = getStyles(theme);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const transactionsData = await apiService.getTransactions();
      setTransactions(transactionsData);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  };

  const getTransactionIcon = (category: string) => {
    if (!category) return 'payment';
    switch (category) {
      case 'Food & Dining':
        return 'restaurant';
      case 'Income':
        return 'trending-up';
      case 'Utilities':
        return 'flash-on';
      case 'Transfer':
        return 'swap-horiz';
      case 'Shopping':
        return 'shopping-bag';
      case 'Transportation':
        return 'directions-car';
      case 'Entertainment':
        return 'movie';
      case 'Healthcare':
        return 'local-hospital';
      case 'Education':
        return 'school';
      case 'Travel':
        return 'flight';
      case 'Groceries':
        return 'shopping-cart';
      case 'Gas':
        return 'local-gas-station';
      case 'Insurance':
        return 'security';
      case 'Investment':
        return 'trending-up';
      case 'Salary':
        return 'work';
      case 'Bonus':
        return 'card-giftcard';
      case 'ATM':
        return 'atm';
      case 'Online Purchase':
        return 'laptop';
      case 'Subscription':
        return 'subscriptions';
      case 'Charity':
        return 'favorite';
      case 'Rent':
        return 'home';
      case 'Phone Bill':
        return 'phone';
      case 'Internet':
        return 'wifi';
      case 'Bank Fee':
        return 'account-balance';
      default:
        return 'payment';
    }
  };

  const getTransactionColor = (category: string, type: string) => {
    // Category-specific colors for better visual distinction
    if (!category && !type) return '#9E9E9E';
    const categoryColors: { [key: string]: string } = {
      'Food & Dining': '#FF6B6B',
      'Income': '#4ECDC4',
      'Utilities': '#45B7D1',
      'Transfer': '#96CEB4',
      'Shopping': '#FFEAA7',
      'Transportation': '#DDA0DD',
      'Entertainment': '#98D8C8',
      'Healthcare': '#F7DC6F',
      'Education': '#BB8FCE',
      'Travel': '#85C1E9',
      'Groceries': '#F8C471',
      'Gas': '#82E0AA',
      'Insurance': '#F1948A',
      'Investment': '#85C1E9',
      'Salary': '#58D68D',
      'Bonus': '#F7DC6F',
      'ATM': '#D7DBDD',
      'Online Purchase': '#AED6F1',
      'Subscription': '#A9DFBF',
      'Charity': '#F9E79F',
      'Rent': '#D5A6BD',
      'Phone Bill': '#A3E4D7',
      'Internet': '#D2B4DE',
      'Bank Fee': '#FADBD8',
    };
    
    return categoryColors[category] || (type && type.toLowerCase() === 'credit' ? '#4CAF50' : '#F44336');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'failed':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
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

  const filteredTransactions = transactions;

  const totalIncome = transactions
    .filter(t => t.txnType && t.txnType.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.txnType && t.txnType.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionCardContainer}>
      <View style={styles.transactionCard}>
        <View style={styles.transactionHeader}>
          <View style={[styles.transactionIcon, { backgroundColor: getTransactionColor(item.category, item.txnType) }]}>
            <MaterialIcons name={getTransactionIcon(item.category) as any} size={20} color="#fff" />
          </View>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionDescription}>{item.description}</Text>
            <Text style={styles.transactionCategory}>{item.category}</Text>
          </View>
          <View style={styles.transactionAmount}>
            <Text style={[
              styles.amountText,
              { color: getTransactionColor(item.category, item.txnType) }
            ]}>
              {formatCurrency(item.amount, 'EGP')}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.statusText}>completed</Text>
            </View>
          </View>
        </View>
        <Text style={styles.transactionDate}>{formatDate(item.occurredAt)}</Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <LinearGradient colors={colors.gradient as any} style={styles.loadingContainer} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={styles.loadingText}>Loading transactions...</Text>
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
          <Text style={styles.headerTitle}>Transactions</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Debit</Text>
            <Text style={[styles.summaryAmount, { color: '#F44336' }]}>
              {formatCurrency(totalExpenses, 'EGP')}
            </Text>
          </View>
        </View>


        {/* Transactions List */}
        <View style={styles.transactionsContainer}>
          <Text style={styles.sectionTitle}>
            All Transactions
          </Text>
          <FlatList
            data={filteredTransactions}
            renderItem={renderTransaction}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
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
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 40,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme === 'dark' ? '#333333' : '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme === 'dark' ? '#000000' : '#333333',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#000000' : '#333',
  },
  transactionsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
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
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme === 'dark' ? '#333333' : '#e0e0e0',
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: theme === 'dark' ? '#000000' : '#333',
    marginBottom: 4,
  },
  transactionCategory: {
    fontSize: 14,
    color: theme === 'dark' ? '#000000' : '#333333',
    marginBottom: 2,
    fontWeight: 'bold',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#000000' : '#333',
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
    color: theme === 'dark' ? '#000000' : '#333333',
    fontWeight: 'bold',
  },
});

export default TransactionsScreen;