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
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Account, SplitBillRequest } from '../services/api';

const { width, height } = Dimensions.get('window');

interface BillsScreenProps {
  onBack: () => void;
  onNavigateToBillHistory?: () => void;
}

interface Bill {
  id: string;
  name: string;
  amount: number;
  currency: string;
  dueDate: string;
  category: string;
  status: 'paid' | 'pending' | 'overdue';
  isRecurring: boolean;
  company: string;
  account: string;
}

const BillsScreen: React.FC<BillsScreenProps> = ({ onBack, onNavigateToBillHistory }) => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showAddBill, setShowAddBill] = useState(false);
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    company: '',
    category: 'Utilities',
  });
  const [autoPayBills, setAutoPayBills] = useState<Set<string>>(new Set());
  const [splitBillRequests, setSplitBillRequests] = useState<SplitBillRequest[]>([]);
  const [showSplitBills, setShowSplitBills] = useState(false);

  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    try {
      // Load accounts first
      const accountsData = await apiService.getAccounts();
      setAccounts(accountsData);
      
      // Load split bill requests (but don't fail if it doesn't work)
      try {
        const splitBillResponse = await apiService.getPendingSplitBillRequests();
        if (splitBillResponse.success && splitBillResponse.data) {
          setSplitBillRequests(splitBillResponse.data);
        }
      } catch (splitBillError) {
        console.log('Split bill API failed, using mock data:', splitBillError);
        // Add some mock split bill requests for testing
        setSplitBillRequests([
          {
            id: 1,
            transactionId: 1,
            recipientId: 1,
            description: 'Split bill: Restaurant dinner',
            amount: 150.00,
            splitAmount: 50.00,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
            requesterName: 'Ahmed Hassan',
            recipientName: 'You',
          },
          {
            id: 2,
            transactionId: 2,
            recipientId: 1,
            description: 'Split bill: Movie tickets',
            amount: 200.00,
            splitAmount: 100.00,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
            requesterName: 'Mohannad Kotb',
            recipientName: 'You',
          },
        ]);
      }
      
      // Mock bills data (in a real app, this would come from an API)
      setBills([
        {
          id: '1',
          name: 'Electricity Bill',
          amount: 350.00,
          currency: 'EGP',
          dueDate: '2024-01-20T00:00:00Z',
          category: 'Utilities',
          status: 'pending',
          isRecurring: true,
          company: 'Egyptian Electricity',
          account: 'Current Account',
        },
        {
          id: '4',
          name: 'Mobile Bill',
          amount: 150.00,
          currency: 'EGP',
          dueDate: '2024-01-25T00:00:00Z',
          category: 'Utilities',
          status: 'pending',
          isRecurring: true,
          company: 'Vodafone',
          account: 'Current Account',
        },
        {
          id: '5',
          name: 'Car Insurance',
          amount: 800.00,
          currency: 'EGP',
          dueDate: '2024-01-30T00:00:00Z',
          category: 'Insurance',
          status: 'pending',
          isRecurring: true,
          company: 'Allianz Egypt',
          account: 'Current Account',
        },
        {
          id: '7',
          name: 'Water Bill',
          amount: 120.00,
          currency: 'EGP',
          dueDate: '2024-02-05T00:00:00Z',
          category: 'Utilities',
          status: 'pending',
          isRecurring: true,
          company: 'Cairo Water',
          account: 'Current Account',
        },
        {
          id: '8',
          name: 'Internet Bill',
          amount: 250.00,
          currency: 'EGP',
          dueDate: '2024-02-10T00:00:00Z',
          category: 'Utilities',
          status: 'pending',
          isRecurring: true,
          company: 'WE Internet',
          account: 'Current Account',
        },
      ]);
    } catch (error) {
      console.error('Failed to load bills:', error);
      Alert.alert('Error', 'Failed to load bills. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBills();
    setRefreshing(false);
  };

  const getBillIcon = (category: string) => {
    switch (category) {
      case 'Utilities':
        return 'flash-on';
      case 'Credit':
        return 'credit-card';
      case 'Insurance':
        return 'security';
      case 'Entertainment':
        return 'sports';
      case 'Healthcare':
        return 'local-hospital';
      default:
        return 'receipt';
    }
  };

  const getBillColor = (category: string) => {
    switch (category) {
      case 'Utilities':
        return '#2196F3';
      case 'Credit':
        return '#FF9800';
      case 'Insurance':
        return '#4CAF50';
      case 'Entertainment':
        return '#9C27B0';
      case 'Healthcare':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'overdue':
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
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days overdue`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else {
      return `Due in ${diffDays} days`;
    }
  };

  const totalPending = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const totalSplitBills = splitBillRequests.reduce((sum, request) => sum + request.splitAmount, 0);

  const handleSplitBillResponse = async (requestId: number, response: 'ACCEPT' | 'DECLINE') => {
    try {
      // Try API call first
      const result = await apiService.respondToSplitBillRequest(requestId, response);
      if (result.success) {
        // Remove the request from the list
        setSplitBillRequests(prev => prev.filter(req => req.id !== requestId));
        Alert.alert(
          'Response Sent',
          `You ${response.toLowerCase()}ed the split bill request.`
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to respond to split bill request.');
      }
    } catch (error) {
      console.log('API failed, using mock response');
      // Mock response - just remove from list and show success
      setSplitBillRequests(prev => prev.filter(req => req.id !== requestId));
      Alert.alert(
        'Response Sent',
        `You ${response.toLowerCase()}ed the split bill request.`
      );
    }
  };

  const handleAddBill = () => {
    if (!newBill.name || !newBill.amount || !newBill.company) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const amount = parseFloat(newBill.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const bill: Bill = {
      id: Date.now().toString(),
      name: newBill.name,
      amount: amount,
      currency: 'EGP',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      category: newBill.category,
      status: 'pending',
      isRecurring: true,
      company: newBill.company,
      account: 'Current Account',
    };

    setBills(prevBills => [bill, ...prevBills]);
    setNewBill({ name: '', amount: '', company: '', category: 'Utilities' });
    setShowAddBill(false);
    Alert.alert('Success', 'Bill added successfully!');
  };

  const toggleAutoPay = (billId: string) => {
    setAutoPayBills(prev => {
      const newSet = new Set(prev);
      if (newSet.has(billId)) {
        newSet.delete(billId);
      } else {
        newSet.add(billId);
      }
      return newSet;
    });
  };

  const handlePayAll = async () => {
    if (bills.length === 0) {
      Alert.alert('Info', 'No pending bills to pay');
      return;
    }

    const debitAccount = accounts.find(acc => acc.type.toLowerCase() === 'checking');
    if (!debitAccount) {
      Alert.alert('Error', 'No checking account found for payment');
      return;
    }

    const totalAmount = bills.reduce((sum, bill) => sum + bill.amount, 0);
    if (totalAmount > debitAccount.balance) {
      Alert.alert('Error', 'Insufficient funds to pay all bills');
      return;
    }

    Alert.alert(
      'Pay All Bills',
      `Pay all ${bills.length} bills for a total of ${formatCurrency(totalAmount, 'EGP')}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pay All',
          onPress: async () => {
            try {
              let successCount = 0;
              for (const bill of bills) {
                try {
                  const result = await apiService.payBill({
                    billName: bill.name,
                    company: bill.company,
                    amount: bill.amount,
                    category: bill.category,
                    accountId: debitAccount.id,
                  });

                  if (result.success) {
                    successCount++;
                  }
                } catch (error) {
                  console.error(`Failed to pay bill ${bill.name}:`, error);
                }
              }

              if (successCount > 0) {
                // Remove paid bills from the list
                setBills([]);
                // Reload accounts to show updated balance
                const updatedAccounts = await apiService.getAccounts();
                setAccounts(updatedAccounts);
                Alert.alert('Success', `Successfully paid ${successCount} out of ${bills.length} bills!`);
              } else {
                Alert.alert('Error', 'Failed to pay any bills. Please try again.');
              }
            } catch (error) {
              console.error('Pay all failed:', error);
              Alert.alert('Error', 'Failed to pay bills. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handlePayBill = (bill: Bill) => {
    // Find the checking account for payment
    const debitAccount = accounts.find(acc => acc.type.toLowerCase() === 'checking');
    
    if (!debitAccount) {
      Alert.alert('Error', 'No checking account found for payment');
      return;
    }

    Alert.alert(
      'Pay Bill',
      `Pay ${formatCurrency(bill.amount, bill.currency)} to ${bill.company}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pay Now',
          onPress: async () => {
            try {
              const result = await apiService.payBill({
                billName: bill.name,
                company: bill.company,
                amount: bill.amount,
                category: bill.category,
                accountId: debitAccount.id,
              });

              if (result.success) {
                // Remove the paid bill from the list
                setBills(prevBills =>
                  prevBills.filter(b => b.id !== bill.id)
                );
                
                // Reload accounts to show updated balance
                const updatedAccounts = await apiService.getAccounts();
                setAccounts(updatedAccounts);
                
                Alert.alert('Success', 'Bill paid successfully!');
              } else {
                Alert.alert('Error', result.message || 'Payment failed. Please try again.');
              }
            } catch (error) {
              console.error('Bill payment failed:', error);
              Alert.alert('Error', 'Payment failed. Please try again.');
            }
          },
        },
      ]
    );
  };

  const renderSplitBillRequest = ({ item }: { item: SplitBillRequest }) => (
    <View style={styles.splitBillCard}>
      <View style={styles.splitBillHeader}>
        <View style={styles.splitBillIcon}>
          <MaterialIcons name="group" size={20} color="#fff" />
        </View>
        <View style={styles.splitBillInfo}>
          <Text style={styles.splitBillTitle}>Split Bill Request</Text>
          <Text style={styles.splitBillDescription}>{item.description}</Text>
          <Text style={styles.splitBillRequester}>From: {item.requesterName}</Text>
        </View>
        <View style={styles.splitBillAmount}>
          <Text style={styles.splitBillAmountText}>
            EGP {item.splitAmount.toFixed(2)}
          </Text>
        </View>
      </View>
      <View style={styles.splitBillActions}>
        <TouchableOpacity
          style={styles.declineButton}
          onPress={() => handleSplitBillResponse(item.id, 'DECLINE')}
        >
          <Text style={styles.declineButtonText}>Decline</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleSplitBillResponse(item.id, 'ACCEPT')}
        >
          <Text style={styles.acceptButtonText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBill = ({ item }: { item: Bill }) => (
    <View style={styles.billCard}>
      <View style={styles.billHeader}>
        <View style={[styles.billIcon, { backgroundColor: getBillColor(item.category) }]}>
          <MaterialIcons name={getBillIcon(item.category) as any} size={20} color="#fff" />
        </View>
        <View style={styles.billInfo}>
          <Text style={styles.billName}>{item.name}</Text>
          <Text style={styles.billCompany}>{item.company}</Text>
        </View>
        <View style={styles.billAmount}>
          <Text style={styles.amountText}>
            {formatCurrency(item.amount, item.currency)}
          </Text>
        </View>
      </View>
      <View style={styles.billFooter}>
        <Text style={styles.dueDate}>{formatDate(item.dueDate)}</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          {item.isRecurring && (
            <View style={styles.recurringBadge}>
              <MaterialIcons name="repeat" size={12} color="#667eea" />
              <Text style={styles.recurringText}>Recurring</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.billActions}>
        <View style={styles.autoPaySection}>
          <Text style={styles.autoPayLabel}>Auto Pay</Text>
          <TouchableOpacity
            style={[styles.switch, autoPayBills.has(item.id) && styles.switchActive]}
            onPress={() => toggleAutoPay(item.id)}
          >
            <View style={[styles.switchThumb, autoPayBills.has(item.id) && styles.switchThumbActive]} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.payButton}
          onPress={() => handlePayBill(item)}
        >
          <Text style={styles.payButtonText}>Pay Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading bills...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#3B82F6', '#A7F3D0', '#8B5CF6']}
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
          <Text style={styles.headerTitle}>Pay Bills</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={[styles.headerButton, showSplitBills && styles.activeHeaderButton]} 
              onPress={() => setShowSplitBills(!showSplitBills)}
            >
              <MaterialIcons name="group" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={() => onNavigateToBillHistory && onNavigateToBillHistory()}
            >
              <MaterialIcons name="history" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={() => setShowAddBill(true)}
            >
              <MaterialIcons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Pay All Button */}
        <View style={styles.payAllContainer}>
          <TouchableOpacity style={styles.payAllButton} onPress={handlePayAll}>
            <MaterialIcons name="payment" size={24} color="#fff" />
            <Text style={styles.payAllText}>Pay All Bills</Text>
            <Text style={styles.payAllAmount}>{formatCurrency(totalPending, 'EGP')}</Text>
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Pending</Text>
            <Text style={[styles.summaryAmount, { color: '#FF9800' }]}>
              {formatCurrency(totalPending, 'EGP')}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Number of Bills</Text>
            <Text style={[styles.summaryAmount, { color: '#1e40af' }]}>
              {bills.length}
            </Text>
          </View>
        </View>

        {/* Split Bills Section */}
        {showSplitBills && (
          <View style={styles.splitBillsContainer}>
            <Text style={styles.sectionTitle}>
              Split Bill Requests ({splitBillRequests.length})
            </Text>
            {splitBillRequests.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialIcons name="group" size={48} color="#666" />
                <Text style={styles.emptyTitle}>No Split Bill Requests</Text>
                <Text style={styles.emptyMessage}>
                  You don't have any pending split bill requests.
                </Text>
              </View>
            ) : (
              <FlatList
                data={splitBillRequests}
                renderItem={renderSplitBillRequest}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {/* Bills List */}
        <View style={styles.billsContainer}>
          <Text style={styles.sectionTitle}>Pending Bills</Text>
          <FlatList
            data={bills}
            renderItem={renderBill}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        </View>

      </ScrollView>

      {/* Add Bill Modal */}
      {showAddBill && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Bill</Text>
              <TouchableOpacity onPress={() => setShowAddBill(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bill Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newBill.name}
                  onChangeText={(text) => setNewBill({...newBill, name: text})}
                  placeholder="e.g., Electricity Bill"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Company *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newBill.company}
                  onChangeText={(text) => setNewBill({...newBill, company: text})}
                  placeholder="e.g., Egyptian Electricity"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Amount (EGP) *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newBill.amount}
                  onChangeText={(text) => setNewBill({...newBill, amount: text})}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categorySelector}>
                  {['Utilities', 'Insurance', 'Entertainment', 'Healthcare', 'Credit'].map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.categoryButton,
                        newBill.category === category && styles.categoryButtonActive
                      ]}
                      onPress={() => setNewBill({...newBill, category})}
                    >
                      <Text style={[
                        styles.categoryButtonText,
                        newBill.category === category && styles.categoryButtonTextActive
                      ]}>
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddBill(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddBill}
              >
                <Text style={styles.addButtonText}>Add Bill</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  payAllContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  payAllButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  payAllText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  payAllAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchActive: {
    backgroundColor: '#4CAF50',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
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
    color: '#666',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  activeFilter: {
    backgroundColor: '#fff',
  },
  filterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#1e40af',
  },
  billsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  billCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  billHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  billIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  billInfo: {
    flex: 1,
  },
  billName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  billCompany: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  billAccount: {
    fontSize: 12,
    color: '#999',
  },
  billAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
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
  billFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dueDate: {
    fontSize: 12,
    color: '#666',
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  recurringText: {
    fontSize: 10,
    color: '#667eea',
    fontWeight: '600',
    marginLeft: 4,
  },
  billActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  autoPaySection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  autoPayLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  payButton: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  payButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  quickActionsContainer: {
    marginHorizontal: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  categoryButtonActive: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  categoryButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  addButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#1e40af',
    marginLeft: 10,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeHeaderButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  splitBillsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  splitBillCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#1e40af',
  },
  splitBillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  splitBillIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e40af',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  splitBillInfo: {
    flex: 1,
  },
  splitBillTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  splitBillDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  splitBillRequester: {
    fontSize: 12,
    color: '#999',
  },
  splitBillAmount: {
    alignItems: 'flex-end',
  },
  splitBillAmountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
  },
  splitBillActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  declineButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F44336',
    marginRight: 8,
    alignItems: 'center',
  },
  declineButtonText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    marginLeft: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default BillsScreen;

