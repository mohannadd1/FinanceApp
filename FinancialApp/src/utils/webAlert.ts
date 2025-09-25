import { Alert, Platform } from 'react-native';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertOptions {
  cancelable?: boolean;
  onDismiss?: () => void;
}

const webAlertPolyfill = (
  title: string,
  message?: string,
  buttons?: AlertButton[],
  options?: AlertOptions
) => {
  const fullMessage = [title, message].filter(Boolean).join('\n');
  
  if (buttons && buttons.length > 0) {
    // For confirmation dialogs
    const confirmButton = buttons.find(btn => btn.style !== 'cancel');
    const cancelButton = buttons.find(btn => btn.style === 'cancel');
    
    const result = window.confirm(fullMessage);
    
    if (result && confirmButton) {
      confirmButton.onPress?.();
    } else if (!result && cancelButton) {
      cancelButton.onPress?.();
    }
  } else {
    // For simple alerts
    window.alert(fullMessage);
  }
};

const webAlert = Platform.OS === 'web' ? webAlertPolyfill : Alert.alert;

export default webAlert;


