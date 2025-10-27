import {
  AccessibilityInfo,
  Platform,
  NativeModules,
  findNodeHandle,
  UIManager,
} from 'react-native';
import {useEffect, useState} from 'react';

interface AccessibilityState {
  isScreenReaderEnabled: boolean;
  isReduceMotionEnabled: boolean;
  isReduceTransparencyEnabled: boolean;
  isInvertColorsEnabled: boolean;
  preferredContentSizeCategory?: string;
}

interface FocusOptions {
  delay?: number;
  announcement?: string;
}

class AccessibilityService {
  private static instance: AccessibilityService;
  private accessibilityState: AccessibilityState = {
    isScreenReaderEnabled: false,
    isReduceMotionEnabled: false,
    isReduceTransparencyEnabled: false,
    isInvertColorsEnabled: false,
  };
  private listeners: ((state: AccessibilityState) => void)[] = [];

  public static getInstance(): AccessibilityService {
    if (!AccessibilityService.instance) {
      AccessibilityService.instance = new AccessibilityService();
    }
    return AccessibilityService.instance;
  }

  constructor() {
    this.initializeAccessibilityState();
    this.setupEventListeners();
  }

  private async initializeAccessibilityState(): Promise<void> {
    try {
      const [
        isScreenReaderEnabled,
        isReduceMotionEnabled,
        isReduceTransparencyEnabled,
        isInvertColorsEnabled,
      ] = await Promise.all([
        AccessibilityInfo.isScreenReaderEnabled(),
        AccessibilityInfo.isReduceMotionEnabled(),
        Platform.OS === 'ios' ? AccessibilityInfo.isReduceTransparencyEnabled() : false,
        Platform.OS === 'ios' ? AccessibilityInfo.isInvertColorsEnabled() : false,
      ]);

      this.accessibilityState = {
        isScreenReaderEnabled,
        isReduceMotionEnabled,
        isReduceTransparencyEnabled,
        isInvertColorsEnabled,
      };

      this.notifyListeners();
    } catch (error) {
      console.warn('Failed to initialize accessibility state:', error);
    }
  }

  private setupEventListeners(): void {
    // Screen reader state changes
    const screenReaderSubscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      (isScreenReaderEnabled) => {
        this.accessibilityState.isScreenReaderEnabled = isScreenReaderEnabled;
        this.notifyListeners();
        console.log(`Screen reader ${isScreenReaderEnabled ? 'enabled' : 'disabled'}`);
      }
    );

