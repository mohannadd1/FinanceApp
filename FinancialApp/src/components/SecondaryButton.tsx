import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
  ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';

interface SecondaryButtonProps {
  title: string;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'ghost' | 'text';
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  style?: any;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  title,
  onPress,
  size = 'md',
  variant = 'outline',
  color = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const borderAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!disabled && !loading) {
      // Subtle border animation for outline variant
      if (variant === 'outline') {
        const borderAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(borderAnim, {
              toValue: 1.5,
              duration: 1500,
              useNativeDriver: false,
            }),
            Animated.timing(borderAnim, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: false,
            }),
          ])
        );
        borderAnimation.start();

        return () => borderAnimation.stop();
      }
    }
  }, [disabled, loading, variant, borderAnim]);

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
          toValue: 0.7,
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

  const getColorConfig = () => {
    switch (color) {
      case 'primary':
        return '#3B82F6';
      case 'secondary':
        return '#8B5CF6';
      case 'accent':
        return '#4BC9C9';
      case 'success':
        return '#22C55E';
      case 'warning':
        return '#F59E0B';
      case 'error':
        return '#EF4444';
      default:
        return '#3B82F6';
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

  const colorConfig = getColorConfig();
  const sizeConfig = getSizeConfig();
  const isDisabled = disabled || loading;
  const disabledColor = '#6B7280';

  const getButtonStyle = () => {
    const baseStyle = {
      height: sizeConfig.height,
      paddingHorizontal: sizeConfig.paddingHorizontal,
    };

    switch (variant) {
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: isDisabled ? 1 : borderAnim,
          borderColor: isDisabled ? disabledColor : colorConfig,
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? 'rgba(107, 114, 128, 0.1)' : `${colorConfig}20`,
          borderWidth: 0,
        };
      case 'text':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return baseStyle;
    }
  };

  const getTextColor = () => {
    if (isDisabled) return disabledColor;
    return colorConfig;
  };

  const ButtonContent = () => {
    if (variant === 'ghost') {
      return (
        <BlurView intensity={20} style={styles.blurContainer}>
          <View style={[styles.content, getButtonStyle()]}>
            {loading ? (
              <ActivityIndicator size="small" color={getTextColor()} />
            ) : (
              <>
                {icon && (
                  <MaterialIcons
                    name={icon}
                    size={sizeConfig.iconSize}
                    color={getTextColor()}
                    style={styles.icon}
                  />
                )}
                <Text
                  style={[
                    styles.text,
                    {
                      fontSize: sizeConfig.fontSize,
                      color: getTextColor(),
                    },
                  ]}
                >
                  {title}
                </Text>
              </>
            )}
          </View>
        </BlurView>
      );
    }

    return (
      <View style={[styles.content, getButtonStyle()]}>
        {loading ? (
          <ActivityIndicator size="small" color={getTextColor()} />
        ) : (
          <>
            {icon && (
              <MaterialIcons
                name={icon}
                size={sizeConfig.iconSize}
                color={getTextColor()}
                style={styles.icon}
              />
            )}
            <Text
              style={[
                styles.text,
                {
                  fontSize: sizeConfig.fontSize,
                  color: getTextColor(),
                },
              ]}
            >
              {title}
            </Text>
          </>
        )}
      </View>
    );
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
          getButtonStyle(),
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.9}
      >
        <ButtonContent />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  blurContainer: {
    borderRadius: 12,
    flex: 1,
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SecondaryButton;

