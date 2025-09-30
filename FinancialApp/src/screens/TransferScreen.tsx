import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Account, TransferRequest } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface TransferScreenProps {
  onBack: () => void;
}

// Account interface is now imported from api.ts

interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
}

const TransferScreen: React.FC<TransferScreenProps> = ({ onBack }) => {
  const { theme, colors } = useTheme();
  const styles = getStyles(theme);
  const [toAccount, setToAccount] = useState<Account | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoadingAccounts(true);
      const accountsData = await apiService.getAccounts();
      setAccounts(accountsData);

            // Mock contacts for external transfers (including both users)
            setContacts([
              {
                id: '2',
                name: 'Mohannad Kotb',
                phone: '+20 10 1234 1234',
                email: 'mohannd@gmail.com',
              },
              {
                id: '1',
                name: 'Ahmed Hassan',
                phone: '+20 10 1234 5678',
                email: 'ahmed@example.com',
              },
            ]);
    } catch (error) {
      console.error('Failed to load accounts:', error);
      Alert.alert('Error', 'Failed to load accounts. Please try again.');
    } finally {
      setLoadingAccounts(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatPhoneNumber = (phone: string) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Format as +20 XX XXXX XXXX for Egyptian numbers
    if (cleaned.startsWith('20') && cleaned.length >= 10) {
      const countryCode = cleaned.substring(0, 2);
      const areaCode = cleaned.substring(2, 4);
      const firstPart = cleaned.substring(4, 8);
      const secondPart = cleaned.substring(8, 12);
      return `+${countryCode} ${areaCode} ${firstPart} ${secondPart}`;
    }
    
    // For other formats, just add spaces every 4 digits
    if (cleaned.length > 0) {
      return '+' + cleaned.replace(/(\d{2})(\d{2})(\d{4})(\d{4})/, '$1 $2 $3 $4');
    }
    
    return phone;
  };

  const handleTransfer = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    // Validate phone number against database
    let recipientUser = null;
    if (phoneNumber) {
      try {
        const validationResult = await apiService.validatePhoneNumber(phoneNumber);
        if (validationResult.exists && validationResult.user) {
          recipientUser = validationResult.user;
        } else {
          Alert.alert('Error', 'Phone number not found in our system. Please enter a valid phone number.');
          return;
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to validate phone number. Please try again.');
        return;
      }
    } else if (!toAccount) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    // Get the checking account (debit account)
    const debitAccount = accounts.find(acc => acc.type.toLowerCase() === 'checking');
    if (!debitAccount) {
      Alert.alert('Error', 'No checking account found');
      return;
    }

    if (transferAmount > debitAccount.balance) {
      Alert.alert('Error', 'Insufficient funds');
      return;
    }

    setIsLoading(true);

    try {
      // Use recipientUser from database validation or toAccount
      const recipientContact = recipientUser || toAccount;

      if (!recipientContact) {
        Alert.alert('Error', 'Please enter a valid phone number');
        return;
      }

      const transferData: TransferRequest = {
        fromAccountId: debitAccount.id,
        toAccountId: recipientContact.id,
        amount: transferAmount,
        description: recipientContact.name,
      };

      const result = await apiService.transferMoney(transferData);

      if (result.success) {
        Alert.alert(
          'Success',
          `Transfer of ${formatCurrency(transferAmount, 'EGP')} to ${recipientContact.name} completed successfully!`,
          [
            {
              text: 'OK',
              onPress: () => {
                setAmount('');
                setDescription('');
                setPhoneNumber('');
                setToAccount(null);
                // Reload accounts to show updated balances
                loadData();
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', result.message || 'Transfer failed. Please try again.');
      }
    } catch (error) {
      console.error('Transfer failed:', error);
      Alert.alert('Error', 'Transfer failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getAccountIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'checking':
        return 'account-balance';
      case 'savings':
        return 'savings';
      case 'credit':
        return 'credit-card';
      default:
        return 'account-balance-wallet';
    }
  };

  const getAccountColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'checking':
        return '#2196F3';
      case 'savings':
        return '#4CAF50';
      case 'credit':
        return '#FF9800';
      default:
        return '#9E9E9E';
    }
  };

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
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transfer Money</Text>
          <TouchableOpacity style={styles.historyButton}>
            <MaterialIcons name="history" size={24} color="#fff" />
          </TouchableOpacity>
        </View>


        {/* Phone Number Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phone Number</Text>
          {toAccount && (
            <Text style={styles.contactName}>{toAccount.name}</Text>
          )}
          <View style={styles.phoneInputContainer}>
            <TextInput
              style={styles.phoneInput}
              placeholder="Enter phone number"
              placeholderTextColor="#999"
              value={phoneNumber}
              onChangeText={(text) => {
                const formatted = formatPhoneNumber(text);
                setPhoneNumber(formatted);
              }}
              keyboardType="phone-pad"
            />
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => setShowContactPicker(true)}
            >
              <MaterialIcons name="contacts" size={24} color="#667eea" />
            </TouchableOpacity>
          </View>
        </View>


        {/* Amount */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amount</Text>
          <View style={styles.amountContainer}>
            <Text style={styles.currencySymbol}>EGP</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor="#666"
              keyboardType="numeric"
              selectionColor="#667eea"
              underlineColorAndroid="transparent"
            />
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description (Optional)</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            placeholder="Add a note..."
            placeholderTextColor="#999"
            selectionColor="#667eea"
            underlineColorAndroid="transparent"
            multiline
          />
        </View>

        {/* Transfer Button */}
        <LinearGradient
          colors={['#3B82F6', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.transferButton, isLoading && styles.disabledButton]}
        >
          <TouchableOpacity
            style={styles.transferButtonTouchable}
            onPress={handleTransfer}
            disabled={isLoading}
          >
            {isLoading ? (
              <Text style={styles.transferButtonText}>Processing...</Text>
            ) : (
              <Text style={styles.transferButtonText}>Transfer Money</Text>
            )}
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Amounts */}
        <View style={styles.quickAmountsContainer}>
          <Text style={styles.sectionTitle}>Quick Amounts</Text>
          <View style={styles.quickAmounts}>
            {[100, 500, 1000, 2000].map((quickAmount) => (
              <TouchableOpacity
                key={quickAmount}
                style={styles.quickAmountButton}
                onPress={() => setAmount(quickAmount.toString())}
              >
                <Text style={styles.quickAmountText}>EGP {quickAmount}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>


      {/* Contact Picker Modal */}
      {showContactPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Contact</Text>
              <TouchableOpacity onPress={() => setShowContactPicker(false)}>
                <MaterialIcons name="close" size={24} color={theme === 'dark' ? '#FFFFFF' : '#666'} />
              </TouchableOpacity>
            </View>
            {contacts.map((contact) => (
              <TouchableOpacity
                key={contact.id}
                style={styles.modalItem}
                onPress={() => {
                  // For external transfers, create a temporary account object
                  setToAccount({
                    id: parseInt(contact.id),
                    userId: 0,
                    name: contact.name,
                    type: 'checking',
                    balance: 0,
                    currency: 'EGP',
                    createdAt: new Date().toISOString(),
                  });
                  setPhoneNumber(formatPhoneNumber(contact.phone));
                  setShowContactPicker(false);
                }}
              >
                <View style={[styles.accountIcon, { backgroundColor: '#9E9E9E' }]}>
                  <MaterialIcons name="person" size={20} color="#fff" />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{contact.name}</Text>
                  <Text style={styles.accountBalance}>{contact.phone}</Text>
                </View>
              </TouchableOpacity>
            ))}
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
    color: theme === 'dark' ? '#FFFFFF' : '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  historyButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  typeSelector: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    padding: 3,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  activeTypeButton: {
    backgroundColor: '#fff',
  },
  typeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  activeTypeText: {
    color: '#1e40af',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme === 'dark' ? '#FFFFFF' : '#FFFFFF',
    marginBottom: 10,
  },
  accountSelector: {
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedAccount: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 15,
    fontWeight: '600',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginBottom: 3,
  },
  accountBalance: {
    fontSize: 13,
    color: theme === 'dark' ? '#E5E7EB' : '#666',
  },
  placeholderText: {
    flex: 1,
    fontSize: 15,
    color: theme === 'dark' ? '#9CA3AF' : '#999',
  },
  amountContainer: {
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    height: 36,
    textAlignVertical: 'center',
  },
  descriptionInput: {
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    minHeight: 70,
    textAlignVertical: 'top',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  transferButton: {
    borderRadius: 20,
    height: 60,
    marginHorizontal: 16,
    marginBottom: 16,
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
  transferButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  transferButtonText: {
    fontSize: 18,
    fontWeight: theme === 'dark' ? '900' : 'bold',
    color: '#fff',
  },
  quickAmountsContainer: {
    marginHorizontal: 16,
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAmountButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  quickAmountText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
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
    backgroundColor: theme === 'dark' ? 'rgba(30, 30, 30, 0.95)' : '#fff',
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
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: theme === 'dark' ? '#E5E7EB' : '#666',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: theme === 'dark' ? '#FFFFFF' : '#333',
  },
  contactButton: {
    padding: 8,
    marginLeft: 8,
  },
  contactName: {
    fontSize: 12,
    color: '#667eea',
    marginBottom: 8,
    fontWeight: '500',
  },
});

export default TransferScreen;