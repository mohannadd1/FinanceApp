import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  FlatList,
  Animated,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';
import apiService, { Transaction, Account } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeAlert } from '../components/ThemeAlertManager';
import BankingButton from '../components/BankingButton';
import { getTransactionIconConfig } from '../utils/transactionIcons';

const { width, height } = Dimensions.get('window');

interface Card {
  id: string;
  bankName: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
  cardType: 'visa' | 'mastercard';
  gradient: string[];
}

interface LandingScreenProps {
  onLogout: () => void;
  onNavigateToBalance: () => void;
  onNavigateToTransactions: () => void;
  onNavigateToTransfer: () => void;
  onNavigateToBills: () => void;
  onNavigateToBudgetTracker: () => void;
  onNavigateToSavingsGoals: () => void;
  onNavigateToNotifications: () => void;
  onNavigateToSettings: () => void;
}

const LandingScreen: React.FC<LandingScreenProps> = ({ 
  onLogout, 
  onNavigateToBalance, 
  onNavigateToTransactions, 
  onNavigateToTransfer, 
  onNavigateToBills,
  onNavigateToBudgetTracker,
  onNavigateToSavingsGoals,
  onNavigateToNotifications,
  onNavigateToSettings
}) => {
  const { theme, colors } = useTheme();
  const { showConfirmation, showInfo } = useThemeAlert();
  const [userInfo, setUserInfo] = useState<{
    email: string;
    username: string;
    phoneNumber?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3); // Mock unread count
  
  // Card state
  const [cards, setCards] = useState<Card[]>([
    {
      id: '1',
      bankName: 'CITI',
      cardNumber: '4532 1234 5678 9012',
      cardHolder: 'Ahmed Hassan',
      expiryDate: '12/25',
      balance: 74747.88,
      cardType: 'visa',
      gradient: ['#3B82F6', '#A7F3D0', '#8B5CF6']
    },
    {
      id: '2',
      bankName: 'EGYPT BANK',
      cardNumber: '5555 1234 5678 9012',
      cardHolder: 'Ahmed Hassan',
      expiryDate: '12/25',
      balance: 45230.50,
      cardType: 'mastercard',
      gradient: ['#FDE68A', '#F472B6', '#8B5CF6']
    }
  ]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  useEffect(() => {
    loadUserInfo();
    loadRecentTransactions();
    loadCardData();
  }, []);

  useEffect(() => {
    if (userInfo?.username) {
      setCards(prevCards => prevCards.map(card => ({
        ...card,
        cardHolder: userInfo.username
      })));
    }
  }, [userInfo]);

  const loadUserInfo = async () => {
    try {
      const token = await apiService.getStoredToken();
      if (token) {
        // Get user info from the stored token data
        // The user info is stored when they login
        const storedUserInfo = await apiService.getStoredUserInfo();
        if (storedUserInfo) {
          setUserInfo({
            email: storedUserInfo.email,
            username: storedUserInfo.username,
            phoneNumber: storedUserInfo.phoneNumber
          });
        } else {
          // Fallback to demo data if no stored info
          setUserInfo({
            email: 'ahmed@example.com',
            username: 'Ahmed Hassan',
            phoneNumber: '+20 10 1234 5678'
          });
        }
      } else {
        // Demo mode - use test user data
        setUserInfo({
          email: 'ahmed@example.com',
          username: 'Ahmed Hassan',
          phoneNumber: '+20 10 1234 5678'
        });
      }
    } catch (error) {
      console.error('Failed to load user info:', error);
      // Demo mode fallback
      setUserInfo({
        email: 'ahmed@example.com',
        username: 'Ahmed Hassan',
        phoneNumber: '+20 10 1234 5678'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecentTransactions = async () => {
    try {
      setIsLoadingTransactions(true);
      const transactions = await apiService.getTransactions();
      // Get the 5 most recent transactions
      setRecentTransactions(transactions.slice(0, 5));
    } catch (error) {
      console.error('Failed to load recent transactions:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };


  const loadCardData = async () => {
    try {
      const accounts = await apiService.getAccounts();
      if (accounts && accounts.length > 0) {
        setCards(prevCards => prevCards.map((card, index) => ({
          ...card,
          cardHolder: userInfo?.username || 'Ahmed Hassan',
          balance: accounts[index]?.balance || card.balance
        })));
      }
    } catch (error) {
      console.error('Failed to load card data:', error);
    }
  };

  const maskCardNumber = (cardNumber: string) => {
    // Remove spaces and mask all digits except last 4
    const cleaned = cardNumber.replace(/\s/g, '');
    const masked = cleaned.replace(/\d(?=\d{4})/g, '*');
    // Add spaces back for formatting
    return masked.replace(/(.{4})/g, '$1 ').trim();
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
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  // Removed hardcoded functions - now using centralized transactionIcons.ts

  const getTransactionStatus = (transaction: Transaction) => {
    // All transactions are completed in the transactions page
    return 'completed';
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

  const groupTransactionsByDate = (transactions: Transaction[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const thisWeek = new Date(today);
    thisWeek.setDate(thisWeek.getDate() - 7);

    const groups = [
      {
        title: 'Today',
        transactions: transactions.filter(t => {
          const transactionDate = new Date(t.occurredAt);
          return transactionDate >= today;
        })
      },
      {
        title: 'Yesterday',
        transactions: transactions.filter(t => {
          const transactionDate = new Date(t.occurredAt);
          return transactionDate >= yesterday && transactionDate < today;
        })
      },
      {
        title: 'This Week',
        transactions: transactions.filter(t => {
          const transactionDate = new Date(t.occurredAt);
          return transactionDate >= thisWeek && transactionDate < yesterday;
        })
      }
    ];

    return groups.filter(group => group.transactions.length > 0);
  };

  const handleLogout = async () => {
    showConfirmation(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await apiService.removeStoredToken();
            onLogout();
          },
        },
      ]
    );
  };

  const FlippingCard: React.FC<{ card: Card }> = ({ card }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const flipAnimation = useRef(new Animated.Value(0)).current;
    const scaleAnimation = useRef(new Animated.Value(1)).current;
    const actionsAnimation = useRef(new Animated.Value(0)).current;
    const glowAnimation = useRef(new Animated.Value(0)).current;
    const touchStartTime = useRef(0);
    const touchStartX = useRef(0);
    const touchStartY = useRef(0);

    const startGlowAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    const handleCardPress = () => {
      if (isFlipped && !showActions) {
        // Return to front
        Animated.timing(flipAnimation, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }).start();
        setIsFlipped(false);
        setShowActions(false);
        glowAnimation.stopAnimation();
        glowAnimation.setValue(0);
      } else if (!isFlipped) {
        // Flip to back
        Animated.timing(flipAnimation, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
        setIsFlipped(true);
        startGlowAnimation();
      }
    };

    const handleActionPress = (action: string) => {
      Animated.timing(actionsAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowActions(false);
        showInfo('Action', `${action} pressed`);
      });
    };

    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to significant horizontal movement (swipe)
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderGrant: (evt) => {
        touchStartTime.current = Date.now();
        touchStartX.current = evt.nativeEvent.pageX;
        touchStartY.current = evt.nativeEvent.pageY;
      },
      onPanResponderMove: (_, gestureState) => {
        // If it's a significant horizontal swipe, don't handle it
        if (Math.abs(gestureState.dx) > 20) {
          return false;
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        const touchDuration = Date.now() - touchStartTime.current;
        const touchDistance = Math.sqrt(
          Math.pow(evt.nativeEvent.pageX - touchStartX.current, 2) +
          Math.pow(evt.nativeEvent.pageY - touchStartY.current, 2)
        );

        // Only handle as tap if it's a quick tap with minimal movement
        if (touchDuration < 300 && touchDistance < 20 && Math.abs(gestureState.dx) < 10) {
          handleCardPress();
        }
      },
    });

    const frontInterpolate = flipAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '180deg'],
    });

    const backInterpolate = flipAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['180deg', '360deg'],
    });

    const glowOpacity = glowAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.3],
    });

    const actionsScale = actionsAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1],
    });

    const actionsOpacity = actionsAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    });

    return (
      <View style={styles.cardContainer}>
        <View {...panResponder.panHandlers} style={styles.cardWrapper}>
          {/* Glow Effect */}
          <Animated.View
            style={[
              styles.glowEffect,
              {
                opacity: glowOpacity,
                backgroundColor: card.gradient[0],
              },
            ]}
          />
          
          {/* Card */}
          <Animated.View
            style={[
              styles.card,
              {
                transform: [{ rotateY: frontInterpolate }],
              },
            ]}
          >
            <LinearGradient
              colors={card.gradient as any}
              style={styles.cardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.bankName}>{card.bankName}</Text>
                  <View style={styles.cardTypeContainer}>
                    <Text style={styles.cardType}>{card.cardType.toUpperCase()}</Text>
                  </View>
                </View>
                
                <View style={styles.cardNumberContainer}>
                  <Text style={styles.cardNumber}>{maskCardNumber(card.cardNumber)}</Text>
                </View>
                
                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.cardHolderLabel}>CARD HOLDER</Text>
                    <Text style={styles.cardHolder}>{card.cardHolder}</Text>
                  </View>
                  <View>
                    <Text style={styles.expiryLabel}>EXPIRES</Text>
                    <Text style={styles.expiry}>{card.expiryDate}</Text>
                  </View>
                </View>
                
                <Text style={styles.tapHint}>Tap to view balance</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Back of Card */}
          <Animated.View
            style={[
              styles.card,
              styles.cardBack,
              {
                transform: [{ rotateY: backInterpolate }],
              },
            ]}
          >
            <LinearGradient
              colors={card.gradient as any}
              style={styles.cardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardContent}>
                <View style={styles.balanceContainer}>
                  <Text style={styles.balanceLabel}>BALANCE</Text>
                  <Text style={styles.balanceAmount}>
                    EGP {card.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </Text>
                </View>
                
                <Text style={styles.tapHint}>Tap to return to front</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </View>
    );
  };

  const quickActions = [
    // Core Banking
    {
      title: 'View Balance',
      icon: 'account-balance-wallet',
      color: '#1e40af',
      category: 'Banking',
      onPress: onNavigateToBalance,
    },
    {
      title: 'Transactions',
      icon: 'history',
      color: '#059669',
      category: 'Banking',
      onPress: onNavigateToTransactions,
    },
    {
      title: 'Transfer Money',
      icon: 'send',
      color: '#EF4444',
      category: 'Banking',
      onPress: onNavigateToTransfer,
    },
    {
      title: 'Pay Bills',
      icon: 'receipt',
      color: '#7c3aed',
      category: 'Banking',
      onPress: onNavigateToBills,
    },
    // Account Management
    {
      title: 'Budget Tracker',
      icon: 'pie-chart',
      color: '#ec4899',
      category: 'Management',
      onPress: onNavigateToBudgetTracker,
    },
    {
      title: 'Savings Wallet',
      icon: 'savings',
      color: '#06b6d4',
      category: 'Management',
      onPress: onNavigateToSavingsGoals,
    },
  ];

  const offers = [
    {
      id: '1',
      title: 'Personal Loan',
      description: 'Get up to EGP 500,000 with competitive rates',
      icon: 'money',
      color: '#A7F3D0',
      discount: '5.9% APR',
      validUntil: '2024-03-31',
    },
    {
      id: '2',
      title: 'Debit Card',
      description: 'Zero annual fee for first year',
      icon: 'account-balance',
      color: '#A7F3D0',
      discount: '0% Fee',
      validUntil: '2024-02-28',
    },
    {
      id: '3',
      title: 'Savings Account',
      description: 'Earn 15% interest on new deposits',
      icon: 'savings',
      color: '#A7F3D0',
      discount: '15% APY',
      validUntil: '2024-04-15',
    },
    {
      id: '4',
      title: 'Investment Fund',
      description: 'Start investing with EGP 1,000 minimum',
      icon: 'trending-up',
      color: '#A7F3D0',
      discount: 'No Fees',
      validUntil: '2024-06-30',
    },
  ];

  if (isLoading) {
    return (
      <LinearGradient colors={['#3B82F6', '#A7F3D0', '#8B5CF6']} style={styles.loadingContainer} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={(colors.gradient || ['#3B82F6', '#A7F3D0', '#8B5CF6']) as any}
      style={styles.container}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Welcome to EgyptBank!</Text>
            <Text style={styles.userName}>{userInfo?.username || 'User'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.notificationButton} onPress={onNavigateToNotifications}>
              <MaterialIcons name="notifications" size={24} color="#fff" />
              {unreadNotifications > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.settingsButton} onPress={onNavigateToSettings}>
              <MaterialIcons name="settings" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <MaterialIcons name="logout" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>


        {/* Cards Section */}
        <View style={styles.cardsSection}>
          <Text style={styles.sectionTitle}>Your Cards</Text>
          <FlatList
            data={cards}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            snapToInterval={width - 40}
            snapToAlignment="center"
            decelerationRate="fast"
            contentContainerStyle={styles.cardsContentContainer}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / (width - 40));
              setCurrentCardIndex(index);
            }}
            renderItem={({ item }) => <FlippingCard card={item} />}
          />
          
          {/* Card Indicators */}
          <View style={styles.cardIndicators}>
            {cards.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  index === currentCardIndex && styles.activeIndicator,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Quick Actions - Neumorphic Design */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          {/* Banking Services Row */}
          <View style={styles.neumorphicSection}>
            <View style={styles.actionsRow}>
              <BankingButton
                title="Transfer Money"
                icon="send"
                variant="primary"
                size="md"
                onPress={onNavigateToTransfer}
                style={styles.bankingButtonSpacing}
              />
              <BankingButton
                title="Pay Bills"
                icon="receipt"
                variant="accent"
                size="md"
                onPress={onNavigateToBills}
                style={styles.bankingButtonSpacing}
              />
              <BankingButton
                title="Transactions"
                icon="history"
                variant="secondary"
                size="md"
                onPress={onNavigateToTransactions}
                style={styles.bankingButtonSpacing}
              />
            </View>
          </View>
        </View>

        {/* Financial Planning - Neumorphic Design */}
        <View style={styles.financialPlanningContainer}>
          <Text style={styles.sectionTitle}>Financial Planning</Text>
          
          <View style={styles.neumorphicSection}>
            <View style={styles.actionsRow}>
              <BankingButton
                title="Budget Tracker"
                icon="pie-chart"
                variant="accent"
                size="md"
                onPress={onNavigateToBudgetTracker}
                style={styles.bankingButtonSpacing}
              />
              <BankingButton
                title="Saving Goals"
                icon="savings"
                variant="secondary"
                size="md"
                onPress={onNavigateToSavingsGoals}
                style={styles.bankingButtonSpacing}
              />
            </View>
          </View>
        </View>


        {/* Recent Activity - Enhanced Design */}
        <View style={styles.recentActivityContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity style={styles.viewAllButton} onPress={onNavigateToTransactions}>
              <Text style={styles.viewAllText}>View All</Text>
              <MaterialIcons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {isLoadingTransactions ? (
            <View style={styles.activityCard}>
              <View style={styles.loadingIconContainer}>
                <MaterialIcons name="refresh" size={24} color="#E6E6E6" />
              </View>
              <Text style={styles.activityText}>Loading transactions...</Text>
            </View>
          ) : recentTransactions.length > 0 ? (
            <View style={styles.transactionsList}>
              {/* Transaction Summary */}
              <View style={styles.transactionSummary}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Today</Text>
                  <Text style={styles.summaryAmount}>
                    {formatCurrency(recentTransactions.reduce((sum, t) => sum + t.amount, 0))}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Transactions</Text>
                  <Text style={styles.summaryCount}>{recentTransactions.length}</Text>
                </View>
              </View>

              {/* Grouped Transactions */}
              {groupTransactionsByDate(recentTransactions).map((group, groupIndex) => (
                <View key={groupIndex} style={styles.transactionGroup}>
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  {group.transactions.map((transaction, index) => (
                    <View key={transaction.id} style={styles.transactionCardContainer}>
                      <View style={styles.transactionCard}>
                        <View style={styles.transactionHeader}>
                          <View style={styles.transactionIconContainer}>
                            {(() => {
                              const iconConfig = getTransactionIconConfig(transaction.category, transaction.txnType, theme);
                              return (
                                <View style={[styles.transactionIcon, { backgroundColor: iconConfig.color[theme as 'light' | 'dark'] }]}>
                                  <MaterialIcons name={iconConfig.icon} size={20} color="#fff" />
                                </View>
                              );
                            })()}
                          </View>
                          
                          <View style={styles.transactionInfo}>
                            <Text style={styles.transactionDescription} numberOfLines={1}>
                              {transaction.description}
                            </Text>
                            <Text style={styles.transactionCategory}>
                              {transaction.category}
                            </Text>
                          </View>
                          
                          <View style={styles.transactionAmount}>
                            {(() => {
                              const iconConfig = getTransactionIconConfig(transaction.category, transaction.txnType, theme);
                              return (
                                <Text style={[
                                  styles.amountText,
                                  { color: iconConfig.color[theme as 'light' | 'dark'] }
                                ]}>
                                  {transaction.txnType === 'DEBIT' ? '-' : '+'}
                                  {formatCurrency(transaction.amount)}
                                </Text>
                              );
                            })()}
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(getTransactionStatus(transaction)) }]}>
                              <Text style={styles.statusText}>{getTransactionStatus(transaction)}</Text>
                            </View>
                          </View>
                        </View>
                        <Text style={styles.transactionDate}>
                          {formatDate(transaction.occurredAt)}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.activityCard}>
              <View style={styles.emptyIconContainer}>
                <MaterialIcons name="receipt-long" size={32} color="#E6E6E6" />
              </View>
              <Text style={styles.activityText}>
                No recent activity. Start by exploring the quick actions above!
              </Text>
            </View>
          )}
        </View>

        {/* Offers Section */}
        <View style={styles.offersContainer}>
          <Text style={styles.sectionTitle}>Special Offers</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.offersScrollContent}
          >
            {offers.map((offer) => (
              <TouchableOpacity key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={[styles.offerIcon, { backgroundColor: offer.color }]}>
                    <MaterialIcons name={offer.icon as any} size={24} color="#fff" />
                  </View>
                  <View style={styles.offerDiscount}>
                    <Text style={styles.discountText}>{offer.discount}</Text>
                  </View>
                </View>
                <View style={styles.offerContent}>
                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerDescription}>{offer.description}</Text>
                  <Text style={styles.offerValidUntil}>Valid until {offer.validUntil}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* App Info */}
        <View style={styles.appInfoContainer}>
          <Text style={styles.appName}>EgyptBank</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            Your personal finance management companion
          </Text>
        </View>
      </ScrollView>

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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  welcomeContainer: {
    flex: 1,
  },
  welcomeText: {
    color: '#fff',
    fontSize: 16,
    opacity: 0.9,
  },
  userName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationButton: {
    padding: 8,
    marginRight: 8,
    borderRadius: 0,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.3)',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#F44336',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1e3a8a',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  settingsButton: {
    padding: 8,
    marginRight: 8,
    borderRadius: 0,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutButton: {
    padding: 8,
    borderRadius: 0,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
    marginLeft: 4,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - 60) / 2,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  // Neumorphic Design Styles
  neumorphicSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  financialPlanningContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  bankingButtonSpacing: {
    marginHorizontal: 8,
    marginVertical: 8,
  },
  // Card Styles
  cardsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  cardsContentContainer: {
    paddingHorizontal: 10,
  },
  cardContainer: {
    width: width - 40,
    height: 200,
    marginHorizontal: 10,
  },
  cardWrapper: {
    flex: 1,
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 20,
    opacity: 0,
  },
  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    backfaceVisibility: 'hidden',
  },
  cardBack: {
    transform: [{ rotateY: '180deg' }],
  },
  cardGradient: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'space-between',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardTypeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cardType: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardNumberContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  cardNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardHolderLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  cardHolder: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  expiryLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  expiry: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tapHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  balanceContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 10,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#fff',
  },
  recentActivityContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 0,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  viewAllText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    marginRight: 5,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  activityCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  loadingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: 'bold',
    lineHeight: 22,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  transactionsList: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  transactionSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  summaryCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 15,
  },
  transactionGroup: {
    marginBottom: 15,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    marginLeft: 5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
    borderColor: '#e0e0e0',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionIconContainer: {
    marginRight: 12,
    position: 'relative',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F59E0B',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  transactionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transactionDate: {
    fontSize: 12,
    color: '#333333',
    fontWeight: 'bold',
  },
  transactionCategory: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 2,
    fontWeight: 'bold',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  appInfoContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  appVersion: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  appDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  offersContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  offersScrollContent: {
    paddingRight: 16,
  },
  offerCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 0,
    padding: 16,
    marginRight: 12,
    width: 200,
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  offerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offerDiscount: {
    backgroundColor: 'rgba(167, 243, 208, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 0,
  },
  discountText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  offerContent: {
    marginBottom: 12,
  },
  offerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  offerDescription: {
    fontSize: 13,
    color: '#E0E0E0',
    marginBottom: 6,
    lineHeight: 18,
  },
  offerValidUntil: {
    fontSize: 11,
    color: '#B0B0B0',
  },
});

export default LandingScreen;
