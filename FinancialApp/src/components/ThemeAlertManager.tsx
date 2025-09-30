import React, { useState, useCallback } from 'react';
import ThemeAlert, { AlertType } from './ThemeAlert';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface Alert {
  id: string;
  title: string;
  message?: string;
  type: AlertType;
  buttons?: AlertButton[];
}

interface ThemeAlertManagerProps {
  children: React.ReactNode;
}

export const ThemeAlertContext = React.createContext<{
  showAlert: (title: string, message?: string, type?: AlertType, buttons?: AlertButton[]) => void;
  showSuccess: (title: string, message?: string, buttons?: AlertButton[]) => void;
  showError: (title: string, message?: string, buttons?: AlertButton[]) => void;
  showWarning: (title: string, message?: string, buttons?: AlertButton[]) => void;
  showInfo: (title: string, message?: string, buttons?: AlertButton[]) => void;
  showConfirmation: (title: string, message?: string, buttons?: AlertButton[]) => void;
}>({
  showAlert: () => {},
  showSuccess: () => {},
  showError: () => {},
  showWarning: () => {},
  showInfo: () => {},
  showConfirmation: () => {},
});

export const ThemeAlertProvider: React.FC<ThemeAlertManagerProps> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert = useCallback((
    title: string,
    message?: string,
    type: AlertType = 'info',
    buttons?: AlertButton[]
  ) => {
    const id = Date.now().toString();
    const newAlert: Alert = {
      id,
      title,
      message,
      type,
      buttons,
    };

    setAlerts(prev => [...prev, newAlert]);
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const showSuccess = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    showAlert(title, message, 'success', buttons);
  }, [showAlert]);

  const showError = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    showAlert(title, message, 'error', buttons);
  }, [showAlert]);

  const showWarning = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    showAlert(title, message, 'warning', buttons);
  }, [showAlert]);

  const showInfo = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    showAlert(title, message, 'info', buttons);
  }, [showAlert]);

  const showConfirmation = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    showAlert(title, message, 'confirmation', buttons);
  }, [showAlert]);

  return (
    <ThemeAlertContext.Provider value={{
      showAlert,
      showSuccess,
      showError,
      showWarning,
      showInfo,
      showConfirmation,
    }}>
      {children}
      
      {/* Alert Container */}
      {alerts.map((alert) => (
        <ThemeAlert
          key={alert.id}
          visible={true}
          title={alert.title}
          message={alert.message}
          type={alert.type}
          buttons={alert.buttons}
          onClose={() => removeAlert(alert.id)}
        />
      ))}
    </ThemeAlertContext.Provider>
  );
};

export const useThemeAlert = () => {
  const context = React.useContext(ThemeAlertContext);
  if (!context) {
    throw new Error('useThemeAlert must be used within a ThemeAlertProvider');
  }
  return context;
};
