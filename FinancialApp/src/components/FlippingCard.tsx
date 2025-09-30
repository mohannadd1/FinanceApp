import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  PanResponder,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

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

interface FlippingCardProps {
  card: Card;
  onCardPress: (card: Card) => void;
  onViewBalance: (card: Card) => void;
  onFreezeCard: (card: Card) => void;
  onViewTransactions: (card: Card) => void;
}

const FlippingCard: React.FC<FlippingCardProps> = ({
  card,
  onCardPress,
  onViewBalance,
  onFreezeCard,
  onViewTransactions,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const actionsAnimation = useRef(new Animated.Value(0)).current;
  const glowAnimation = useRef(new Animated.Value(0)).current;
  const touchStartTime = useRef(0);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // PanResponder to handle touch events precisely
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

  // Enhanced animations
  const startGlowAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnimation, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleCardPress = () => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnimation, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    if (!isFlipped) {
      // Flip to show balance
      setIsFlipped(true);
      Animated.timing(flipAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
      startGlowAnimation();
    } else if (showActions) {
      // Hide quick actions
      Animated.timing(actionsAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowActions(false);
      });
    } else {
      // Return to first view (flip back)
      setIsFlipped(false);
      setShowActions(false);
      Animated.timing(flipAnimation, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();
      glowAnimation.stopAnimation();
      glowAnimation.setValue(0);
    }
  };

  const handleActionPress = (action: string) => {
    Animated.timing(actionsAnimation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowActions(false);
    });
    
    switch (action) {
      case 'balance':
        onViewBalance(card);
        break;
      case 'freeze':
        onFreezeCard(card);
        break;
      case 'transactions':
        onViewTransactions(card);
        break;
    }
  };

  // Enhanced interpolations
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
    outputRange: [0.3, 0.8],
  });

  const actionsScale = actionsAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const actionsOpacity = actionsAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const frontAnimatedStyle = {
    transform: [
      { rotateY: frontInterpolate },
      { scale: scaleAnimation },
    ],
  };

  const backAnimatedStyle = {
    transform: [
      { rotateY: backInterpolate },
      { scale: scaleAnimation },
    ],
  };

  const actionsAnimatedStyle = {
    transform: [{ scale: actionsScale }],
    opacity: actionsOpacity,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EGP',
    }).format(amount);
  };

  const maskCardNumber = (cardNumber: string) => {
    // Remove spaces and mask all digits except last 4
    const cleaned = cardNumber.replace(/\s/g, '');
    const masked = cleaned.replace(/\d(?=\d{4})/g, '*');
    // Add spaces back for formatting
    return masked.replace(/(.{4})/g, '$1 ').trim();
  };

  return (
    <View style={styles.cardContainer}>
      <View {...panResponder.panHandlers} style={styles.cardWrapper}>
        {/* Glow Effect */}
        <Animated.View 
          style={[
            styles.glowEffect,
            {
              opacity: glowOpacity,
              shadowColor: card.gradient[0],
              shadowRadius: 20,
            }
          ]}
        />
        
        {/* Front of Card */}
        <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
          <LinearGradient
            colors={[card.gradient[0], card.gradient[1] || card.gradient[0]]}
            style={styles.cardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.bankName}>{card.bankName}</Text>
              <View style={styles.cardTypeContainer}>
                <MaterialIcons 
                  name={card.cardType === 'visa' ? 'credit-card' : 'payment'} 
                  size={24} 
                  color="#fff" 
                />
              </View>
            </View>
            
            <View style={styles.cardMiddle}>
              <Text style={styles.cardNumber}>{maskCardNumber(card.cardNumber)}</Text>
              <Text style={styles.tapHint}>Tap to view balance</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <View style={styles.cardHolderInfo}>
                <Text style={styles.cardHolderLabel}>CARD HOLDER</Text>
                <Text style={styles.cardHolderName}>{card.cardHolder}</Text>
              </View>
              <View style={styles.expiryInfo}>
                <Text style={styles.expiryLabel}>EXPIRES</Text>
                <Text style={styles.expiryDate}>{card.expiryDate}</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Back of Card */}
        <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
          <LinearGradient
            colors={[card.gradient[1] || card.gradient[0], card.gradient[0]]}
            style={styles.cardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.balanceContainer}>
              <MaterialIcons name="account-balance-wallet" size={40} color="#fff" />
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceAmount}>{formatCurrency(card.balance)}</Text>
              <Text style={styles.tapHint}>Tap to return to front</Text>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>

      {/* Enhanced Quick Actions */}
      {showActions && (
        <Animated.View style={[styles.quickActionsContainer, actionsAnimatedStyle]}>
          <BlurView intensity={25} style={styles.actionsBlur}>
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#4BC9C9' }]}
                onPress={() => handleActionPress('balance')}
                activeOpacity={0.8}
              >
                <MaterialIcons name="visibility" size={20} color="#fff" />
                <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.8}>View Balance</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#FF4444' }]}
                onPress={() => handleActionPress('freeze')}
                activeOpacity={0.8}
              >
                <MaterialIcons name="pause" size={20} color="#fff" />
                <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.8}>Freeze Card</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#5AF08B' }]}
                onPress={() => handleActionPress('transactions')}
                activeOpacity={0.8}
              >
                <MaterialIcons name="history" size={20} color="#fff" />
                <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.8}>Transactions</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                Animated.timing(actionsAnimation, {
                  toValue: 0,
                  duration: 200,
                  useNativeDriver: true,
                }).start(() => setShowActions(false));
              }}
            >
              <MaterialIcons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </BlurView>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    position: 'relative',
  },
  cardWrapper: {
    width: width - 40,
    height: 220,
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 26,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    elevation: 20,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  cardFront: {
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  cardBack: {
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardTypeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardMiddle: {
    alignItems: 'center',
    marginVertical: 20,
  },
  cardNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 3,
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tapHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardHolderInfo: {
    flex: 1,
  },
  cardHolderLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
    letterSpacing: 1,
  },
  cardHolderName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  expiryInfo: {
    alignItems: 'flex-end',
  },
  expiryLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
    letterSpacing: 1,
  },
  expiryDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  balanceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
    fontWeight: '500',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  quickActionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 16,
  },
  actionsBlur: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(14, 15, 17, 0.8)',
  },
  quickActions: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    minWidth: 90,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionText: {
    color: '#fff',
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  closeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF4444',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default FlippingCard;
