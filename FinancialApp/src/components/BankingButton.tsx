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
import { useTheme } from '../contexts/ThemeContext';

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
    const { theme } = useTheme();
    const lightGradient = ['#3B82F6', '#8B5CF6'];
    const darkGradient = ['#3B82F6', '#8B5CF6'];
    const gradient = theme === 'dark' ? darkGradient : lightGradient;
    const glowColor = theme === 'dark' ? '#3B82F6' : '#3B82F6';
    const borderColor = theme === 'dark' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.3)';
    const hoverColor = theme === 'dark' ? '#3B82F6' : '#3B82F6';

    switch (variant) {
      case 'primary':
        return {
          gradient,
          glow: glowColor,
          border: borderColor,
          hoverColor,
        };
      case 'secondary':
        return {
          gradient,
          glow: glowColor,
          border: borderColor,
          hoverColor,
        };
      case 'accent':
        return {
          gradient,
          glow: glowColor,
          border: borderColor,
          hoverColor,
        };
      case 'success':
        return {
          gradient,
          glow: glowColor,
          border: borderColor,
          hoverColor,
        };
      default:
        return {
          gradient,
          glow: glowColor,
          border: borderColor,
          hoverColor,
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
              backgroundColor: colors.glow + '40',
            },
          ]}
        />

        {/* Hover Effect */}
        <Animated.View
          style={[
            styles.hoverEffect,
            {
              opacity: hoverAnim,
              backgroundColor: colors.hoverColor + '30',
            },
          ]}
        />

        {/* Background Gradient */}
        <LinearGradient
          colors={colors.gradient as any}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Blur Overlay */}
          <BlurView intensity={15} style={styles.blurOverlay}>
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
                      textShadowRadius: 12,
                      fontWeight: '900',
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
                    textShadowColor: colors.glow + '60',
                    fontWeight: '900',
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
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
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                },
              ]}
            />

            {/* Glass Reflection */}
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'transparent']}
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
    // Glassmorphism shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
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
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 18,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  shineEffect: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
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