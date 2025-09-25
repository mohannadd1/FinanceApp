import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface BankingButtonProps {
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'success';
  size?: 'sm' | 'md' | 'lg';
  style?: any;
}

export const BankingButton: React.FC<BankingButtonProps> = ({
  title,
  icon,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.8)).current;
  const shineAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const hoverAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Glow animation
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.8,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    glowAnimation.start();

    return () => glowAnimation.stop();
  }, [glowAnim]);

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.92,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shineAnim, {
        toValue: width + 100,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 300,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(shineAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleHoverIn = () => {
    Animated.spring(hoverAnim, {
      toValue: 1,
      tension: 200,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handleHoverOut = () => {
    Animated.spring(hoverAnim, {
      toValue: 0,
      tension: 200,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const getVariantColors = () => {
    switch (variant) {
      case 'primary':
        return {
          gradient: ['#4BC9C9', '#3B82F6'],
          glow: '#4BC9C9',
          border: 'rgba(75, 201, 201, 0.3)',
        };
      case 'secondary':
        return {
          gradient: ['#A88CFF', '#8B5CF6'],
          glow: '#A88CFF',
          border: 'rgba(168, 140, 255, 0.3)',
        };
      case 'accent':
        return {
          gradient: ['#5AF08B', '#22C55E'],
          glow: '#5AF08B',
          border: 'rgba(90, 240, 139, 0.3)',
        };
      case 'success':
        return {
          gradient: ['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.08)'],
          glow: '#FFFFFF',
          border: 'rgba(255, 255, 255, 0.2)',
        };
      default:
        return {
          gradient: ['#4BC9C9', '#3B82F6'],
          glow: '#4BC9C9',
          border: 'rgba(75, 201, 201, 0.3)',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          width: 100,
          height: 100,
          padding: 12,
          iconSize: 24,
          fontSize: 12,
        };
      case 'md':
        return {
          width: 120,
          height: 120,
          padding: 16,
          iconSize: 28,
          fontSize: 14,
        };
      case 'lg':
        return {
          width: 140,
          height: 140,
          padding: 20,
          iconSize: 32,
          fontSize: 16,
        };
      default:
        return {
          width: 120,
          height: 120,
          padding: 16,
          iconSize: 28,
          fontSize: 14,
        };
    }
  };

  const colors = getVariantColors();
  const sizes = getSizeStyles();

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.container,
          {
            width: sizes.width,
            height: sizes.height,
            borderColor: colors.border,
          },
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        {/* Glow Effect */}
        <Animated.View
          style={[
            styles.glowEffect,
            {
              opacity: glowAnim,
              backgroundColor: colors.glow + '20',
            },
          ]}
        />

        {/* Hover Effect */}
        <Animated.View
          style={[
            styles.hoverEffect,
            {
              opacity: hoverAnim,
              backgroundColor: colors.glow + '10',
            },
          ]}
        />

        {/* Background Gradient */}
        <LinearGradient
          colors={colors.gradient}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Blur Overlay */}
          <BlurView intensity={25} style={styles.blurOverlay}>
            {/* Content */}
            <View style={[styles.content, { padding: sizes.padding }]}>
              {/* Icon with Glow */}
              <Animated.View style={[styles.iconContainer, { opacity: glowAnim }]}>
                <MaterialIcons
                  name={icon}
                  size={sizes.iconSize}
                  color="#FFFFFF"
                  style={[
                    styles.icon,
                    {
                      textShadowColor: colors.glow,
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 8,
                    },
                  ]}
                />
              </Animated.View>

              {/* Title */}
              <Text
                style={[
                  styles.title,
                  {
                    fontSize: sizes.fontSize,
                    textShadowColor: colors.glow + '40',
                  },
                ]}
                numberOfLines={2}
              >
                {title}
              </Text>
            </View>

            {/* Shine Effect */}
            <Animated.View
              style={[
                styles.shineEffect,
                {
                  transform: [{ translateX: shineAnim }],
                },
              ]}
            />

            {/* Glass Reflection */}
            <LinearGradient
              colors={['rgba(255,255,255,0.1)', 'transparent']}
              style={styles.glassReflection}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </BlurView>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    // Neumorphic shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    // Additional neumorphic light shadow
    // Note: React Native doesn't support multiple shadows, so we'll use the main shadow
  },
  glowEffect: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 30,
    zIndex: -1,
  },
  hoverEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    zIndex: 1,
  },
  gradient: {
    flex: 1,
    borderRadius: 20,
  },
  blurOverlay: {
    flex: 1,
    borderRadius: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 8,
  },
  icon: {
    // Icon glow effect will be applied via textShadow in component
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  shineEffect: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  glassReflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    borderRadius: 20,
  },
});

export default BankingButton;