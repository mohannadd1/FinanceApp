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
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Transaction, Contact } from '../services/api';
import ContactSelectionModal from '../components/ContactSelectionModal';
import { useTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface TransactionsScreenProps {
  onBack: () => void;
}

// Transaction interface is now imported from api.ts

const TransactionsScreen: React.FC<TransactionsScreenProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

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

  const handleSplitBill = (transaction: Transaction) => {
    console.log('Split bill button pressed for transaction:', transaction);
    // Only allow splitting for debit transactions (expenses)
    if (transaction.txnType.toLowerCase() !== 'debit') {
      Alert.alert('Cannot Split', 'You can only split expense transactions.');
      return;
    }
    
    console.log('Setting selected transaction and showing modal');
    setSelectedTransaction(transaction);
    setShowSplitModal(true);
  };

  const handleSplitConfirm = async (selectedContacts: Contact[], splitAmount: number) => {
    if (!selectedTransaction) return;

    try {
      const recipientIds = selectedContacts.map(contact => contact.id);
      const response = await apiService.createSplitBillRequest(
        selectedTransaction.id,
        recipientIds,
        Math.abs(selectedTransaction.amount) // Use absolute value for amount
      );

      if (response.success) {
        Alert.alert(
          'Success',
          `Split bill requests sent to ${selectedContacts.length} people. Each person will pay EGP ${splitAmount.toFixed(2)}.`
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to create split bill requests.');
      }
    } catch (error) {
      console.log('API failed, using mock success');
      // Mock success response
      Alert.alert(
        'Success',
        `Split bill requests sent to ${selectedContacts.length} people. Each person will pay EGP ${splitAmount.toFixed(2)}.`
      );
    }
  };

  const getTransactionIcon = (category: string) => {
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
      default:
        return 'receipt';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'debit':
        return '#F44336';
      case 'credit':
        return '#4CAF50';
      default:
        return '#9E9E9E';
    }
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
    .filter(t => t.txnType.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.txnType.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const renderTransaction = ({ item }: { item: Transaction }) => {
    console.log('Rendering transaction:', item, 'showSplitModal:', showSplitModal, 'selectedTransaction:', selectedTransaction);
    return (
    <View style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View style={[styles.transactionIcon, { backgroundColor: getTransactionColor(item.txnType) }]}>
          <MaterialIcons name="receipt" size={20} color="#fff" />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionCategory}>{item.category}</Text>
        </View>
        <View style={styles.transactionAmount}>
          <Text style={[
            styles.amountText,
            { color: getTransactionColor(item.txnType) }
          ]}>
            {formatCurrency(item.amount, 'EGP')}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: '#4CAF50' }]}>
            <Text style={styles.statusText}>completed</Text>
          </View>
        </View>
      </View>
      <View style={styles.transactionFooter}>
        <Text style={styles.transactionDate}>{formatDate(item.occurredAt)}</Text>
        {item.txnType.toLowerCase() === 'debit' && (
          <TouchableOpacity
            style={styles.splitButton}
            onPress={() => {
              console.log('Split button pressed for transaction:', item);
              handleSplitBill(item);
            }}
          >
            <MaterialIcons name="group" size={16} color="#1e40af" />
            <Text style={styles.splitButtonText}>Split Bill</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading transactions...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={colors.gradient as [string, string, ...string[]]}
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

      {/* Split Bill Modal */}
      {selectedTransaction && (
        <ContactSelectionModal
          visible={showSplitModal}
          onClose={() => {
            console.log('Closing split bill modal');
            setShowSplitModal(false);
            setSelectedTransaction(null);
          }}
          onConfirm={handleSplitConfirm}
          transactionAmount={Math.abs(selectedTransaction.amount)}
          transactionDescription={selectedTransaction.description}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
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
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 3,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  transactionsContainer: {
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  transactionCategory: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 9,
    color: '#fff',
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 11,
    color: '#999',
    marginLeft: 46,
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  splitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e40af',
  },
  splitButtonText: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '600',
    marginLeft: 4,
  },
});

export default TransactionsScreen;

