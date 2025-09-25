import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface TertiaryButtonProps {
  title?: string;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'link' | 'icon';
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  iconPosition?: 'left' | 'right';
  underline?: boolean;
  style?: any;
}

export const TertiaryButton: React.FC<TertiaryButtonProps> = ({
  title,
  onPress,
  size = 'md',
  variant = 'link',
  color = 'primary',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  underline = false,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const underlineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!disabled && !loading && underline) {
      // Underline animation
      const underlineAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(underlineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(underlineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      underlineAnimation.start();

      return () => underlineAnimation.stop();
    }
  }, [disabled, loading, underline, underlineAnim]);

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
          toValue: 0.6,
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
          height: 32,
          paddingHorizontal: 12,
          fontSize: 14,
          iconSize: 16,
        };
      case 'md':
        return {
          height: 40,
          paddingHorizontal: 16,
          fontSize: 16,
          iconSize: 20,
        };
      case 'lg':
        return {
          height: 48,
          paddingHorizontal: 20,
          fontSize: 18,
          iconSize: 24,
        };
      default:
        return {
          height: 40,
          paddingHorizontal: 16,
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

    if (variant === 'icon') {
      return {
        ...baseStyle,
        width: sizeConfig.height, // Square for icon-only buttons
        paddingHorizontal: 0,
      };
    }

    return baseStyle;
  };

  const getTextColor = () => {
    if (isDisabled) return disabledColor;
    return colorConfig;
  };

  const underlineOpacity = underlineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const renderContent = () => {
    if (variant === 'icon') {
      return (
        <View style={styles.iconContainer}>
          {loading ? (
            <ActivityIndicator size="small" color={getTextColor()} />
          ) : (
            <MaterialIcons
              name={icon as any}
              size={sizeConfig.iconSize}
              color={getTextColor()}
            />
          )}
        </View>
      );
    }

    return (
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={getTextColor()} />
        ) : (
          <>
            {icon && iconPosition === 'left' && (
              <MaterialIcons
                name={icon}
                size={sizeConfig.iconSize}
                color={getTextColor()}
                style={styles.iconLeft}
              />
            )}
            <Text
              style={[
                styles.text,
                {
                  fontSize: sizeConfig.fontSize,
                  color: getTextColor(),
                  textDecorationLine: underline ? 'underline' : 'none',
                },
              ]}
            >
              {title}
            </Text>
            {icon && iconPosition === 'right' && (
              <MaterialIcons
                name={icon}
                size={sizeConfig.iconSize}
                color={getTextColor()}
                style={styles.iconRight}
              />
            )}
          </>
        )}
        {underline && (
          <Animated.View
            style={[
              styles.underline,
              {
                opacity: underlineOpacity,
                backgroundColor: getTextColor(),
              },
            ]}
          />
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
        {renderContent()}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  text: {
    fontWeight: '500',
    textAlign: 'center',
  },
  underline: {
    position: 'absolute',
    bottom: -2,
    left: 0,
    right: 0,
    height: 1,
  },
});

export default TertiaryButton;

