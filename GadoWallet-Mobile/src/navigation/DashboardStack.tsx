import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {DashboardStackParamList} from '../types/navigation';
import {colors} from '../theme';

// Import screens
import PortfolioScreen from '../screens/dashboard/PortfolioScreen';
import ActivityScreen from '../screens/dashboard/ActivityScreen';
import SmartWalletScreen from '../screens/dashboard/SmartWalletScreen';

const Stack = createNativeStackNavigator<DashboardStackParamList>();

const DashboardStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
      }}>
      <Stack.Screen
        name="Portfolio"
        component={PortfolioScreen}
        options={{
          title: 'Portfolio',
        }}
      />
      <Stack.Screen
        name="Activity"
        component={ActivityScreen}
        options={{
          title: 'Activity',
        }}
      />
      <Stack.Screen
        name="SmartWallet"
        component={SmartWalletScreen}
        options={{
          title: 'Smart Wallet',
        }}
      />
    </Stack.Navigator>
  );
};

export default DashboardStack;