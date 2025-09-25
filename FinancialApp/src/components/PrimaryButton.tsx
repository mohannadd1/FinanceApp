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
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';

interface PrimaryButtonProps {
  title: string;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  style?: any;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  size = 'md',
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!disabled && !loading) {
      // Subtle glow animation
      const glowAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.3,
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
      glowAnimation.start();

      return () => glowAnimation.stop();
    }
  }, [disabled, loading, glowAnim]);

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

  const getVariantConfig = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: '#3B82F6',
          textColor: '#FFFFFF',
          shadowColor: '#3B82F6',
        };
      case 'secondary':
        return {
          backgroundColor: '#8B5CF6',
          textColor: '#FFFFFF',
          shadowColor: '#8B5CF6',
        };
      case 'accent':
        return {
          backgroundColor: '#4BC9C9',
          textColor: '#FFFFFF',
          shadowColor: '#4BC9C9',
        };
      case 'success':
        return {
          backgroundColor: '#22C55E',
          textColor: '#FFFFFF',
          shadowColor: '#22C55E',
        };
      case 'warning':
        return {
          backgroundColor: '#F59E0B',
          textColor: '#FFFFFF',
          shadowColor: '#F59E0B',
        };
      case 'error':
        return {
          backgroundColor: '#EF4444',
          textColor: '#FFFFFF',
          shadowColor: '#EF4444',
        };
      default:
        return {
          backgroundColor: '#3B82F6',
          textColor: '#FFFFFF',
          shadowColor: '#3B82F6',
        };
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

  const config = getVariantConfig();
  const sizeConfig = getSizeConfig();
  const isDisabled = disabled || loading;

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
            backgroundColor: isDisabled ? '#6B7280' : config.backgroundColor,
            shadowColor: isDisabled ? '#6B7280' : config.shadowColor,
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
              backgroundColor: config.shadowColor + '20',
            },
          ]}
        />

        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator size="small" color={config.textColor} />
          ) : (
            <>
              {icon && (
                <MaterialIcons
                  name={icon}
                  size={sizeConfig.iconSize}
                  color={config.textColor}
                  style={styles.icon}
                />
              )}
              <Text
                style={[
                  styles.text,
                  {
                    fontSize: sizeConfig.fontSize,
                    color: config.textColor,
                  },
                ]}
              >
                {title}
              </Text>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 0,
  },
  glowEffect: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 14,
    zIndex: -1,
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
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default PrimaryButton;

