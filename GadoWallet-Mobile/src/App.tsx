import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';

// Import screens
import WelcomeScreen from './screens/auth/WelcomeScreen';
import ConnectWalletScreen from './screens/auth/ConnectWalletScreen';
import MainTabNavigator from './navigation/MainTabNavigator';
import UXDemoScreen from './screens/UXDemoScreen';

// Import providers
import {WalletProvider} from './providers/WalletProvider';
import {SolanaProvider} from './providers/SolanaProvider';

// Import UX components
import ErrorBoundary from './components/ErrorBoundary';
import NetworkStatus from './components/NetworkStatus';
import ToastContainer, {useToast} from './components/Toast';

// Import types
import {RootStackParamList} from './types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppContent: React.FC = () => {
  const {toasts, removeToast} = useToast();

  return (
    <>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="ConnectWallet" component={ConnectWalletScreen} />
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen 
          name="UXDemo" 
          component={UXDemoScreen}
          options={{
            headerShown: true,
            title: 'UX Demo',
            headerBackTitle: 'Back',
          }}
        />
      </Stack.Navigator>
      
      {/* UX Components */}
      <NetworkStatus />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
};

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <SolanaProvider>
          <WalletProvider>
            <NavigationContainer>
              <AppContent />
            </NavigationContainer>
          </WalletProvider>
        </SolanaProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
};

export default App;