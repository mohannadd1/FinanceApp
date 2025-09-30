import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

interface AnimatedCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
  hoverEnabled?: boolean;
  variant?: 'glass' | 'neumorphic' | 'gradient';
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  onPress,
  style,
  hoverEnabled = true,
  variant = 'glass',
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const hoverAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (hoverEnabled) {
      // Subtle glow animation
      const glowAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      glowAnimation.start();

      return () => glowAnimation.stop();
    }
  }, [hoverEnabled, glowAnim]);

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.95,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      tension: 300,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handleHoverIn = () => {
    if (hoverEnabled) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.05,
          tension: 200,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(hoverAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handleHoverOut = () => {
    if (hoverEnabled) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 200,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(hoverAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const getCardStyle = () => {
    switch (variant) {
      case 'glass':
        return {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
        };
      case 'neumorphic':
        return {
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
        };
      case 'gradient':
        return {
          backgroundColor: 'transparent',
          borderColor: 'rgba(255, 255, 255, 0.3)',
        };
      default:
        return {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
        };
    }
  };

  const cardStyle = getCardStyle();
  const shadowOpacity = hoverAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 0.25],
  });

  const CardContent = () => {
    if (variant === 'gradient') {
      return (
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.2)', 'rgba(139, 92, 246, 0.2)']}
          style={[styles.cardContent, cardStyle]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {children}
        </LinearGradient>
      );
    }

    return (
      <BlurView intensity={20} style={[styles.cardContent, cardStyle]}>
        {children}
      </BlurView>
    );
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { scale: scaleAnim },
            { scale: pressAnim },
          ],
          shadowOpacity,
        },
        style,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={handleHoverIn}
        onPressOut={handleHoverOut}
        activeOpacity={0.9}
        style={styles.touchable}
      >
        {/* Hover Glow Effect */}
        <Animated.View
          style={[
            styles.hoverGlow,
            {
              opacity: hoverAnim,
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
            },
          ]}
        />

        {/* Subtle Glow Animation */}
        <Animated.View
          style={[
            styles.subtleGlow,
            {
              opacity: glowAnim,
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
            },
          ]}
        />

        <CardContent />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  touchable: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardContent: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    minHeight: 100,
  },
  hoverGlow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 25,
    zIndex: -1,
  },
  subtleGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    zIndex: -1,
  },
});

export default AnimatedCard;

