import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Contact } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeAlert } from './ThemeAlertManager';

const { width, height } = Dimensions.get('window');

interface ContactSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (selectedContacts: Contact[], splitAmount: number) => void;
  transactionAmount: number;
  transactionDescription: string;
}

const ContactSelectionModal: React.FC<ContactSelectionModalProps> = ({
  visible,
  onClose,
  onConfirm,
  transactionAmount,
  transactionDescription,
}) => {
  console.log('ContactSelectionModal rendered with visible:', visible);
  const { theme, colors } = useTheme();
  const { showError, showConfirmation } = useThemeAlert();
  const styles = getStyles(theme);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      console.log('Modal is visible, loading contacts...');
      // Load mock contacts immediately for testing
      const mockContacts = [
        {
          id: 1,
          username: 'Ahmed Hassan',
          email: 'ahmed@example.com',
          phoneNumber: '+20 10 1234 5678',
          isRegistered: true,
        },
        {
          id: 2,
          username: 'Mohannad Kotb',
          email: 'mohannd@gmail.com',
          phoneNumber: '+20 10 1234 1234',
          isRegistered: true,
        },
        {
          id: 3,
          username: 'Sarah Ahmed',
          email: 'sarah@example.com',
          phoneNumber: '+20 10 9876 5432',
          isRegistered: true,
        },
      ];
      console.log('Setting mock contacts:', mockContacts);
      setContacts(mockContacts);
      setIsLoading(false);
    } else {
      // Reset when modal is closed
      setSelectedContacts(new Set());
    }
  }, [visible]);

  const loadContacts = async () => {
    try {
      console.log('Loading contacts from API...');
      const response = await apiService.getContacts();
      console.log('API response:', response);
      if (response.success && response.data) {
        console.log('Setting contacts from API:', response.data);
        setContacts(response.data);
      }
    } catch (error) {
      console.error('Failed to load contacts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Remove search filtering - show all contacts

  const handleContactToggle = (contactId: number) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const calculateSplitAmount = () => {
    const totalPeople = selectedContacts.size + 1; // +1 for the requester
    return totalPeople > 0 ? transactionAmount / totalPeople : 0;
  };

  const handleConfirm = () => {
    if (selectedContacts.size === 0) {
      showError('No Selection', 'Please select at least one person to split the bill with.');
      return;
    }

    const selectedContactList = contacts.filter(contact => 
      selectedContacts.has(contact.id)
    );
    const splitAmount = calculateSplitAmount();

    showConfirmation(
      'Confirm Split Bill',
      `Split EGP ${transactionAmount.toFixed(2)} among ${selectedContacts.size + 1} people?\n\nEach person will pay: EGP ${splitAmount.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            onConfirm(selectedContactList, splitAmount);
            setSelectedContacts(new Set());
            onClose();
          },
        },
      ]
    );
  };

  const renderContact = ({ item }: { item: Contact }) => {
    const isSelected = selectedContacts.has(item.id);
    return (
      <TouchableOpacity
        style={[styles.contactItem, isSelected && styles.selectedContactItem]}
        onPress={() => handleContactToggle(item.id)}
      >
        <View style={styles.contactInfo}>
          <View style={[styles.avatarSmall, isSelected && styles.selectedAvatar]}>
            <MaterialIcons name="person" size={18} color={isSelected ? '#fff' : '#666'} />
          </View>
          <View style={styles.contactDetails}>
            <Text style={[styles.contactName, isSelected && styles.selectedContactName]}>
              {item.username}
            </Text>
          </View>
        </View>
        {isSelected && (
          <MaterialIcons name="check-circle" size={18} color="#3B82F6" />
        )}
      </TouchableOpacity>
    );
  };

  console.log('Modal render - visible:', visible, 'contacts length:', contacts.length);
  
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Split Bill</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={theme === 'dark' ? '#FFFFFF' : '#666'} />
            </TouchableOpacity>
          </View>

          {/* Header row with description/amount and selected count */}
          <View style={styles.topRow}>
            <View style={styles.transactionInfoCompact}>
              <Text style={styles.transactionDescription}>{transactionDescription}</Text>
              <Text style={styles.transactionAmount}>EGP {transactionAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.selectedCountPill}>
              <MaterialIcons name="group" size={16} color="#3B82F6" />
              <Text style={styles.selectedCountText}>{selectedContacts.size} selected</Text>
            </View>
          </View>

          {/* Side-by-side: contacts list (left) and amount panel (right) */}
          <View style={styles.rowContainer}>
            <View style={styles.leftPane}>
              <Text style={styles.contactsTitle}>Select Contact</Text>
              {contacts.length > 0 ? (
                <FlatList
                  data={contacts}
                  renderItem={renderContact}
                  keyExtractor={(item) => item.id.toString()}
                  showsVerticalScrollIndicator={true}
                  style={styles.contactsList}
                />
              ) : (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading contacts...</Text>
                </View>
              )}
            </View>

            <View style={styles.rightPane}>
              <Text style={styles.amountPanelLabel}>Total</Text>
              <Text style={styles.amountPanelValue}>EGP {transactionAmount.toFixed(2)}</Text>
              <View style={styles.splitLine} />
              <Text style={styles.amountPanelLabel}>Each Pays</Text>
              <Text style={styles.amountPanelSplit}>EGP {calculateSplitAmount().toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmButton, selectedContacts.size === 0 && styles.disabledButton]}
              onPress={handleConfirm}
              disabled={selectedContacts.size === 0}
            >
              <Text style={[styles.confirmButtonText, selectedContacts.size === 0 && styles.disabledButtonText]}>
                Split Bill
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: theme === 'dark' ? 'rgba(30, 30, 30, 0.95)' : '#fff',
    borderRadius: 16,
    margin: 20,
    maxHeight: height * 0.8,
    width: width * 0.9,
    overflow: 'visible',
    elevation: 10,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
  },
  closeButton: {
    padding: 4,
  },
  transactionInfo: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 8,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  // Removed search-related styles
  contactsContainer: {
    flex: 1,
    marginHorizontal: 20,
  },
  contactsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginBottom: 12,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
  },
  contactsList: {
    maxHeight: 260,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f8f9fa',
  },
  selectedContactItem: {
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectedAvatar: {
    backgroundColor: '#3B82F6',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  selectedAvatarText: {
    color: '#fff',
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme === 'dark' ? '#FFFFFF' : '#333',
    marginBottom: 2,
  },
  selectedContactName: {
    color: '#3B82F6',
  },
  contactEmail: {
    fontSize: 14,
    color: theme === 'dark' ? '#E5E7EB' : '#666',
  },
  selectedContactEmail: {
    color: '#3B82F6',
  },
  splitInfo: {
    padding: 20,
    backgroundColor: '#f0f9ff',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  splitInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  splitAmountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  modalFooter: {
    flexDirection: 'row',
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
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
    marginLeft: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  disabledButtonText: {
    color: '#999',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  transactionInfoCompact: {
    flexShrink: 1,
    paddingRight: 12,
  },
  selectedCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  selectedCountText: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
  },
  leftPane: {
    flex: 1,
  },
  rightPane: {
    width: 160,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    alignItems: 'flex-start',
  },
  amountPanelLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  amountPanelValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 8,
  },
  splitLine: {
    height: 1,
    alignSelf: 'stretch',
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  amountPanelSplit: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
});

export default ContactSelectionModal;

