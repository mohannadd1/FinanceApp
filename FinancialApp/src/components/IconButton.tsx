import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
  View,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';

interface IconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress?: () => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'solid' | 'outline' | 'ghost' | 'gradient' | 'glass';
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  loading?: boolean;
  disabled?: boolean;
  badge?: number;
  style?: any;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onPress,
  size = 'md',
  variant = 'solid',
  color = 'primary',
  loading = false,
  disabled = false,
  badge,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!disabled && !loading) {
      // Subtle pulse animation
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    }
  }, [disabled, loading, pulseAnim]);

  const handlePressIn = () => {
    if (!disabled && !loading) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0.9,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.7,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(rotateAnim, {
          toValue: 1,
          tension: 200,
          friction: 8,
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
        Animated.spring(rotateAnim, {
          toValue: 0,
          tension: 200,
          friction: 8,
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
      case 'xs':
        return { size: 24, iconSize: 12 };
      case 'sm':
        return { size: 32, iconSize: 16 };
      case 'md':
        return { size: 40, iconSize: 20 };
      case 'lg':
        return { size: 48, iconSize: 24 };
      case 'xl':
        return { size: 56, iconSize: 28 };
      default:
        return { size: 40, iconSize: 20 };
    }
  };

  const colorConfig = getColorConfig();
  const sizeConfig = getSizeConfig();
  const isDisabled = disabled || loading;
  const disabledColor = '#6B7280';

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const getButtonStyle = () => {
    const baseStyle = {
      width: sizeConfig.size,
      height: sizeConfig.size,
      borderRadius: sizeConfig.size / 2,
    };

    switch (variant) {
      case 'solid':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? disabledColor : colorConfig,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: isDisabled ? disabledColor : colorConfig,
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? 'rgba(107, 114, 128, 0.1)' : `${colorConfig}20`,
        };
      case 'gradient':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      case 'glass':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? disabledColor : colorConfig,
        };
    }
  };

  const getIconColor = () => {
    if (isDisabled) return disabledColor;
    if (variant === 'outline' || variant === 'ghost') return colorConfig;
    return '#FFFFFF';
  };

  const renderButtonContent = () => {
    const buttonStyle = getButtonStyle();
    const iconColor = getIconColor();

    if (variant === 'gradient') {
      return (
        <LinearGradient
          colors={[colorConfig, colorConfig + '80']}
          style={buttonStyle}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.iconContainer}>
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Animated.View
                style={{
                  transform: [{ rotate: rotateInterpolate }],
                }}
              >
                <MaterialIcons
                  name={icon}
                  size={sizeConfig.iconSize}
                  color="#FFFFFF"
                />
              </Animated.View>
            )}
          </View>
        </LinearGradient>
      );
    }

    if (variant === 'glass') {
      return (
        <BlurView intensity={20} style={buttonStyle}>
          <View style={styles.iconContainer}>
            {loading ? (
              <ActivityIndicator size="small" color={iconColor} />
            ) : (
              <Animated.View
                style={{
                  transform: [{ rotate: rotateInterpolate }],
                }}
              >
                <MaterialIcons
                  name={icon}
                  size={sizeConfig.iconSize}
                  color={iconColor}
                />
              </Animated.View>
            )}
          </View>
        </BlurView>
      );
    }

    return (
      <View style={buttonStyle}>
        <View style={styles.iconContainer}>
          {loading ? (
            <ActivityIndicator size="small" color={iconColor} />
          ) : (
            <Animated.View
              style={{
                transform: [{ rotate: rotateInterpolate }],
              }}
            >
              <MaterialIcons
                name={icon}
                size={sizeConfig.iconSize}
                color={iconColor}
              />
            </Animated.View>
          )}
        </View>
      </View>
    );
  };

  return (
    <Animated.View
      style={[
        {
          transform: [
            { scale: scaleAnim },
            { scale: pulseAnim },
          ],
          opacity: opacityAnim,
        },
        style,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.9}
        style={styles.container}
      >
        {renderButtonContent()}
        
        {/* Badge */}
        {badge && badge > 0 && (
          <View style={styles.badge}>
            <Animated.Text style={styles.badgeText}>
              {badge > 99 ? '99+' : badge}
            </Animated.Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default IconButton;

