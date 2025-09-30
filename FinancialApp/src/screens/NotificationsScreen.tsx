import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import apiService, { Notification as ApiNotification } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeAlert } from '../components/ThemeAlertManager';

const { width } = Dimensions.get('window');

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'transaction' | 'alert' | 'reminder' | 'promotion' | 'security';
  priority: 'high' | 'medium' | 'low';
  isRead: boolean;
  timestamp: string;
  action?: string;
  icon: string;
  color: string;
}

interface NotificationsScreenProps {
  onBack: () => void;
}

const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ onBack }) => {
  const { theme, colors } = useTheme();
  const { showError, showConfirmation } = useThemeAlert();
  const styles = getStyles(theme);
  const [isLoading, setIsLoading] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [apiNotifications, setApiNotifications] = useState<ApiNotification[]>([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      // Load API notifications (but don't fail if it doesn't work)
      try {
        const apiResponse = await apiService.getNotifications();
        if (apiResponse.success && apiResponse.data) {
          setApiNotifications(apiResponse.data);
          console.log('Loaded API notifications:', apiResponse.data.length);
        }
      } catch (apiError) {
        console.log('API notifications not available, using mock data only');
        // Don't show error to user, just use mock data
        setApiNotifications([]);
      }
      
      // Load mock notifications (keeping existing ones for demo)
      setNotifications([
        {
          id: '1',
          title: 'Transaction Alert',
          message: 'EGP 2,500 debited from your account for Carrefour purchase',
          type: 'transaction',
          priority: 'medium',
          isRead: false,
          timestamp: '2024-01-15 14:30',
          action: 'View Transaction',
          icon: 'payment',
          color: '#3b82f6',
        },
        {
          id: '2',
          title: 'Budget Alert',
          message: 'You have spent 85% of your monthly food budget',
          type: 'alert',
          priority: 'high',
          isRead: false,
          timestamp: '2024-01-15 12:15',
          action: 'View Budget',
          icon: 'warning',
          color: '#ef4444',
        },
        {
          id: '3',
          title: 'Bill Reminder',
          message: 'Electricity bill of EGP 450 is due in 3 days',
          type: 'reminder',
          priority: 'medium',
          isRead: true,
          timestamp: '2024-01-14 09:00',
          action: 'Pay Now',
          icon: 'receipt',
          color: '#f59e0b',
        },
        {
          id: '4',
          title: 'Special Offer',
          message: 'Get 15% cashback on all online purchases this weekend',
          type: 'promotion',
          priority: 'low',
          isRead: true,
          timestamp: '2024-01-13 16:45',
          action: 'Learn More',
          icon: 'local-offer',
          color: '#10b981',
        },
        {
          id: '5',
          title: 'Security Alert',
          message: 'New login detected from iPhone 13 Pro',
          type: 'security',
          priority: 'high',
          isRead: false,
          timestamp: '2024-01-13 08:20',
          action: 'Review Activity',
          icon: 'security',
          color: '#8b5cf6',
        },
        {
          id: '6',
          title: 'Transfer Completed',
          message: 'EGP 1,000 successfully transferred to Ahmed Hassan',
          type: 'transaction',
          priority: 'medium',
          isRead: true,
          timestamp: '2024-01-12 15:30',
          action: 'View Details',
          icon: 'swap-horiz',
          color: '#3b82f6',
        },
        {
          id: '7',
          title: 'Savings Goal Update',
          message: 'You are 60% towards your vacation fund goal',
          type: 'alert',
          priority: 'low',
          isRead: true,
          timestamp: '2024-01-12 10:15',
          action: 'View Goals',
          icon: 'savings',
          color: '#06b6d4',
        },
        {
          id: '8',
          title: 'Credit Card Payment',
          message: 'Your credit card payment of EGP 3,200 is due tomorrow',
          type: 'reminder',
          priority: 'high',
          isRead: false,
          timestamp: '2024-01-11 14:00',
          action: 'Pay Now',
          icon: 'credit-card',
          color: '#f59e0b',
        },
        {
          id: '9',
          title: 'Investment Update',
          message: 'Your mutual fund gained 2.5% this month',
          type: 'alert',
          priority: 'low',
          isRead: true,
          timestamp: '2024-01-10 11:30',
          action: 'View Portfolio',
          icon: 'trending-up',
          color: '#10b981',
        },
        {
          id: '10',
          title: 'Account Statement',
          message: 'Your monthly account statement is ready for download',
          type: 'reminder',
          priority: 'medium',
          isRead: true,
          timestamp: '2024-01-09 08:00',
          action: 'Download',
          icon: 'description',
          color: '#6b7280',
        },
      ]);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'transaction': return '#3b82f6';
      case 'alert': return '#ef4444';
      case 'reminder': return '#f59e0b';
      case 'promotion': return '#10b981';
      case 'security': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const allNotifications = [
    ...notifications.map(n => ({ ...n, isApiNotification: false })),
    ...apiNotifications.map(n => ({
      id: n.id.toString(),
      title: n.title,
      message: n.message,
      type: n.type,
      priority: n.priority,
      isRead: n.isRead,
      timestamp: new Date(n.createdAt).toLocaleString(),
      action: n.type === 'SPLIT_BILL_REQUEST' ? 'Respond' : undefined,
      icon: n.type === 'SPLIT_BILL_REQUEST' ? 'group' : 'notifications',
      color: n.type === 'SPLIT_BILL_REQUEST' ? '#1e40af' : '#6b7280',
      isApiNotification: true,
      apiNotification: n,
    }))
  ];

  // Show all notifications without filtering
  const filteredNotifications = allNotifications;

  const unreadCount = allNotifications.filter(n => !n.isRead).length;

  const handleNotificationPress = async (notification: any) => {
    if (!notification.isRead) {
      // Mark as read
      if (notification.isApiNotification) {
        try {
          await apiService.markNotificationAsRead(parseInt(notification.id));
          setApiNotifications(prev => 
            prev.map(n => 
              n.id.toString() === notification.id ? { ...n, isRead: true } : n
            )
          );
        } catch (error) {
          console.log('Failed to mark API notification as read, marking locally:', error);
          // Mark locally even if API fails
          setApiNotifications(prev => 
            prev.map(n => 
              n.id.toString() === notification.id ? { ...n, isRead: true } : n
            )
          );
        }
      } else {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id ? { ...n, isRead: true } : n
          )
        );
      }
    }
    
    if (notification.type === 'SPLIT_BILL_REQUEST') {
      showConfirmation(
        notification.title,
        notification.message,
        [
          { text: 'Decline', onPress: () => handleSplitBillResponse(notification, 'DECLINE') },
          { text: 'Accept', onPress: () => handleSplitBillResponse(notification, 'ACCEPT') }
        ]
      );
    } else {
      showConfirmation(
        notification.title,
        notification.message,
        [
          { text: 'OK' },
          ...(notification.action ? [{ text: notification.action, onPress: () => {} }] : [])
        ]
      );
    }
  };

  const handleSplitBillResponse = async (notification: any, response: 'ACCEPT' | 'DECLINE') => {
    try {
      // This would need the split bill request ID, which we'd need to extract from the notification
      // For now, we'll show a placeholder response
      showConfirmation(
        'Response Sent',
        `You ${response.toLowerCase()}ed the split bill request.`
      );
    } catch (error) {
      console.error('Failed to respond to split bill request:', error);
      showError('Error', 'Failed to respond to split bill request.');
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, isRead: true }))
    );
  };

  const clearAllNotifications = () => {
    showConfirmation(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: () => setNotifications([]) }
      ]
    );
  };


  const SafeAreaWrapper = Platform.OS === 'web' ? View : SafeAreaView;

  if (isLoading) {
    return (
      <LinearGradient colors={colors.gradient as any} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <SafeAreaWrapper style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <MaterialIcons name="notifications" size={48} color="#fff" />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        </SafeAreaWrapper>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={colors.gradient as any} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <SafeAreaWrapper style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.headerActions}>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={markAllAsRead} style={styles.markReadButton}>
                <MaterialIcons name="done-all" size={20} color="#fff" />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={clearAllNotifications} style={styles.clearButton}>
              <MaterialIcons name="clear-all" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadNotifications} />
          }
        >

          {/* Notifications List */}
          <View style={styles.notificationsContainer}>
            {filteredNotifications.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialIcons name="notifications-none" size={48} color={theme === 'dark' ? '#FFFFFF' : '#666'} />
                <Text style={styles.emptyTitle}>No notifications</Text>
                <Text style={styles.emptyMessage}>
                  You don't have any notifications yet
                </Text>
              </View>
            ) : (
              filteredNotifications.map((notification) => (
                <View key={notification.id} style={styles.notificationCardContainer}>
                  <View style={styles.notificationCard}>
                    <TouchableOpacity
                      style={[
                        styles.notificationContent,
                        !notification.isRead && styles.unreadCard,
                      ]}
                      onPress={() => handleNotificationPress(notification)}
                    >
                  <View style={styles.notificationHeader}>
                    <View style={styles.notificationInfo}>
                      <View style={[styles.notificationIcon, { backgroundColor: getTypeColor(notification.type) }]}>
                        <MaterialIcons name={notification.icon as any} size={20} color="#fff" />
                      </View>
                      <View style={styles.notificationDetails}>
                        <Text style={styles.notificationTitle}>{notification.title}</Text>
                        <Text style={styles.notificationTimestamp}>{notification.timestamp}</Text>
                      </View>
                    </View>
                    <View style={styles.notificationMeta}>
                      {!notification.isRead && <View style={styles.unreadDot} />}
                      <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(notification.priority) }]} />
                    </View>
                  </View>
                  
                      <Text style={styles.notificationMessage}>{notification.message}</Text>
                      
                      {notification.action && (
                        <View style={styles.notificationAction}>
                          <Text style={styles.actionText}>{notification.action}</Text>
                          <MaterialIcons name="arrow-forward-ios" size={16} color={theme === 'dark' ? '#60A5FA' : '#1e40af'} />
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaWrapper>
    </LinearGradient>
  );
};

const getStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    ...(Platform.OS === 'web' && {
      paddingTop: 20,
    }),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  markReadButton: {
    padding: 8,
  },
  clearButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  notificationsContainer: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#FFFFFF' : '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: theme === 'dark' ? '#CCCCCC' : '#999',
    textAlign: 'center',
  },
  notificationCardContainer: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  notificationCard: {
    backgroundColor: theme === 'dark' ? '#2a2a2a' : '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme === 'dark' ? '#333333' : '#e0e0e0',
  },
  notificationContent: {
    padding: 16,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#1e40af',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notificationInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  notificationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationDetails: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: theme === 'dark' ? '#FFFFFF' : '#1a1a1a',
    marginBottom: 2,
  },
  notificationTimestamp: {
    fontSize: 12,
    color: theme === 'dark' ? '#FFFFFF' : '#666',
    fontWeight: 'bold',
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1e40af',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: theme === 'dark' ? '#FFFFFF' : '#444',
    lineHeight: 20,
    marginBottom: 12,
    fontWeight: 'bold',
  },
  notificationAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme === 'dark' ? '#333333' : '#f0f0f0',
  },
  actionText: {
    fontSize: 14,
    color: theme === 'dark' ? '#60A5FA' : '#1e40af',
    fontWeight: 'bold',
  },
});

export default NotificationsScreen;
