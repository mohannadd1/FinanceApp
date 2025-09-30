import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import apiService from '../services/api';
import webAlert from '../utils/webAlert';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/ToastManager';
import { FinMateLogo } from '../components';

interface LoginForm {
  email: string;
  password: string;
}

interface LoginScreenProps {
  onNavigateToSignUp: () => void;
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigateToSignUp, onLoginSuccess }) => {
  const { theme, toggleTheme, colors } = useTheme();
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const styles = getStyles(theme);
  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const handleInputChange = (field: keyof LoginForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.email.trim()) {
      showError('Please enter your email address', 'Email Required');
      return false;
    }
    if (!formData.password.trim()) {
      showError('Please enter your password', 'Password Required');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      showError('Please enter a valid email address', 'Invalid Email');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    console.log('Starting login process...');
    setIsLoading(true);
    
    try {
      // Clear any existing stored data to avoid expired token issues
      console.log('Clearing stored token...');
      await apiService.removeStoredToken();
      
      console.log('Attempting login with:', formData.email);
      const response = await apiService.login({
        email: formData.email.trim(),
        password: formData.password.trim(),
      });
      
      console.log('Login response:', response);
      
      if (!response || !response.token) {
        throw new Error('Invalid response from server');
      }
      
      // Store the token and user info
      console.log('Storing token and user info...');
      await apiService.storeToken(response.token);
      await apiService.storeUserInfo({
        email: response.email,
        username: response.username,
        phoneNumber: response.phoneNumber || ''
      });
      
      console.log('Token stored, calling onLoginSuccess');
      setIsLoading(false);
      showSuccess(`Welcome back, ${response.username}!`, 'Login Successful');
      onLoginSuccess();
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      showError(
        error instanceof Error ? error.message : 'Login failed. Please check your credentials and try again.',
        'Login Failed'
      );
    }
  };

  const handleForgotPassword = () => {
    showInfo('Password reset functionality will be implemented', 'Forgot Password');
  };

  const handleDemoLogin = async (user: 'ahmed' | 'mohannad') => {
    console.log(`Starting demo login for ${user}...`);
    setIsLoading(true);
    
    try {
      // Clear any existing stored data to avoid expired token issues
      console.log('Clearing stored token...');
      await apiService.removeStoredToken();
      
      let response;
      if (user === 'ahmed') {
        console.log('Logging in as Ahmed...');
        response = await apiService.login({
          email: 'ahmed@example.com',
          password: 'password123'
        });
      } else {
        console.log('Logging in as Mohannad...');
        response = await apiService.login({
          email: 'mohannd@gmail.com',
          password: 'password123'
        });
      }
      
      console.log('Demo login response:', response);
      
      if (!response || !response.token) {
        throw new Error('Invalid response from server');
      }
      
      // Store the token and user info
      console.log('Storing demo token and user info...');
      await apiService.storeToken(response.token);
      await apiService.storeUserInfo({
        email: response.email,
        username: response.username,
        phoneNumber: response.phoneNumber || ''
      });
      
      console.log('Demo token stored, calling onLoginSuccess');
      setIsLoading(false);
      showSuccess(`Welcome back, ${response.username}!`, 'Demo Login Successful');
      onLoginSuccess();
    } catch (error) {
      console.error('Demo login error:', error);
      setIsLoading(false);
      showError('Demo login failed. Please check if the backend is running and try again.', 'Demo Login Failed');
    }
  };

  const handleSignUp = () => {
    onNavigateToSignUp();
  };


  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={colors.gradient as any}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.darkModeToggle}
                onPress={toggleTheme}
                accessibilityLabel={theme === 'dark' ? "Switch to light mode" : "Switch to dark mode"}
                accessibilityHint="Toggle between light and dark theme"
                accessibilityRole="button"
              >
                <MaterialIcons 
                  name={theme === 'dark' ? 'light-mode' : 'dark-mode'} 
                  size={24} 
                  color="#6D28D9" 
                />
              </TouchableOpacity>
              
              <FinMateLogo 
                size={150}    /* reduced from 500 to tighten spacing */
                showText={false} 
                logoSource={require('../../assets/icon.png')} 
              />
              <Text style={styles.title}>Finmate</Text>
              <Text style={styles.subtitle}>Take control of your finances with our innovative mobile banking solution</Text>
            </View>

            {/* Login Form */}
            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <MaterialIcons name="email" size={22} color="#6D28D9" style={styles.inputIcon} />
                <View style={styles.inputWrapper}>
                  <Text style={[
                    styles.floatingLabel,
                    (isEmailFocused || formData.email) && styles.floatingLabelActive
                  ]}>
                    Email Address
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder=""
                    placeholderTextColor="transparent"
                    value={formData.email}
                    onChangeText={(value) => handleInputChange('email', value)}
                    onFocus={() => setIsEmailFocused(true)}
                    onBlur={() => setIsEmailFocused(false)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    selectionColor="#fff"
                    underlineColorAndroid="transparent"
                    autoComplete="off"
                    textContentType="none"
                    accessibilityLabel="Email address input"
                    accessibilityHint="Enter your email address to sign in"
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <MaterialIcons name="lock" size={22} color="#6D28D9" style={styles.inputIcon} />
                <View style={styles.inputWrapper}>
                  <Text style={[
                    styles.floatingLabel,
                    (isPasswordFocused || formData.password) && styles.floatingLabelActive
                  ]}>
                    Password
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder=""
                    placeholderTextColor="transparent"
                    value={formData.password}
                    onChangeText={(value) => handleInputChange('password', value)}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={() => setIsPasswordFocused(false)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    selectionColor="#fff"
                    underlineColorAndroid="transparent"
                    importantForAutofill="no"
                    textContentType="oneTimeCode"
                    autoComplete="off"
                    accessibilityLabel="Password input"
                    accessibilityHint="Enter your password to sign in"
                  />
                </View>
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  accessibilityHint="Toggle password visibility"
                  accessibilityRole="button"
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility' : 'visibility-off'}
                    size={22}
                    color="#6D28D9"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.forgotPassword}
                onPress={handleForgotPassword}
                accessibilityLabel="Forgot password"
                accessibilityHint="Tap to reset your password"
                accessibilityRole="button"
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <LinearGradient
                colors={['#3B82F6', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              >
                <TouchableOpacity
                  style={styles.loginButtonTouchable}
                  onPress={handleLogin}
                  disabled={isLoading}
                  accessibilityLabel={isLoading ? "Signing in" : "Sign in"}
                  accessibilityHint="Tap to sign in to your account"
                  accessibilityRole="button"
                >
                  <Text style={styles.loginButtonText}>
                    {isLoading ? 'Signing In...' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity 
                style={styles.signUpButton} 
                onPress={handleSignUp}
                accessibilityLabel="Sign up for new account"
                accessibilityHint="Tap to create a new account"
                accessibilityRole="button"
              >
                <Text style={styles.signUpButtonText}>Don't have an account? Sign Up</Text>
              </TouchableOpacity>

              <View style={styles.demoSection}>
                <Text style={styles.demoTitle}>Demo Users</Text>
                <TouchableOpacity 
                  style={styles.demoButton} 
                  onPress={() => handleDemoLogin('ahmed')}
                  disabled={isLoading}
                  accessibilityLabel="Login as Ahmed Hassan demo user"
                  accessibilityHint="Tap to sign in with Ahmed Hassan's demo account"
                  accessibilityRole="button"
                >
                  <Text style={styles.demoButtonText}>Login as Ahmed Hassan</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.demoButton} 
                  onPress={() => handleDemoLogin('mohannad')}
                  disabled={isLoading}
                  accessibilityLabel="Login as Mohannad Kotb demo user"
                  accessibilityHint="Tap to sign in with Mohannad Kotb's demo account"
                  accessibilityRole="button"
                >
                  <Text style={styles.demoButtonText}>Login as Mohannad Kotb</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const getStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20, // reduced from 60 to tighten the gap between logo and title
    paddingTop: 20,
    position: 'relative',
  },
  darkModeToggle: {
    position: 'absolute',
    top: 20,
    right: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: theme === 'dark' ? 48 : 42,
    fontWeight: '900',
    color: theme === 'dark' ? '#FFFFFF' : '#4C1D95',
    marginTop: 0,
    marginBottom: theme === 'dark' ? 24 : 20,
    textAlign: 'center',
    letterSpacing: 2,
    fontFamily: 'System',
    textTransform: 'uppercase',
    ...(theme === 'dark' && {
      textShadowColor: 'rgba(0, 0, 0, 0.5)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
    }),
    ...(theme === 'light' && {
      textShadowColor: 'rgba(255, 255, 255, 0.8)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
    }),
  },
  subtitle: {
    fontSize: theme === 'dark' ? 14 : 17,
    color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#5B21B6',
    textAlign: 'center',
    lineHeight: theme === 'dark' ? 20 : 24,
    paddingHorizontal: 20,
    marginBottom: theme === 'dark' ? 32 : 40,
    fontWeight: theme === 'dark' ? '400' : '400',
    letterSpacing: 0.2,
    ...(theme === 'light' && {
      textShadowColor: 'rgba(255, 255, 255, 0.6)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
    }),
  },
  formContainer: {
    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.15)',
    borderRadius: 28,
    padding: 36,
    shadowColor: theme === 'dark' ? '#000' : '#000',
    shadowOffset: {
      width: 0,
      height: theme === 'dark' ? 20 : 16,
    },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.15,
    shadowRadius: theme === 'dark' ? 35 : 28,
    elevation: theme === 'dark' ? 20 : 16,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.25)',
    width: '90%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 18,
    marginBottom: 24,
    paddingHorizontal: 20,
    height: 68,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingTop: 0,
  },
  floatingLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    fontSize: 16,
    color: theme === 'dark' ? '#FFFFFF' : '#6D28D9',
    fontWeight: theme === 'dark' ? '700' : '400',
    textAlign: 'left',
    textAlignVertical: 'center',
    paddingLeft: 0,
  },
  floatingLabelActive: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    fontSize: 12,
    color: theme === 'dark' ? '#FFFFFF' : '#4C1D95',
    fontWeight: theme === 'dark' ? '700' : '500',
    textAlign: 'left',
    textAlignVertical: 'center',
    paddingLeft: 0,
  },
  inputIcon: {
    marginRight: 12,
    transform: [{ scale: theme === 'dark' ? 0.9 : 1 }],
  },
  input: {
    fontSize: 16,
    color: theme === 'dark' ? '#FFFFFF' : '#4C1D95',
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontWeight: theme === 'dark' ? '700' : '500',
    paddingTop: 0,
    paddingBottom: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    width: '100%',
    height: '100%',
  },
  eyeIcon: {
    padding: 5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: theme === 'dark' ? '#60A5FA' : '#6D28D9',
    fontSize: 14,
    fontWeight: theme === 'dark' ? '600' : '500',
  },
  loginButton: {
    borderRadius: 20,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme === 'dark' ? 32 : 24,
    shadowColor: theme === 'dark' ? '#1E40AF' : '#3B82F6',
    shadowOffset: {
      width: 0,
      height: theme === 'dark' ? 12 : 8,
    },
    shadowOpacity: theme === 'dark' ? 0.4 : 0.3,
    shadowRadius: theme === 'dark' ? 20 : 12,
    elevation: theme === 'dark' ? 12 : 8,
  },
  loginButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: theme === 'dark' ? '900' : 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  dividerText: {
    marginHorizontal: 15,
    color: theme === 'dark' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: theme === 'dark' ? '700' : '400',
  },
  signUpButton: {
    borderRadius: 18,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: theme === 'dark' ? 'rgba(139, 92, 246, 0.6)' : 'rgba(59, 130, 246, 0.3)',
    marginTop: theme === 'dark' ? 16 : 12,
  },
  signUpButtonText: {
    color: theme === 'dark' ? '#FFFFFF' : 'rgba(59, 130, 246, 0.9)',
    fontSize: 15,
    fontWeight: theme === 'dark' ? '700' : '500',
    textAlign: 'center',
  },
  demoSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  demoTitle: {
    fontSize: 14,
    color: theme === 'dark' ? '#FFFFFF' : '#4C1D95',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: theme === 'dark' ? '700' : '600',
  },
  demoButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 14,
    paddingVertical: theme === 'dark' ? 16 : 14,
    paddingHorizontal: 20,
    marginBottom: theme === 'dark' ? 14 : 10,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  demoButtonText: {
    color: theme === 'dark' ? '#FFFFFF' : '#3B82F6',
    fontSize: 14,
    fontWeight: theme === 'dark' ? '700' : '500',
    textAlign: 'center',
  },
});

export default LoginScreen;
