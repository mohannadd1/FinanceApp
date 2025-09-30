import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import AuthNavigator from './src/navigation/AuthNavigator';
import { Colors } from './src/theme/colors';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { ToastProvider } from './src/components/ToastManager';
import { ThemeAlertProvider } from './src/components/ThemeAlertManager';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ThemeAlertProvider>
          <View style={{ flex: 1, backgroundColor: Colors.darkBlue }}>
            <AuthNavigator />
            <StatusBar style="light" />
          </View>
        </ThemeAlertProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
