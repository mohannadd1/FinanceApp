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
              
              <View style={styles.logoContainer}>
                <View style={styles.logoInner}>
                  <MaterialIcons name="account-balance-wallet" size={50} color="#3B82F6" />
                </View>
              </View>
              <Text style={styles.title}>FinanceApp</Text>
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

const styles = StyleSheet.create({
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
    minHeight: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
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
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#4C1D95',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 17,
    color: '#5B21B6',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    fontWeight: '400',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 28,
    padding: 36,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 16,
    },
    shadowOpacity: 0.15,
    shadowRadius: 28,
    elevation: 16,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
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
    paddingTop: 8,
  },
  floatingLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 20,
    fontSize: 16,
    color: '#6D28D9',
    fontWeight: '400',
    textAlign: 'left',
  },
  floatingLabelActive: {
    top: 8,
    fontSize: 12,
    color: '#4C1D95',
    fontWeight: '500',
    textAlign: 'left',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    fontSize: 16,
    color: '#4C1D95',
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontWeight: '500',
    paddingTop: 12,
    paddingBottom: 4,
    textAlign: 'left',
    width: '100%',
  },
  eyeIcon: {
    padding: 5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: '#6D28D9',
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    borderRadius: 20,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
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
    fontWeight: 'bold',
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
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  signUpButton: {
    borderRadius: 18,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    marginTop: 12,
  },
  signUpButtonText: {
    color: 'rgba(139, 92, 246, 0.9)',
    fontSize: 15,
    fontWeight: '500',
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
    color: '#4C1D95',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '600',
  },
  demoButton: {
    backgroundColor: 'rgba(76, 29, 149, 0.2)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(76, 29, 149, 0.4)',
  },
  demoButtonText: {
    color: '#4C1D95',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default LoginScreen;