import {Platform, Vibration} from 'react-native';
import HapticFeedback from 'react-native-haptic-feedback';

export enum HapticType {
  Light = 'impactLight',
  Medium = 'impactMedium',
  Heavy = 'impactHeavy',
  Success = 'notificationSuccess',
  Warning = 'notificationWarning',
  Error = 'notificationError',
  Selection = 'selection',
}

class UXService {
  private hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
  };

  // Haptic feedback
  public haptic(type: HapticType) {
    try {
      if (Platform.OS === 'ios') {
        HapticFeedback.trigger(type, this.hapticOptions);
      } else {
        // Android fallback with vibration patterns
        this.androidVibration(type);
      }
    } catch (error) {
      console.warn('Haptic feedback not available:', error);
    }
  }

  private androidVibration(type: HapticType) {
    switch (type) {
      case HapticType.Light:
        Vibration.vibrate(10);
        break;
      case HapticType.Medium:
        Vibration.vibrate(20);
        break;
      case HapticType.Heavy:
        Vibration.vibrate(40);
        break;
      case HapticType.Success:
        Vibration.vibrate([10, 50, 10]);
        break;
      case HapticType.Warning:
        Vibration.vibrate([20, 100, 20]);
        break;
      case HapticType.Error:
        Vibration.vibrate([50, 100, 50, 100, 50]);
        break;
      case HapticType.Selection:
        Vibration.vibrate(5);
        break;
      default:
        Vibration.vibrate(20);
    }
  }

  // Button press feedback
  public buttonPress() {
    this.haptic(HapticType.Light);
  }

  // Success action feedback
  public success() {
    this.haptic(HapticType.Success);
  }

  // Error action feedback
  public error() {
    this.haptic(HapticType.Error);
  }

  // Warning action feedback
  public warning() {
    this.haptic(HapticType.Warning);
  }

  // Selection change feedback
  public selection() {
    this.haptic(HapticType.Selection);
  }

  // Heavy impact for important actions
  public heavyImpact() {
    this.haptic(HapticType.Heavy);
  }

  // Common animation configurations
  public getAnimationConfig() {
    return {
      // Spring animation for buttons
      buttonPress: {
        duration: 150,
        useNativeDriver: true,
        toValue: 0.95,
      },
      
      // Fade in animation
      fadeIn: {
        duration: 300,
        useNativeDriver: true,
        toValue: 1,
      },
      
      // Slide in from bottom
      slideInBottom: {
        duration: 400,
        useNativeDriver: true,
        toValue: 0,
      },
      
      // Scale animation for modals
      modalScale: {
        duration: 250,
        useNativeDriver: true,
        toValue: 1,
      },
      
      // Loading spinner
      spinner: {
        duration: 1000,
        useNativeDriver: true,
        toValue: 1,
      },
    };
  }

  // Format numbers for better readability
  public formatNumber(value: number, decimals: number = 2): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toFixed(decimals);
  }

  // Format currency
  public formatCurrency(value: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  // Format percentage
  public formatPercentage(value: number): string {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  }

  // Truncate address for display
  public truncateAddress(address: string, startChars: number = 4, endChars: number = 4): string {
    if (address.length <= startChars + endChars + 3) {
      return address;
    }
    return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
  }

  // Time formatting
  public formatTimeAgo(timestamp: number): string {
    const now = Date.now();
    const diffInSeconds = Math.floor((now - timestamp) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    }
    
    return new Date(timestamp).toLocaleDateString();
  }

  // Validate wallet address
  public isValidSolanaAddress(address: string): boolean {
    try {
      // Basic Solana address validation (simplified for mobile)
      // Check length and character set
      if (address.length < 32 || address.length > 44) {
        return false;
      }
      
      // Check if it contains only valid base58 characters
      const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
      return base58Regex.test(address);
    } catch {
      return false;
    }
  }

  // Generate random ID
  public generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  // Debounce function for search inputs
  public debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: number;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait) as unknown as number;
    };
  }

  // Throttle function for scroll events
  public throttle<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), wait);
      }
    };
  }
}

export default new UXService();