    // Reduce motion changes
    const reduceMotionSubscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (isReduceMotionEnabled) => {
        this.accessibilityState.isReduceMotionEnabled = isReduceMotionEnabled;
        this.notifyListeners();
        console.log(`Reduce motion ${isReduceMotionEnabled ? 'enabled' : 'disabled'}`);
      }
    );

    // iOS-specific listeners
    if (Platform.OS === 'ios') {
      AccessibilityInfo.addEventListener(
        'reduceTransparencyChanged',
        (isReduceTransparencyEnabled) => {
          this.accessibilityState.isReduceTransparencyEnabled = isReduceTransparencyEnabled;
          this.notifyListeners();
        }
      );

      AccessibilityInfo.addEventListener(
        'invertColorsChanged',
        (isInvertColorsEnabled) => {
          this.accessibilityState.isInvertColorsEnabled = isInvertColorsEnabled;
          this.notifyListeners();
        }
      );
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.accessibilityState));
  }

  public subscribe(listener: (state: AccessibilityState) => void): () => void {
    this.listeners.push(listener);
    listener(this.accessibilityState); // Immediately provide current state

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  public getAccessibilityState(): AccessibilityState {
    return {...this.accessibilityState};
  }

  // Focus management
  public setAccessibilityFocus(ref: any, options: FocusOptions = {}): void {
    if (!ref) return;

    const reactTag = findNodeHandle(ref);
    if (!reactTag) return;

    const {delay = 100, announcement} = options;

    setTimeout(() => {
      if (Platform.OS === 'ios') {
        AccessibilityInfo.setAccessibilityFocus(reactTag);
      } else if (Platform.OS === 'android') {
        // Android focus management
        try {
          AccessibilityInfo.setAccessibilityFocus(reactTag);
        } catch (error) {
          console.warn('Android accessibility focus failed:', error);
        }
      }

      if (announcement) {
        this.announceForAccessibility(announcement);
      }
    }, delay);
  }

  // Screen reader announcements
  public announceForAccessibility(message: string, priority: 'low' | 'high' = 'high'): void {
    if (this.accessibilityState.isScreenReaderEnabled) {
      setTimeout(() => {
        AccessibilityInfo.announceForAccessibility(message);
      }, priority === 'high' ? 100 : 500);
    }
  }

  // Enhanced announcements with context
  public announceNavigation(screenName: string, description?: string): void {
    const message = description 
      ? `Navigated to ${screenName}. ${description}`
      : `Navigated to ${screenName}`;
    
    this.announceForAccessibility(message);
  }

  public announceAction(action: string, result?: string): void {
    const message = result 
      ? `${action}. ${result}`
      : action;
    
    this.announceForAccessibility(message);
  }

  public announceError(error: string, suggestion?: string): void {
    const message = suggestion 
      ? `Error: ${error}. ${suggestion}`
      : `Error: ${error}`;
    
    this.announceForAccessibility(message, 'high');
  }

  // Accessibility helpers
  public shouldReduceMotion(): boolean {
    return this.accessibilityState.isReduceMotionEnabled;
  }

  public shouldReduceTransparency(): boolean {
    return this.accessibilityState.isReduceTransparencyEnabled;
  }

  public isScreenReaderActive(): boolean {
    return this.accessibilityState.isScreenReaderEnabled;
  }

  public getAccessibilityProps(
    label: string,
    hint?: string,
    role?: string,
    state?: {selected?: boolean; disabled?: boolean; expanded?: boolean}
  ): Record<string, any> {
    const props: Record<string, any> = {
      accessible: true,
      accessibilityLabel: label,
    };

    if (hint) {
      props.accessibilityHint = hint;
    }

    if (role) {
      if (Platform.OS === 'ios') {
        props.accessibilityRole = role;
      } else {
        // Android accessibility role mapping
        switch (role) {
          case 'button':
            props.accessibilityRole = 'button';
            break;
          case 'link':
            props.accessibilityRole = 'button'; // Android doesn't have link role
            break;
          case 'header':
            props.accessibilityRole = 'header';
            break;
          case 'text':
            props.accessibilityRole = 'text';
            break;
          default:
            props.accessibilityRole = 'button';
        }
      }
    }

    if (state) {
      props.accessibilityState = state;
    }

    return props;
  }

  // Dynamic text size support
  public getScaledFontSize(baseFontSize: number): number {
    // This would typically integrate with the platform's dynamic text sizing
    // For now, we'll use a simple scaling based on accessibility state
    if (this.accessibilityState.preferredContentSizeCategory) {
      // iOS content size categories mapping
      const sizeMultipliers: Record<string, number> = {
        'UICTContentSizeCategoryXS': 0.8,
        'UICTContentSizeCategoryS': 0.9,
        'UICTContentSizeCategoryM': 1.0,
        'UICTContentSizeCategoryL': 1.1,
        'UICTContentSizeCategoryXL': 1.2,
        'UICTContentSizeCategoryXXL': 1.3,
        'UICTContentSizeCategoryXXXL': 1.4,
        'UICTContentSizeCategoryAccessibilityM': 1.6,
        'UICTContentSizeCategoryAccessibilityL': 1.8,
        'UICTContentSizeCategoryAccessibilityXL': 2.0,
        'UICTContentSizeCategoryAccessibilityXXL': 2.2,
        'UICTContentSizeCategoryAccessibilityXXXL': 2.4,
      };

      const multiplier = sizeMultipliers[this.accessibilityState.preferredContentSizeCategory] || 1.0;
      return Math.round(baseFontSize * multiplier);
    }

    return baseFontSize;
  }

  // Color contrast helpers
  public getHighContrastColor(normalColor: string, highContrastColor: string): string {
    return this.accessibilityState.isInvertColorsEnabled ? highContrastColor : normalColor;
  }

  // Gesture accessibility
  public createAccessibleGesture(
    onPress: () => void,
    onLongPress?: () => void,
    label: string = 'Interactive element'
  ): Record<string, any> {
    return {
      ...this.getAccessibilityProps(label, undefined, 'button'),
      onPress: () => {
        this.announceAction('Activated');
        onPress();
      },
      onLongPress: onLongPress ? () => {
        this.announceAction('Long press activated');
        onLongPress();
      } : undefined,
    };
  }
}

// React hook for accessibility
export const useAccessibility = () => {
  const [accessibilityState, setAccessibilityState] = useState<AccessibilityState>({
    isScreenReaderEnabled: false,
    isReduceMotionEnabled: false,
    isReduceTransparencyEnabled: false,
    isInvertColorsEnabled: false,
  });

  useEffect(() => {
    const service = AccessibilityService.getInstance();
    const unsubscribe = service.subscribe(setAccessibilityState);

    return unsubscribe;
  }, []);

  const service = AccessibilityService.getInstance();

  return {
    accessibilityState,
    announceForAccessibility: service.announceForAccessibility.bind(service),
    announceNavigation: service.announceNavigation.bind(service),
    announceAction: service.announceAction.bind(service),
    announceError: service.announceError.bind(service),
    setAccessibilityFocus: service.setAccessibilityFocus.bind(service),
    getAccessibilityProps: service.getAccessibilityProps.bind(service),
    shouldReduceMotion: service.shouldReduceMotion.bind(service),
    shouldReduceTransparency: service.shouldReduceTransparency.bind(service),
    isScreenReaderActive: service.isScreenReaderActive.bind(service),
    getScaledFontSize: service.getScaledFontSize.bind(service),
    getHighContrastColor: service.getHighContrastColor.bind(service),
    createAccessibleGesture: service.createAccessibleGesture.bind(service),
  };
};

export default AccessibilityService;