import React from 'react';
import { View, Text, StyleSheet, ViewStyle, Image, ImageSourcePropType } from 'react-native';

interface FinMateLogoProps {
  size?: number;
  showText?: boolean;
  style?: ViewStyle;
  logoSource?: ImageSourcePropType;
}

const FinMateLogo: React.FC<FinMateLogoProps> = ({ 
  size = 120, 
  showText = true, 
  style,
  logoSource
}) => {
  const textSize = size * 0.3;

  return (
    <View style={[styles.container, style]}>
      {logoSource ? (
        <Image
          source={logoSource}
          style={[styles.logoImage, { width: size, height: size }]}
          resizeMode="contain"
        />
      ) : (
        <View style={[styles.placeholderLogo, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={[styles.placeholderText, { fontSize: size * 0.2 }]}>Logo</Text>
        </View>
      )}
      
      {showText && (
        <Text style={[styles.logoText, { fontSize: textSize }]}>FinMate</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  placeholderLogo: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  placeholderText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  logoText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 0,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 0.5,
  },
});

export default FinMateLogo;
