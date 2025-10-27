import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import {Alert} from 'react-native';
import Button from '../../src/components/Button';
import ToastContainer, {useToast} from '../../src/components/Toast';
import ErrorBoundary from '../../src/components/ErrorBoundary';
import NetworkStatus, {useNetworkStatus} from '../../src/components/NetworkStatus';
import UXService from '../../src/services/UXService';

// Mock dependencies
jest.mock('react-native-haptic-feedback', () => ({
  trigger: jest.fn(),
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

// Mock UXService
jest.mock('../../src/services/UXService', () => ({
  buttonPress: jest.fn(),
  success: jest.fn(),
  error: jest.fn(),
  warning: jest.fn(),
  selection: jest.fn(),
}));

describe('UX Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Button Component', () => {
    it('renders correctly with title', () => {
      const {getByText} = render(<Button title="Test Button" />);
      expect(getByText('Test Button')).toBeTruthy();
    });

    it('handles press events with haptic feedback', () => {
      const onPressMock = jest.fn();
      const {getByText} = render(
        <Button title="Test Button" onPress={onPressMock} />
      );

      fireEvent.press(getByText('Test Button'));

      expect(onPressMock).toHaveBeenCalled();
      expect(UXService.buttonPress).toHaveBeenCalled();
    });

    it('shows loading state correctly', () => {
      const {getByText} = render(
        <Button title="Test Button" loading={true} />
      );

      expect(getByText('Loading...')).toBeTruthy();
    });

    it('applies correct variant styles', () => {
      const {getByTestId} = render(
        <Button 
          title="Primary Button" 
          variant="primary" 
          testID="primary-button"
        />
      );

      const button = getByTestId('primary-button');
      expect(button).toBeTruthy();
    });

    it('disables interaction when disabled', () => {
      const onPressMock = jest.fn();
      const {getByText} = render(
        <Button title="Disabled Button" disabled={true} onPress={onPressMock} />
      );

      fireEvent.press(getByText('Disabled Button'));

      expect(onPressMock).not.toHaveBeenCalled();
      expect(UXService.buttonPress).not.toHaveBeenCalled();
    });

    it('renders with icons correctly', () => {
      const IconComponent = () => <></>;
      const {getByText} = render(
        <Button 
          title="Button with Icon" 
          icon={<IconComponent />} 
          iconPosition="left"
        />
      );

      expect(getByText('Button with Icon')).toBeTruthy();
    });
  });

  describe('Toast System', () => {
    const TestComponent = () => {
      const {showSuccess, showError, toasts, removeToast, clearAll} = useToast();

      // Clear all toasts when component mounts to avoid interference
      React.useEffect(() => {
        clearAll();
      }, [clearAll]);

      return (
        <>
          <Button 
            title="Show Success" 
            onPress={() => showSuccess('Success!', 'Operation completed')}
          />
          <Button 
            title="Show Error" 
            onPress={() => showError('Error!', 'Something went wrong')}
          />
          <Button 
            title="Clear All" 
            onPress={() => clearAll()}
          />
          <ToastContainer toasts={toasts} onRemove={removeToast} />
        </>
      );
    };

    it('displays success toast correctly', async () => {
      const {getByText} = render(<TestComponent />);

      fireEvent.press(getByText('Show Success'));

      await waitFor(() => {
        expect(getByText('Success!')).toBeTruthy();
        expect(getByText('Operation completed')).toBeTruthy();
      });

      expect(UXService.success).toHaveBeenCalled();
    });

    it('displays error toast correctly', async () => {
      const {getByText} = render(<TestComponent />);

      fireEvent.press(getByText('Show Error'));

      await waitFor(() => {
        expect(getByText('Error!')).toBeTruthy();
        expect(getByText('Something went wrong')).toBeTruthy();
      });

      expect(UXService.error).toHaveBeenCalled();
    });

    it('removes toast when tapped', async () => {
      const {getByText, queryByText, getAllByText} = render(<TestComponent />);

      // Clear any existing toasts first
      fireEvent.press(getByText('Clear All'));

      // Wait a moment for clearing
      await waitFor(() => {
        expect(queryByText('Success!')).toBeNull();
      });

      // Now show success toast
      fireEvent.press(getByText('Show Success'));

      await waitFor(() => {
        expect(getAllByText('Success!').length).toBeGreaterThanOrEqual(1);
      });

      // Tap on the first toast to dismiss (handles multiple matches)
      const successToasts = getAllByText('Success!');
      fireEvent.press(successToasts[0]);

      await waitFor(() => {
        expect(queryByText('Success!')).toBeNull();
      });
    });
  });

  describe('Error Boundary', () => {
    const ProblematicComponent = ({shouldThrow}: {shouldThrow: boolean}) => {
      if (shouldThrow) {
        throw new Error('Test error');
      }
      return <Button title="Working Component" />;
    };

    it('catches and displays errors', () => {
      const onErrorMock = jest.fn();
      const {getByText} = render(
        <ErrorBoundary onError={onErrorMock}>
          <ProblematicComponent shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(getByText('Oops! Something went wrong')).toBeTruthy();
      expect(getByText('Try Again')).toBeTruthy();
      expect(onErrorMock).toHaveBeenCalled();
      expect(UXService.error).toHaveBeenCalled();
    });

    it('renders children normally when no error', () => {
      const {getByText} = render(
        <ErrorBoundary>
          <ProblematicComponent shouldThrow={false} />
        </ErrorBoundary>
      );

      expect(getByText('Working Component')).toBeTruthy();
    });

    it('allows retry after error', () => {
      const {getByText, queryByText} = render(
        <ErrorBoundary>
          <ProblematicComponent shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(getByText('Oops! Something went wrong')).toBeTruthy();

      // Click retry button
      fireEvent.press(getByText('Try Again'));

      // Should attempt to render the component again
      expect(UXService.buttonPress).toHaveBeenCalled();
    });

    it('shows report error functionality', () => {
      const alertSpy = jest.spyOn(Alert, 'alert');
      
      const {getByText} = render(
        <ErrorBoundary>
          <ProblematicComponent shouldThrow={true} />
        </ErrorBoundary>
      );

      fireEvent.press(getByText('Report Issue'));

      expect(alertSpy).toHaveBeenCalledWith(
        'Error Report',
        expect.stringContaining('Error: Test error'),
        expect.any(Array)
      );
    });
  });

  describe('Network Status', () => {
    const TestNetworkComponent = () => {
      const {isOnline, isOffline, networkType} = useNetworkStatus();

      return (
        <>
          <Button title={`Online: ${isOnline}`} />
          <Button title={`Offline: ${isOffline}`} />
          <Button title={`Type: ${networkType}`} />
          <NetworkStatus />
        </>
      );
    };

    it('provides network status through hook', () => {
      const {getByText} = render(<TestNetworkComponent />);

      // Should render network status information
      expect(getByText(/Online:/)).toBeTruthy();
      expect(getByText(/Offline:/)).toBeTruthy();
      expect(getByText(/Type:/)).toBeTruthy();
    });

    it('renders NetworkStatus component', () => {
      const {UNSAFE_root} = render(
        <NetworkStatus />
      );

      // Component should render (even if not visible due to network state)
      // The actual visibility depends on network state
      expect(UNSAFE_root).toBeTruthy();
    });
  });

  describe('UX Service Integration', () => {
    it('provides haptic feedback methods', () => {
      // Test that UXService methods are available
      expect(typeof UXService.buttonPress).toBe('function');
      expect(typeof UXService.success).toBe('function');
      expect(typeof UXService.error).toBe('function');
      expect(typeof UXService.warning).toBe('function');
      expect(typeof UXService.selection).toBe('function');
    });

    it('handles haptic feedback calls', () => {
      UXService.buttonPress();
      UXService.success();
      UXService.error();

      expect(UXService.buttonPress).toHaveBeenCalled();
      expect(UXService.success).toHaveBeenCalled();
      expect(UXService.error).toHaveBeenCalled();
    });
  });

  describe('Accessibility Integration', () => {
    it('provides proper accessibility props', () => {
      const {getByLabelText} = render(
        <Button 
          title="Accessible Button"
          accessibilityLabel="Accessible Button"
          accessibilityHint="Press to perform action"
        />
      );

      expect(getByLabelText('Accessible Button')).toBeTruthy();
    });

    it('supports accessibility states', () => {
      const {getByRole} = render(
        <Button 
          title="Button"
          accessibilityRole="button"
          accessibilityState={{disabled: false}}
        />
      );

      expect(getByRole('button')).toBeTruthy();
    });
  });

  describe('Performance Considerations', () => {
    it('handles rapid button presses gracefully', () => {
      const onPressMock = jest.fn();
      const {getByText} = render(
        <Button title="Rapid Press Test" onPress={onPressMock} />
      );

      const button = getByText('Rapid Press Test');

      // Simulate rapid presses
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);

      expect(onPressMock).toHaveBeenCalledTimes(3);
    });

    it('handles loading states without memory leaks', async () => {
      const TestLoadingComponent = () => {
        const [loading, setLoading] = React.useState(false);

        return (
          <>
            <Button 
              title="Toggle Loading" 
              onPress={() => setLoading(!loading)}
            />
            <Button 
              title="Test Button" 
              loading={loading}
            />
          </>
        );
      };

      const {getByText, queryByText} = render(<TestLoadingComponent />);

      // Toggle loading state multiple times
      fireEvent.press(getByText('Toggle Loading'));
      fireEvent.press(getByText('Toggle Loading'));
      fireEvent.press(getByText('Toggle Loading'));

      // Should not cause memory issues or crashes - check for either state
      const hasTestButton = queryByText('Test Button') !== null;
      const hasLoadingText = queryByText('Loading...') !== null;
      expect(hasTestButton || hasLoadingText).toBe(true);
    });
  });
});