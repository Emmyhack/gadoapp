import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {colors, spacing, typography, borderRadius, shadows} from '../theme';
import UXService from '../services/UXService';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
}

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({toast, onRemove}) => {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto remove after duration
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        handleRemove();
      }, toast.duration);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleRemove = () => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 300,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onRemove(toast.id);
    });
  };

  const getToastStyle = () => {
    switch (toast.type) {
      case 'success':
        return styles.successToast;
      case 'error':
        return styles.errorToast;
      case 'warning':
        return styles.warningToast;
      case 'info':
        return styles.infoToast;
      default:
        return styles.infoToast;
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return 'ℹ️';
    }
  };

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        getToastStyle(),
        {
          transform: [{translateX: slideAnim}],
          opacity: opacityAnim,
        },
      ]}>
      <TouchableOpacity
        onPress={handleRemove}
        style={styles.toastContent}
        activeOpacity={0.9}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{getIcon()}</Text>
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.title}>{toast.title}</Text>
          {toast.message && (
            <Text style={styles.message}>{toast.message}</Text>
          )}
        </View>

        {toast.action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              UXService.buttonPress();
              toast.action?.onPress();
              handleRemove();
            }}>
            <Text style={styles.actionText}>{toast.action.label}</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({toasts, onRemove}) => {
  if (toasts.length === 0) return null;

  return (
    <View style={styles.container}>
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </View>
  );
};

// Toast Service
class ToastService {
  private static instance: ToastService;
  private toasts: Toast[] = [];
  private listeners: ((toasts: Toast[]) => void)[] = [];

  public static getInstance(): ToastService {
    if (!ToastService.instance) {
      ToastService.instance = new ToastService();
    }
    return ToastService.instance;
  }

  private notify() {
    this.listeners.forEach(listener => listener([...this.toasts]));
  }

  public subscribe(listener: (toasts: Toast[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.toasts]);
    
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private addToast(toast: Omit<Toast, 'id'>): string {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newToast: Toast = {
      ...toast,
      id,
      duration: toast.duration ?? 4000,
    };

    this.toasts.push(newToast);
    this.notify();

    // Haptic feedback based on type
    switch (toast.type) {
      case 'success':
        UXService.success();
        break;
      case 'error':
        UXService.error();
        break;
      case 'warning':
        UXService.warning();
        break;
      default:
        UXService.selection();
        break;
    }

    return id;
  }

  public removeToast(id: string) {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
    this.notify();
  }

  public success(title: string, message?: string, action?: Toast['action']) {
    return this.addToast({type: 'success', title, message, action});
  }

  public error(title: string, message?: string, action?: Toast['action']) {
    return this.addToast({type: 'error', title, message, action, duration: 6000});
  }

  public warning(title: string, message?: string, action?: Toast['action']) {
    return this.addToast({type: 'warning', title, message, action});
  }

  public info(title: string, message?: string, action?: Toast['action']) {
    return this.addToast({type: 'info', title, message, action});
  }

  public clearAll() {
    this.toasts = [];
    this.notify();
  }
}

// Hook for using toast
export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastService = ToastService.getInstance();

  useEffect(() => {
    const unsubscribe = toastService.subscribe(setToasts);
    return unsubscribe;
  }, [toastService]);

  const removeToast = (id: string) => {
    toastService.removeToast(id);
  };

  return {
    toasts,
    removeToast,
    showSuccess: toastService.success.bind(toastService),
    showError: toastService.error.bind(toastService),
    showWarning: toastService.warning.bind(toastService),
    showInfo: toastService.info.bind(toastService),
    clearAll: toastService.clearAll.bind(toastService),
  };
};

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    right: spacing.md,
    left: spacing.md,
    zIndex: 1000,
    pointerEvents: 'box-none',
  },
  toastContainer: {
    marginBottom: spacing.sm,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  iconContainer: {
    marginRight: spacing.sm,
    paddingTop: 2,
  },
  icon: {
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.white,
    marginBottom: 2,
  },
  message: {
    fontSize: typography.fontSize.sm,
    color: colors.white,
    opacity: 0.9,
    lineHeight: 18,
  },
  actionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  actionText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.white,
  },
  
  // Toast type styles
  successToast: {
    backgroundColor: colors.success,
  },
  errorToast: {
    backgroundColor: colors.error,
  },
  warningToast: {
    backgroundColor: colors.warning,
  },
  infoToast: {
    backgroundColor: colors.info,
  },
});

export {ToastContainer, ToastService};
export default ToastContainer;