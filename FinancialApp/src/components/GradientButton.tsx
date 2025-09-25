import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

interface GradientButtonProps {
  title: string;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
  gradient?: 'primary' | 'secondary' | 'accent' | 'sunset' | 'ocean' | 'custom';
  customColors?: string[];
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  animated?: boolean;
  style?: any;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  size = 'md',
  gradient = 'primary',
  customColors,
  loading = false,
  disabled = false,
  icon,
  animated = true,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const gradientAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!disabled && !loading && animated) {
      // Animated gradient effect
      const gradientAnimation = Animated.loop(
        Animated.timing(gradientAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: false,
        })
      );

      // Glow effect
      const glowAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.5,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );

      gradientAnimation.start();
      glowAnimation.start();

      return () => {
        gradientAnimation.stop();
        glowAnimation.stop();
      };
    }
  }, [disabled, loading, animated, gradientAnim, glowAnim]);

  const handlePressIn = () => {
    if (!disabled && !loading) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0.95,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.8,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handlePressOut = () => {
    if (!disabled && !loading) {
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
      ]).start();
    }
  };

  const getGradientColors = () => {
    if (customColors) return customColors;

    switch (gradient) {
      case 'primary':
        return ['#3B82F6', '#8B5CF6'];
      case 'secondary':
        return ['#8B5CF6', '#4BC9C9'];
      case 'accent':
        return ['#4BC9C9', '#22C55E'];
      case 'sunset':
        return ['#F59E0B', '#EF4444', '#8B5CF6'];
      case 'ocean':
        return ['#0891B2', '#3B82F6', '#8B5CF6'];
      default:
        return ['#3B82F6', '#8B5CF6'];
    }
  };

  const getSizeConfig = () => {
    switch (size) {
      case 'sm':
        return {
          height: 36,
          paddingHorizontal: 16,
          fontSize: 14,
          iconSize: 16,
        };
      case 'md':
        return {
          height: 44,
          paddingHorizontal: 20,
          fontSize: 16,
          iconSize: 20,
        };
      case 'lg':
        return {
          height: 52,
          paddingHorizontal: 24,
          fontSize: 18,
          iconSize: 24,
        };
      default:
        return {
          height: 44,
          paddingHorizontal: 20,
          fontSize: 16,
          iconSize: 20,
        };
    }
  };

  const gradientColors = getGradientColors();
  const sizeConfig = getSizeConfig();
  const isDisabled = disabled || loading;

  // Animated gradient interpolation
  const animatedGradient = gradientAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const getGradientStart = () => {
    if (animated) {
      return {
        x: animatedGradient,
        y: animatedGradient,
      };
    }
    return { x: 0, y: 0 };
  };

  const getGradientEnd = () => {
    if (animated) {
      return {
        x: 1 - animatedGradient,
        y: 1 - animatedGradient,
      };
    }
    return { x: 1, y: 1 };
  };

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
            height: sizeConfig.height,
            paddingHorizontal: sizeConfig.paddingHorizontal,
            backgroundColor: isDisabled ? '#6B7280' : 'transparent',
          },
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.9}
      >
        {/* Glow Effect */}
        <Animated.View
          style={[
            styles.glowEffect,
            {
              opacity: glowAnim,
              backgroundColor: gradientColors[0] + '20',
            },
          ]}
        />

        {!isDisabled ? (
          <LinearGradient
            colors={gradientColors}
            style={styles.gradient}
            start={getGradientStart()}
            end={getGradientEnd()}
          >
            <View style={styles.content}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  {icon && (
                    <MaterialIcons
                      name={icon}
                      size={sizeConfig.iconSize}
                      color="#FFFFFF"
                      style={styles.icon}
                    />
                  )}
                  <Text
                    style={[
                      styles.text,
                      {
                        fontSize: sizeConfig.fontSize,
                      },
                    ]}
                  >
                    {title}
                  </Text>
                </>
              )}
            </View>
          </LinearGradient>
        ) : (
          <View style={[styles.gradient, { backgroundColor: '#6B7280' }]}>
            <View style={styles.content}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  {icon && (
                    <MaterialIcons
                      name={icon}
                      size={sizeConfig.iconSize}
                      color="#FFFFFF"
                      style={styles.icon}
                    />
                  )}
                  <Text
                    style={[
                      styles.text,
                      {
                        fontSize: sizeConfig.fontSize,
                      },
                    ]}
                  >
                    {title}
                  </Text>
                </>
              )}
            </View>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  glowEffect: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 15,
    zIndex: -1,
  },
  gradient: {
    flex: 1,
    width: '100%',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default GradientButton;

