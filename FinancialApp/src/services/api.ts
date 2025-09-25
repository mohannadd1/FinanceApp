import { Platform } from 'react-native';

function resolveApiBaseUrl(): string {
  // Use actual IP address for mobile development
  // Replace with your machine's IP address
  //const DEV_IP = '192.168.1.14';
  const DEV_IP = '172.20.10.3';
   // Your machine's IP address
  const DEV_PORT = '8080';
  
  if (__DEV__) {
    // Development mode - use IP address for mobile access
    return `http://${DEV_IP}:${DEV_PORT}/api`;
  } else {
    // Production mode - use your production API URL
    return 'https://your-production-api.com/api';
  }
}

const API_BASE_URL = resolveApiBaseUrl();

// Debug: Log the API URL being used
console.log('🚀 API Base URL:', API_BASE_URL);
console.log('📱 Platform:', Platform.OS);

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  username: string;
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  username: string;
  phoneNumber?: string;
}

export interface ApiError {
  message: string;
}

export interface Account {
  id: number;
  userId: number;
  name: string;
  type: string;
  currency: string;
  balance: number;
  createdAt: string;
}

export interface TransferRequest {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  description?: string;
}

export interface Transaction {
  id: number;
  userId: number;
  accountId: number;
  txnType: string;
  category: string;
  amount: number;
  description: string;
  occurredAt: string;
}

export interface Contact {
  id: number;
  username: string;
  email: string;
  phoneNumber: string;
  isRegistered: boolean;
}

export interface SplitBillRequest {
  id: number;
  transactionId: number;
  recipientId: number;
  description: string;
  amount: number;
  splitAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
  createdAt: string;
  requesterName: string;
  recipientName: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
  actionUrl?: string;
  relatedId?: number;
}

class ApiService {
  private baseURL: string;
  private isDemoMode: boolean = false;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }


  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultHeaders: { [key: string]: string } = {
      'Content-Type': 'application/json',
    };

    // Add Authorization header if token exists
    const token = await this.getStoredToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      // Silently handle 403 errors for split bill features
      if (url.includes('/split-bills/')) {
        console.log('Split bill API not available, using mock data');
        throw error;
      }
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication methods
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.makeRequest<AuthResponse>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async signUp(userData: SignUpRequest): Promise<AuthResponse> {
    return this.makeRequest<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async testConnection(): Promise<string> {
    return this.makeRequest<string>('/auth/test', {
      method: 'GET',
    });
  }

  // Token management
  async storeToken(token: string): Promise<void> {
    // In a real app, you'd use secure storage like Expo SecureStore
    // For now, we'll use AsyncStorage
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('auth_token', token);
    } catch (error) {
      console.error('Failed to store token:', error);
    }
  }

  async storeUserInfo(userInfo: { email: string; username: string; phoneNumber: string }): Promise<void> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('user_info', JSON.stringify(userInfo));
    } catch (error) {
      console.error('Failed to store user info:', error);
    }
  }

  async getStoredUserInfo(): Promise<{ email: string; username: string; phoneNumber: string } | null> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const userInfo = await AsyncStorage.getItem('user_info');
      return userInfo ? JSON.parse(userInfo) : null;
    } catch (error) {
      console.error('Failed to get stored user info:', error);
      return null;
    }
  }

  async getStoredToken(): Promise<string | null> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem('auth_token');
    } catch (error) {
      console.error('Failed to get stored token:', error);
      return null;
    }
  }

  async removeStoredToken(): Promise<void> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.removeItem('auth_token');
    } catch (error) {
      console.error('Failed to remove stored token:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getStoredToken();
    return token !== null;
  }

  // Account methods
  async getAccounts(): Promise<Account[]> {
    return this.makeRequest<Account[]>('/accounts', {
      method: 'GET',
    });
  }

  // Transfer methods
  async transferMoney(transferData: TransferRequest): Promise<{ success: boolean; message: string }> {
    return this.makeRequest<{ success: boolean; message: string }>('/transfers', {
      method: 'POST',
      body: JSON.stringify(transferData),
    });
  }

  // Transaction methods
  async getTransactions(): Promise<Transaction[]> {
    return this.makeRequest<Transaction[]>('/transactions', {
      method: 'GET',
    });
  }

  // Bill payment methods
  async payBill(billData: {
    billName: string;
    company: string;
    amount: number;
    category: string;
    accountId: number;
  }): Promise<{ success: boolean; message: string }> {
    return this.makeRequest<{ success: boolean; message: string }>('/bills/pay', {
      method: 'POST',
      body: JSON.stringify(billData),
    });
  }

  async getBillPaymentHistory(): Promise<Transaction[]> {
    return this.makeRequest<Transaction[]>('/bills/history', {
      method: 'GET',
    });
  }

  // User validation methods
  async validatePhoneNumber(phoneNumber: string): Promise<{ exists: boolean; user?: { id: number; name: string; email: string } }> {
    return this.makeRequest<{ exists: boolean; user?: { id: number; name: string; email: string } }>('/users/validate-phone', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  }

  // Split bill methods
  async createSplitBillRequest(transactionId: number, recipientIds: number[], totalAmount: number): Promise<{ success: boolean; message: string; data?: SplitBillRequest }> {
    return this.makeRequest<{ success: boolean; message: string; data?: SplitBillRequest }>('/split-bills/create', {
      method: 'POST',
      body: JSON.stringify({ transactionId, recipientIds, totalAmount }),
    });
  }

  async getPendingSplitBillRequests(): Promise<{ success: boolean; data?: SplitBillRequest[] }> {
    return this.makeRequest<{ success: boolean; data?: SplitBillRequest[] }>('/split-bills/pending', {
      method: 'GET',
    });
  }

  async getAllSplitBillRequests(): Promise<{ success: boolean; data?: SplitBillRequest[] }> {
    return this.makeRequest<{ success: boolean; data?: SplitBillRequest[] }>('/split-bills/all', {
      method: 'GET',
    });
  }

  async respondToSplitBillRequest(requestId: number, response: 'ACCEPT' | 'DECLINE'): Promise<{ success: boolean; message: string; data?: SplitBillRequest }> {
    return this.makeRequest<{ success: boolean; message: string; data?: SplitBillRequest }>(`/split-bills/respond/${requestId}`, {
      method: 'POST',
      body: JSON.stringify({ response }),
    });
  }

  async getContacts(): Promise<{ success: boolean; data?: Contact[] }> {
    try {
      return await this.makeRequest<{ success: boolean; data?: Contact[] }>('/split-bills/contacts', {
        method: 'GET',
      });
    } catch (error) {
      console.log('Contacts API failed, returning mock data');
      // Return mock data if API fails
      return {
        success: true,
        data: [
          {
            id: 1,
            username: 'Ahmed Hassan',
            email: 'ahmed@example.com',
            phoneNumber: '+20 10 1234 5678',
            isRegistered: true,
          },
          {
            id: 2,
            username: 'Mohannad Kotb',
            email: 'mohannd@gmail.com',
            phoneNumber: '+20 10 1234 1234',
            isRegistered: true,
          },
        ]
      };
    }
  }

  async getNotifications(): Promise<{ success: boolean; data?: Notification[] }> {
    return this.makeRequest<{ success: boolean; data?: Notification[] }>('/split-bills/notifications', {
      method: 'GET',
    });
  }

  async markNotificationAsRead(notificationId: number): Promise<{ success: boolean; message: string }> {
    return this.makeRequest<{ success: boolean; message: string }>(`/split-bills/notifications/${notificationId}/read`, {
      method: 'POST',
    });
  }
}

export const apiService = new ApiService();
export default apiService;
