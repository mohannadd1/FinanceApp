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
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons, Feather, Ionicons } from '@expo/vector-icons';
import apiService, { Account, SplitBillRequest } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/ToastManager';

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
    iconName: "file-document",
    gradient: ["#708090", "#2F4F4F", "#696969"],
    shape: "square",
  },
};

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
  const { theme, colors } = useTheme();
  const { showSuccess, showError, showInfo } = useToast();
  const styles = getStyles(theme);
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
          category: 'Electricity',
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
          category: 'Mobile',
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
          category: 'Water',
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
          category: 'Internet',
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#4CAF50';
      case 'pending':
        return theme === 'dark' ? '#8B5CF6' : '#3B82F6';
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
    showSuccess('Bill added successfully!', 'Bill Added');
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
      showInfo('No pending bills to pay', 'No Bills');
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
                showSuccess(`Successfully paid ${successCount} out of ${bills.length} bills!`, 'Bulk Payment Complete');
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
                
                showSuccess('Bill paid successfully!', 'Payment Complete');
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
    <View style={styles.billCardContainer}>
      <View style={styles.billCard}>
      <View style={styles.billHeader}>
        <View style={styles.billIcon}>
          <LinearGradient
            colors={getBillConfig(item.category).gradient as any}
            style={[styles.billIconGradient, getShapeStyle(getBillConfig(item.category).shape)]}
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
        </View>
      </View>
      <View style={styles.billActions}>
        <View style={styles.autoPaySection}>
          <TouchableOpacity 
            style={styles.autoPayIconButton}
            onPress={() => toggleAutoPay(item.id)}
          >
            <MaterialIcons 
              name="autorenew" 
              size={24} 
              color={autoPayBills.has(item.id) ? '#4CAF50' : '#9E9E9E'} 
              style={{ fontWeight: 'bold' }}
            />
          </TouchableOpacity>
          <Text style={styles.autoPayLabel}>Auto Pay</Text>
        </View>
        <LinearGradient
          colors={['#3B82F6', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.payButton}
        >
          <TouchableOpacity
            style={styles.payButtonTouchable}
            onPress={() => handlePayBill(item)}
          >
            <Text style={styles.payButtonText}>Pay Now</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
      </View>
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
        <Text style={styles.loadingText}>Loading bills...</Text>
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
          <LinearGradient
            colors={['#3B82F6', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.payAllButton}
          >
            <TouchableOpacity style={styles.payAllButtonTouchable} onPress={handlePayAll}>
              <MaterialIcons name="payment" size={24} color="#fff" />
              <Text style={styles.payAllText}>Pay All Bills</Text>
              <Text style={styles.payAllAmount}>{formatCurrency(totalPending, 'EGP')}</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Pending</Text>
            <Text style={styles.summaryAmount}>
              {formatCurrency(totalPending, 'EGP')}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Number of Bills</Text>
            <Text style={styles.summaryAmount}>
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
              <LinearGradient
                colors={['#3B82F6', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.addButton}
              >
                <TouchableOpacity
                  style={styles.addButtonTouchable}
                  onPress={handleAddBill}
                >
                  <Text style={styles.addButtonText}>Add Bill</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      )}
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
    color: theme === 'dark' ? '#FFFFFF' : '#FFFFFF',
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
    borderRadius: 20,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme === 'dark' ? '#1E40AF' : '#3B82F6',
    shadowOffset: {
      width: 0,
      height: theme === 'dark' ? 12 : 8,
    },
    shadowOpacity: theme === 'dark' ? 0.4 : 0.3,
    shadowRadius: theme === 'dark' ? 20 : 12,
    elevation: theme === 'dark' ? 12 : 8,
  },
  payAllButtonTouchable: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  payAllText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: theme === 'dark' ? '900' : 'bold',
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
    backgroundColor: '#ffffff',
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
  },
  filterContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    backgroundColor: '#ffffff',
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
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#FFFFFF',
    marginBottom: 16,
  },
  billCardContainer: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  billCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme === 'dark' ? '#333333' : '#e0e0e0',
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
    color: theme === 'dark' ? '#000000' : '#333',
    marginBottom: 4,
  },
  billCompany: {
    fontSize: 14,
    color: theme === 'dark' ? '#000000' : '#333333',
    marginBottom: 2,
    fontWeight: 'bold',
  },
  billAccount: {
    fontSize: 12,
    color: theme === 'dark' ? '#9CA3AF' : '#999',
  },
  billAmount: {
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
  billFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dueDate: {
    fontSize: 12,
    color: theme === 'dark' ? '#000000' : '#333333',
    fontWeight: 'bold',
  },
  billIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  autoPayIconButton: {
    padding: 4,
    marginRight: 8,
  },
  autoPayLabel: {
    fontSize: 14,
    color: theme === 'dark' ? '#000000' : '#333333',
    marginRight: 8,
    fontWeight: 'bold',
  },
  payButton: {
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme === 'dark' ? '#1E40AF' : '#3B82F6',
    shadowOffset: {
      width: 0,
      height: theme === 'dark' ? 8 : 6,
    },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.2,
    shadowRadius: theme === 'dark' ? 12 : 8,
    elevation: theme === 'dark' ? 8 : 6,
  },
  payButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  payButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: theme === 'dark' ? '900' : 'bold',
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
    backgroundColor: '#000000',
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
    color: theme === 'dark' ? '#FFFFFF' : '#333',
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
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: theme === 'dark' ? '#FFFFFF' : '#333',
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
    marginLeft: 10,
    alignItems: 'center',
  },
  addButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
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
    borderRadius: 12,
    padding: 16,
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
    color: theme === 'dark' ? '#000000' : '#333',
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
    backgroundColor: '#3B82F6',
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
